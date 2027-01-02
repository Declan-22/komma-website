import assert from 'node:assert/strict';
import test from 'node:test';
import { handle } from '../src/hooks.server.ts';
import type {
	AnalyticsEngineDataPoint,
	AnalyticsEngineDatasetLike,
	KVNamespaceLike,
	KVPutOptions,
	RateLimiterLike
} from '../src/lib/server/polar.ts';
import { getClientIp, RATE_LIMIT_POLICIES, resetInMemoryRateLimiter } from '../src/lib/server/rate-limit.ts';
import { GET as checkoutGet } from '../src/routes/api/checkout/+server.ts';
import { GET as downloadGet, HEAD as downloadHead } from '../src/routes/api/download/[target]/+server.ts';
import { GET as statsGet } from '../src/routes/api/stats/downloads/+server.ts';
import { POST as trialPost } from '../src/routes/api/trial/+server.ts';

interface KvPutCall {
	key: string;
	value: string;
	options?: KVPutOptions;
}

function createMockKv() {
	const store = new Map<string, string>();
	const putCalls: KvPutCall[] = [];
	const getCalls: string[] = [];

	const kv: KVNamespaceLike = {
		async get(key: string) {
			getCalls.push(key);
			return store.get(key) ?? null;
		},
		async put(key: string, value: string, options?: KVPutOptions) {
			putCalls.push({ key, value, options });
			store.set(key, value);
		}
	};

	return { kv, store, putCalls, getCalls };
}

function createMockAnalytics() {
	const points: AnalyticsEngineDataPoint[] = [];
	const dataset: AnalyticsEngineDatasetLike = {
		writeDataPoint(event?: AnalyticsEngineDataPoint) {
			if (event) {
				points.push(event);
			}
		}
	};
	return { dataset, points };
}

async function runThroughHook(
	request: Request,
	platform: App.Platform | undefined,
	resolver: () => Promise<Response> | Response,
	routeId?: string | null
): Promise<Response> {
	const url = new URL(request.url);
	const event = {
		request,
		url,
		platform,
		...(routeId !== undefined ? { route: { id: routeId } } : {}),
		getClientAddress: () => '127.0.0.1'
	} as unknown as Parameters<typeof handle>[0]['event'];

	return handle({
		event,
		resolve: async () => resolver()
	});
}

test('POST /api/trial enforces per-IP rate limit and sets expirationTtl on every kv.put', async () => {
	resetInMemoryRateLimiter();
	const { kv, putCalls } = createMockKv();
	const platform: App.Platform = {
		env: {
			KOMMA_TRIALS: kv,
			KOMMA_TRIAL_SECRET: 'test-trial-secret'
		}
	};

	const statuses: number[] = [];
	for (let i = 1; i <= 20; i++) {
		const machineId = String(i).padStart(32, '0');
		const request = new Request('https://komma.so/api/trial', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				'cf-connecting-ip': '203.0.113.10'
			},
			body: JSON.stringify({ machine_id: machineId })
		});

		const response = await runThroughHook(request, platform, () =>
			trialPost({
				request,
				platform
			} as unknown as Parameters<typeof trialPost>[0])
		);
		statuses.push(response.status);

		if (response.status === 200) {
			const payload = (await response.json()) as Record<string, unknown>;
			assert.equal(payload.machine_id, machineId);
			assert.equal(typeof payload.started_at, 'number');
			assert.equal(typeof payload.expires_at, 'number');
			assert.equal(typeof payload.server_now, 'number');
			assert.equal(payload.expired, false);
			assert.equal(typeof payload.sig, 'string');
			assert.ok((payload.sig as string).length === 64);
		} else {
			assert.equal(response.status, 429);
			assert.ok(response.headers.get('retry-after'));
		}
	}

	assert.equal(statuses.filter((s) => s === 200).length, 10);
	assert.equal(statuses.filter((s) => s === 429).length, 10);
	assert.equal(putCalls.length, 10);
	for (const call of putCalls) {
		assert.equal(call.options?.expirationTtl, 180 * 24 * 60 * 60);
	}
});

test('POST /api/trial isolates rate limits per cf-connecting-ip and honors Cloudflare rate limiter binding', async () => {
	resetInMemoryRateLimiter();
	const seenKeys: string[] = [];
	const mockLimiter: RateLimiterLike = {
		async limit({ key }) {
			seenKeys.push(key);
			return { success: seenKeys.filter((k) => k === key).length <= 2 };
		}
	};

	const { kv } = createMockKv();
	const platform: App.Platform = {
		env: {
			KOMMA_TRIALS: kv,
			KOMMA_TRIAL_SECRET: 'test-trial-secret',
			TRIAL_RATE_LIMITER: mockLimiter
		}
	};

	const sendFromIp = async (ip: string, idx: number) => {
		const request = new Request('https://komma.so/api/trial', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				'cf-connecting-ip': ip
			},
			body: JSON.stringify({ machine_id: String(idx).padStart(32, 'a') })
		});
		return runThroughHook(request, platform, () =>
			trialPost({
				request,
				platform
			} as unknown as Parameters<typeof trialPost>[0])
		);
	};

	assert.equal((await sendFromIp('198.51.100.1', 1)).status, 200);
	assert.equal((await sendFromIp('198.51.100.1', 2)).status, 200);
	assert.equal((await sendFromIp('198.51.100.1', 3)).status, 429);
	// Different IP is still allowed.
	assert.equal((await sendFromIp('198.51.100.2', 4)).status, 200);
	assert.deepEqual(seenKeys, [
		'trial:198.51.100.1',
		'trial:198.51.100.1',
		'trial:198.51.100.1',
		'trial:198.51.100.2'
	]);
});

test('POST /api/trial fails closed with 503 when KOMMA_TRIALS kv.get throws', async () => {
	const failingKv: KVNamespaceLike = {
		async get() {
			throw new Error('KV put/get limit exceeded for the day');
		},
		async put() {
			throw new Error('KV put limit exceeded for the day');
		}
	};

	const machineId = 'b'.repeat(32);
	const request = new Request('https://komma.so/api/trial', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ machine_id: machineId })
	});

	const response = await trialPost({
		request,
		platform: {
			env: {
				KOMMA_TRIALS: failingKv,
				KOMMA_TRIAL_SECRET: 'quota-fallback-secret'
			}
		}
	} as unknown as Parameters<typeof trialPost>[0]);

	assert.equal(response.status, 503);
	assert.equal(response.headers.get('cache-control'), 'no-store');
	assert.equal(response.headers.get('retry-after'), '60');
	const body = (await response.json()) as Record<string, unknown>;
	assert.equal(body.error, 'Trial service temporarily unavailable');
	assert.equal(body.sig, undefined);
	assert.equal(body.expired, undefined);
});

test('POST /api/trial fails closed with 503 when KOMMA_TRIALS kv.put throws', async () => {
	const failingPutKv: KVNamespaceLike = {
		async get() {
			return null;
		},
		async put() {
			throw new Error('KV put limit exceeded for the day');
		}
	};

	const request = new Request('https://komma.so/api/trial', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ machine_id: 'c'.repeat(32) })
	});

	const response = await trialPost({
		request,
		platform: {
			env: {
				KOMMA_TRIALS: failingPutKv,
				KOMMA_TRIAL_SECRET: 'quota-fallback-secret'
			}
		}
	} as unknown as Parameters<typeof trialPost>[0]);

	assert.equal(response.status, 503);
	assert.equal(response.headers.get('cache-control'), 'no-store');
	assert.equal(response.headers.get('retry-after'), '60');
	const body = (await response.json()) as Record<string, unknown>;
	assert.equal(body.error, 'Trial service temporarily unavailable');
	assert.equal(body.sig, undefined);
});

test('POST /api/trial fails closed with 503 when KOMMA_TRIALS binding is missing', async () => {
	const request = new Request('https://komma.so/api/trial', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ machine_id: 'd'.repeat(32) })
	});

	const response = await trialPost({
		request,
		platform: {
			env: {
				KOMMA_TRIAL_SECRET: 'quota-fallback-secret'
			}
		}
	} as unknown as Parameters<typeof trialPost>[0]);

	assert.equal(response.status, 503);
	assert.equal(response.headers.get('cache-control'), 'no-store');
	assert.equal(response.headers.get('retry-after'), '60');
	const body = (await response.json()) as Record<string, unknown>;
	assert.equal(body.error, 'Trial service temporarily unavailable');
	assert.equal(body.sig, undefined);
});

test('POST /api/trial fails closed with 503 when KOMMA_TRIAL_SECRET is missing', async () => {
	const { kv, getCalls, putCalls } = createMockKv();
	const request = new Request('https://komma.so/api/trial', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ machine_id: 'e'.repeat(32) })
	});

	const response = await trialPost({
		request,
		platform: {
			env: {
				KOMMA_TRIALS: kv
			}
		}
	} as unknown as Parameters<typeof trialPost>[0]);

	assert.equal(response.status, 503);
	assert.equal(response.headers.get('cache-control'), 'no-store');
	assert.equal(response.headers.get('retry-after'), '60');
	const body = (await response.json()) as Record<string, unknown>;
	assert.equal(body.error, 'Trial service temporarily unavailable');
	assert.equal(body.sig, undefined);
	assert.equal(getCalls.length, 0);
	assert.equal(putCalls.length, 0);
});

test('POST /api/trial fails closed with 503 when KOMMA_TRIALS contains a corrupted anchor value', async () => {
	const machineId = 'f'.repeat(32);
	const kvKey = `trial:v1:${machineId}`;

	for (const corruptedValue of ['', 'not-a-timestamp', '0', '-42', '12345abc']) {
		const { kv, store, putCalls } = createMockKv();
		store.set(kvKey, corruptedValue);

		const request = new Request('https://komma.so/api/trial', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ machine_id: machineId })
		});

		const response = await trialPost({
			request,
			platform: {
				env: {
					KOMMA_TRIALS: kv,
					KOMMA_TRIAL_SECRET: 'test-trial-secret'
				}
			}
		} as unknown as Parameters<typeof trialPost>[0]);

		assert.equal(response.status, 503);
		assert.equal(response.headers.get('cache-control'), 'no-store');
		assert.equal(response.headers.get('retry-after'), '60');
		const body = (await response.json()) as Record<string, unknown>;
		assert.equal(body.error, 'Trial service temporarily unavailable');
		assert.equal(body.sig, undefined);
		assert.equal(putCalls.length, 0);
	}
});

test('POST /api/trial preserves existing expired anchor in healthy KOMMA_TRIALS KV', async () => {
	const machineId = '1'.repeat(32);
	const expiredStartedAt = Math.floor(Date.now() / 1000) - 10 * 24 * 60 * 60;
	const { kv, store, putCalls } = createMockKv();
	store.set(`trial:v1:${machineId}`, String(expiredStartedAt));

	const request = new Request('https://komma.so/api/trial', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ machine_id: machineId })
	});

	const response = await trialPost({
		request,
		platform: {
			env: {
				KOMMA_TRIALS: kv,
				KOMMA_TRIAL_SECRET: 'test-trial-secret'
			}
		}
	} as unknown as Parameters<typeof trialPost>[0]);

	assert.equal(response.status, 200);
	const body = (await response.json()) as {
		machine_id: string;
		started_at: number;
		expires_at: number;
		server_now: number;
		expired: boolean;
		sig: string;
	};
	assert.equal(body.machine_id, machineId);
	assert.equal(body.started_at, expiredStartedAt);
	assert.equal(body.expires_at, expiredStartedAt + 7 * 24 * 60 * 60);
	assert.equal(body.expired, true);
	assert.equal(body.sig.length, 64);
	assert.equal(putCalls.length, 0);
});

test('GET /api/download/[target] writes zero keys to KOMMA_TRIALS and records privacy-first Analytics Engine points', async () => {
	resetInMemoryRateLimiter();
	const { kv, putCalls, getCalls } = createMockKv();
	const { dataset, points } = createMockAnalytics();
	const platform: App.Platform = {
		env: {
			KOMMA_TRIALS: kv,
			DOWNLOAD_ANALYTICS: dataset
		}
	};

	for (let i = 0; i < 10; i++) {
		const request = new Request('https://komma.so/api/download/windows-x64', {
			method: 'GET',
			headers: { 'cf-connecting-ip': '203.0.113.10' }
		});
		const response = await runThroughHook(request, platform, () =>
			downloadGet({
				params: { target: 'windows-x64' },
				platform
			} as unknown as Parameters<typeof downloadGet>[0])
		);

		assert.equal(response.status, 302);
		assert.equal(
			response.headers.get('location'),
			'https://releases.komma.so/v0.1.1/Komma-Setup-windows-x64.exe'
		);
	}

	assert.equal(putCalls.length, 0);
	assert.equal(getCalls.length, 0);
	assert.equal(points.length, 10);
	for (const point of points) {
		assert.equal(point.blobs?.[0], 'windows-x64');
		assert.match(point.blobs?.[1] ?? '', /^\d{4}-\d{2}-\d{2}$/);
		assert.deepEqual(point.doubles, [1]);
		assert.deepEqual(point.indexes, ['windows-x64']);
		// Ensure no raw IP address is stored in telemetry data points.
		assert.equal(JSON.stringify(point).includes('203.0.113.10'), false);
	}
});

test('GET /api/download/[target] still redirects when Analytics Engine writeDataPoint throws', async () => {
	const failingAnalytics: AnalyticsEngineDatasetLike = {
		writeDataPoint() {
			throw new Error('Analytics Engine unavailable');
		}
	};

	const response = await downloadGet({
		params: { target: 'macos-arm64' },
		platform: {
			env: {
				DOWNLOAD_ANALYTICS: failingAnalytics
			}
		}
	} as unknown as Parameters<typeof downloadGet>[0]);

	assert.equal(response.status, 302);
	assert.equal(
		response.headers.get('location'),
		'https://releases.komma.so/v0.1.1/Komma-macos-arm64.dmg'
	);
});

test('HEAD /api/download/[target] enforces per-IP 30-request rate limit and writes zero telemetry points', async () => {
	resetInMemoryRateLimiter();
	const { dataset, points } = createMockAnalytics();
	const platform: App.Platform = {
		env: {
			DOWNLOAD_ANALYTICS: dataset
		}
	};

	const statuses: number[] = [];
	for (let i = 0; i < 35; i++) {
		const request = new Request('https://komma.so/api/download/windows-x64', {
			method: 'HEAD',
			headers: { 'cf-connecting-ip': '203.0.113.10' }
		});
		const response = await runThroughHook(request, platform, () =>
			downloadHead({
				params: { target: 'windows-x64' },
				platform,
				request
			} as unknown as Parameters<typeof downloadHead>[0])
		);
		statuses.push(response.status);

		if (i < 30) {
			assert.equal(response.status, 302);
			assert.equal(
				response.headers.get('location'),
				'https://releases.komma.so/v0.1.1/Komma-Setup-windows-x64.exe'
			);
			assert.equal(response.headers.get('cache-control'), 'no-store');
		} else {
			assert.equal(response.status, 429);
			assert.ok(response.headers.get('retry-after'));
			assert.equal(response.headers.get('cache-control'), 'no-store');
		}
	}

	assert.equal(statuses.filter((s) => s === 302).length, 30);
	assert.equal(statuses.filter((s) => s === 429).length, 5);
	assert.equal(points.length, 0);
});

test('GET and HEAD /api/download/[target] share the per-IP rate-limit bucket and only GET writes telemetry', async () => {
	resetInMemoryRateLimiter();
	const { dataset, points } = createMockAnalytics();
	const seenKeys: string[] = [];
	const mockLimiter: RateLimiterLike = {
		async limit({ key }) {
			seenKeys.push(key);
			return { success: seenKeys.filter((k) => k === key).length <= 30 };
		}
	};
	const platform: App.Platform = {
		env: {
			DOWNLOAD_ANALYTICS: dataset,
			DOWNLOAD_RATE_LIMITER: mockLimiter
		}
	};

	const statuses: number[] = [];
	for (let i = 0; i < 35; i++) {
		const method = i % 2 === 0 ? 'HEAD' : 'GET';
		const request = new Request('https://komma.so/api/download/windows-x64', {
			method,
			headers: { 'cf-connecting-ip': '198.51.100.42' }
		});
		const response = await runThroughHook(request, platform, () =>
			method === 'HEAD'
				? downloadHead({
						params: { target: 'windows-x64' },
						platform,
						request
					} as unknown as Parameters<typeof downloadHead>[0])
				: downloadGet({
						params: { target: 'windows-x64' },
						platform,
						request
					} as unknown as Parameters<typeof downloadGet>[0])
		);
		statuses.push(response.status);
	}

	assert.equal(statuses.filter((s) => s === 302).length, 30);
	assert.equal(statuses.filter((s) => s === 429).length, 5);
	assert.equal(seenKeys.length, 35);
	assert.ok(seenKeys.every((k) => k === 'download:198.51.100.42'));
	// Out of the 30 allowed requests (indices 0..29), 15 are HEAD (even) and 15 are GET (odd).
	assert.equal(points.length, 15);
});

test('GET handler invoked with a HEAD request skips Analytics Engine telemetry writes', async () => {
	const { dataset, points } = createMockAnalytics();
	const request = new Request('https://komma.so/api/download/windows-x64', {
		method: 'HEAD'
	});

	const response = await downloadGet({
		params: { target: 'windows-x64' },
		platform: { env: { DOWNLOAD_ANALYTICS: dataset } },
		request
	} as unknown as Parameters<typeof downloadGet>[0]);

	assert.equal(response.status, 302);
	assert.equal(
		response.headers.get('location'),
		'https://releases.komma.so/v0.1.1/Komma-Setup-windows-x64.exe'
	);
	assert.equal(points.length, 0);
});

test('GET /api/stats/downloads queries Analytics Engine SQL API instead of KOMMA_TRIALS KV', async (t) => {
	const { kv, getCalls, putCalls } = createMockKv();
	const originalFetch = globalThis.fetch;
	const queries: string[] = [];

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
		assert.equal(
			url,
			'https://api.cloudflare.com/client/v4/accounts/acct_123/analytics_engine/sql'
		);
		const sql = String(init?.body ?? '');
		queries.push(sql);
		if (sql.includes('GROUP BY target')) {
			return new Response(
				JSON.stringify({
					data: [
						{ target: 'windows-x64', count: '12' },
						{ target: 'macos-arm64', count: 5 }
					]
				}),
				{ status: 200, headers: { 'content-type': 'application/json' } }
			);
		}
		if (sql.includes('GROUP BY day')) {
			return new Response(
				JSON.stringify({
					data: [
						{ day: '2026-12-31', count: 10 },
						{ day: '2026-12-30', count: '7' }
					]
				}),
				{ status: 200, headers: { 'content-type': 'application/json' } }
			);
		}
		throw new Error(`Unexpected SQL query: ${sql}`);
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	const request = new Request('https://komma.so/api/stats/downloads', {
		method: 'GET',
		headers: {
			authorization: 'Bearer super-secret-stats-token'
		}
	});

	const response = await statsGet({
		request,
		platform: {
			env: {
				KOMMA_TRIALS: kv,
				STATS_SECRET: 'super-secret-stats-token',
				CF_ACCOUNT_ID: 'acct_123',
				CF_ANALYTICS_API_TOKEN: 'cf-token-xyz'
			}
		}
	} as unknown as Parameters<typeof statsGet>[0]);

	assert.equal(response.status, 200);
	const body = (await response.json()) as {
		total: number;
		by_target: Record<string, number>;
		last_14_days: Record<string, number>;
	};
	assert.equal(body.total, 17);
	assert.equal(body.by_target['windows-x64'], 12);
	assert.equal(body.by_target['macos-arm64'], 5);
	assert.equal(body.by_target['linux-x64'], 0);
	assert.deepEqual(body.last_14_days, {
		'2026-12-31': 10,
		'2026-12-30': 7
	});
	assert.equal(queries.length, 2);
	assert.equal(getCalls.length, 0);
	assert.equal(putCalls.length, 0);
});

test('GET /api/checkout enforces per-IP rate limit and caps Polar checkout creation calls', async (t) => {
	resetInMemoryRateLimiter();
	const originalFetch = globalThis.fetch;
	let polarCreateCalls = 0;

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const req = input instanceof Request ? input : new Request(input, init);
		const url = new URL(req.url);
		if (req.method === 'POST' && url.pathname === '/v1/checkouts/') {
			polarCreateCalls += 1;
			return new Response(
				JSON.stringify({
					id: `chk_rate_limit_${polarCreateCalls}`,
					url: `https://checkout.polar.sh/chk_rate_limit_${polarCreateCalls}`
				}),
				{ status: 200, headers: { 'content-type': 'application/json' } }
			);
		}
		throw new Error(`Unexpected Polar API request: ${req.method} ${url.toString()}`);
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	const platform: App.Platform = {
		env: {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_PRODUCT_ID: '11111111-2222-3333-4444-555555555555'
		}
	};

	const statuses: number[] = [];
	for (let i = 1; i <= 50; i++) {
		const request = new Request('https://komma.so/api/checkout?theme=dark', {
			method: 'GET',
			headers: { 'cf-connecting-ip': '203.0.113.20' }
		});
		const response = await runThroughHook(request, platform, () =>
			checkoutGet({
				request,
				platform
			} as unknown as Parameters<typeof checkoutGet>[0])
		);
		statuses.push(response.status);

		if (i <= RATE_LIMIT_POLICIES.checkout.limit) {
			assert.equal(response.status, 302);
			assert.equal(
				response.headers.get('location'),
				`https://checkout.polar.sh/chk_rate_limit_${i}?theme=dark`
			);
		} else {
			assert.equal(response.status, 429);
			assert.ok(response.headers.get('retry-after'));
			assert.equal(response.headers.get('cache-control'), 'no-store');
		}
	}

	assert.equal(statuses.filter((s) => s === 302).length, RATE_LIMIT_POLICIES.checkout.limit);
	assert.equal(statuses.filter((s) => s === 429).length, 50 - RATE_LIMIT_POLICIES.checkout.limit);
	assert.equal(polarCreateCalls, RATE_LIMIT_POLICIES.checkout.limit);
});

test('GET /api/checkout/ and HEAD /api/checkout share the per-IP checkout rate-limit bucket', async (t) => {
	resetInMemoryRateLimiter();
	const originalFetch = globalThis.fetch;
	let polarCreateCalls = 0;

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const req = input instanceof Request ? input : new Request(input, init);
		const url = new URL(req.url);
		if (req.method === 'POST' && url.pathname === '/v1/checkouts/') {
			polarCreateCalls += 1;
			return new Response(
				JSON.stringify({
					id: `chk_slash_${polarCreateCalls}`,
					url: `https://checkout.polar.sh/chk_slash_${polarCreateCalls}`
				}),
				{ status: 200, headers: { 'content-type': 'application/json' } }
			);
		}
		throw new Error(`Unexpected Polar API request: ${req.method} ${url.toString()}`);
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	const platform: App.Platform = {
		env: {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_PRODUCT_ID: '11111111-2222-3333-4444-555555555555'
		}
	};

	const statuses: number[] = [];
	for (let i = 0; i < 15; i++) {
		const url = i % 2 === 0 ? 'https://komma.so/api/checkout/' : 'https://komma.so/api/checkout';
		const method = i % 3 === 0 ? 'HEAD' : 'GET';
		const request = new Request(url, {
			method,
			headers: { 'cf-connecting-ip': '203.0.113.21' }
		});
		const response = await runThroughHook(request, platform, () =>
			checkoutGet({
				request,
				platform
			} as unknown as Parameters<typeof checkoutGet>[0])
		);
		statuses.push(response.status);
	}

	assert.equal(statuses.filter((s) => s === 302).length, RATE_LIMIT_POLICIES.checkout.limit);
	assert.equal(statuses.filter((s) => s === 429).length, 15 - RATE_LIMIT_POLICIES.checkout.limit);
	assert.equal(polarCreateCalls, RATE_LIMIT_POLICIES.checkout.limit);
});

test('GET /api/checkout isolates rate limits per cf-connecting-ip and honors CHECKOUT_RATE_LIMITER binding', async (t) => {
	resetInMemoryRateLimiter();
	const originalFetch = globalThis.fetch;
	let polarCreateCalls = 0;

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const req = input instanceof Request ? input : new Request(input, init);
		const url = new URL(req.url);
		if (req.method === 'POST' && url.pathname === '/v1/checkouts/') {
			polarCreateCalls += 1;
			return new Response(
				JSON.stringify({
					id: `chk_binding_${polarCreateCalls}`,
					url: `https://checkout.polar.sh/chk_binding_${polarCreateCalls}`
				}),
				{ status: 200, headers: { 'content-type': 'application/json' } }
			);
		}
		throw new Error(`Unexpected Polar API request: ${req.method} ${url.toString()}`);
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	const seenKeys: string[] = [];
	const mockLimiter: RateLimiterLike = {
		async limit({ key }) {
			seenKeys.push(key);
			return { success: seenKeys.filter((k) => k === key).length <= 2 };
		}
	};

	const platform: App.Platform = {
		env: {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_PRODUCT_ID: '11111111-2222-3333-4444-555555555555',
			CHECKOUT_RATE_LIMITER: mockLimiter
		}
	};

	const sendFromIp = async (ip: string, path = '/api/checkout') => {
		const request = new Request(`https://komma.so${path}`, {
			method: 'GET',
			headers: { 'cf-connecting-ip': ip }
		});
		return runThroughHook(request, platform, () =>
			checkoutGet({
				request,
				platform
			} as unknown as Parameters<typeof checkoutGet>[0])
		);
	};

	assert.equal((await sendFromIp('198.51.100.10')).status, 302);
	assert.equal((await sendFromIp('198.51.100.10', '/api/checkout/')).status, 302);
	const blocked = await sendFromIp('198.51.100.10');
	assert.equal(blocked.status, 429);
	assert.equal(blocked.headers.get('retry-after'), String(RATE_LIMIT_POLICIES.checkout.periodSecs));
	assert.equal(blocked.headers.get('cache-control'), 'no-store');
	// Different IP is still allowed.
	assert.equal((await sendFromIp('198.51.100.11')).status, 302);
	assert.equal(polarCreateCalls, 3);
	assert.deepEqual(seenKeys, [
		'checkout:198.51.100.10',
		'checkout:198.51.100.10',
		'checkout:198.51.100.10',
		'checkout:198.51.100.11'
	]);
});

test('getClientIp ignores spoofed proxy headers by default and respects Cloudflare or explicit trustedProxyHops', () => {
	const spoofedRequest = new Request('https://komma.so/api/trial', {
		method: 'POST',
		headers: {
			'cf-connecting-ip': '198.51.100.9',
			'x-forwarded-for': '198.51.100.1, 203.0.113.50, 10.0.0.1',
			'x-real-ip': '198.51.100.8'
		}
	});

	// Non-Cloudflare default: ignore cf-connecting-ip, x-forwarded-for, and x-real-ip.
	assert.equal(getClientIp(spoofedRequest, '127.0.0.1'), '127.0.0.1');
	assert.equal(getClientIp(spoofedRequest, undefined), 'unknown');

	// Cloudflare runtime: trust cf-connecting-ip.
	assert.equal(getClientIp(spoofedRequest, '127.0.0.1', { platform: { env: {} } }), '198.51.100.9');
	assert.equal(
		getClientIp(spoofedRequest, '127.0.0.1', { trustCloudflareHeaders: true }),
		'198.51.100.9'
	);

	// Cloudflare runtime without cf-connecting-ip: ignore x-forwarded-for and use fallbackAddress.
	const xffOnlyRequest = new Request('https://komma.so/api/trial', {
		method: 'POST',
		headers: {
			'x-forwarded-for': '198.51.100.1, 203.0.113.50, 10.0.0.1'
		}
	});
	assert.equal(getClientIp(xffOnlyRequest, '127.0.0.1', { platform: { env: {} } }), '127.0.0.1');

	// Explicit trustedProxyHops selects the rightmost untrusted hop rather than index 0.
	assert.equal(getClientIp(xffOnlyRequest, '127.0.0.1', { trustedProxyHops: 1 }), '10.0.0.1');
	assert.equal(getClientIp(xffOnlyRequest, '127.0.0.1', { trustedProxyHops: 2 }), '203.0.113.50');
	// Falls back when header has fewer entries than configured trustedProxyHops.
	assert.equal(getClientIp(xffOnlyRequest, '127.0.0.1', { trustedProxyHops: 4 }), '127.0.0.1');
});

test('POST /api/trial cannot bypass rate limit by rotating X-Forwarded-For or cf-connecting-ip in non-Cloudflare mode', async () => {
	resetInMemoryRateLimiter();
	const { kv } = createMockKv();
	const trialPlatform: App.Platform = {
		env: {
			KOMMA_TRIALS: kv,
			KOMMA_TRIAL_SECRET: 'test-trial-secret'
		}
	};

	// Exhaust 10 req/min limit from fallbackAddress 127.0.0.1 with platform=undefined (non-Cloudflare).
	for (let i = 1; i <= 10; i++) {
		const request = new Request('https://komma.so/api/trial', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ machine_id: String(i).padStart(32, '0') })
		});
		const response = await runThroughHook(request, undefined, () =>
			trialPost({
				request,
				platform: trialPlatform
			} as unknown as Parameters<typeof trialPost>[0])
		);
		assert.equal(response.status, 200);
	}

	// 11th baseline request is rate-limited.
	const eleventh = new Request('https://komma.so/api/trial', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ machine_id: '11'.padStart(32, '0') })
	});
	assert.equal(
		(
			await runThroughHook(eleventh, undefined, () =>
				trialPost({
					request: eleventh,
					platform: trialPlatform
				} as unknown as Parameters<typeof trialPost>[0])
			)
		).status,
		429
	);

	// Rotating X-Forwarded-For and cf-connecting-ip still returns 429.
	for (let i = 1; i <= 5; i++) {
		const spoofed = new Request('https://komma.so/api/trial', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				'x-forwarded-for': `198.51.100.${i}, 10.0.0.1`,
				'cf-connecting-ip': `203.0.113.${i}`
			},
			body: JSON.stringify({ machine_id: String(100 + i).padStart(32, '0') })
		});
		const response = await runThroughHook(spoofed, undefined, () =>
			trialPost({
				request: spoofed,
				platform: trialPlatform
			} as unknown as Parameters<typeof trialPost>[0])
		);
		assert.equal(response.status, 429);
	}
});

test('POST /api/trial cannot bypass rate limit by rotating X-Forwarded-For when cf-connecting-ip is absent', async () => {
	resetInMemoryRateLimiter();
	const { kv } = createMockKv();
	const platform: App.Platform = {
		env: {
			KOMMA_TRIALS: kv,
			KOMMA_TRIAL_SECRET: 'test-trial-secret'
		}
	};

	for (let i = 1; i <= 10; i++) {
		const request = new Request('https://komma.so/api/trial', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ machine_id: String(i).padStart(32, '0') })
		});
		const response = await runThroughHook(request, platform, () =>
			trialPost({
				request,
				platform
			} as unknown as Parameters<typeof trialPost>[0])
		);
		assert.equal(response.status, 200);
	}

	for (let i = 1; i <= 5; i++) {
		const spoofed = new Request('https://komma.so/api/trial', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				'x-forwarded-for': `198.51.100.${i}, 10.0.0.1`
			},
			body: JSON.stringify({ machine_id: String(200 + i).padStart(32, '0') })
		});
		const response = await runThroughHook(spoofed, platform, () =>
			trialPost({
				request: spoofed,
				platform
			} as unknown as Parameters<typeof trialPost>[0])
		);
		assert.equal(response.status, 429);
	}
});

test('GET /api/download/[target] cannot bypass 30-request rate limit by rotating X-Forwarded-For in non-Cloudflare mode', async () => {
	resetInMemoryRateLimiter();

	for (let i = 0; i < 30; i++) {
		const request = new Request('https://komma.so/api/download/windows-x64', { method: 'GET' });
		const response = await runThroughHook(request, undefined, () =>
			downloadGet({
				params: { target: 'windows-x64' },
				platform: undefined,
				request
			} as unknown as Parameters<typeof downloadGet>[0])
		);
		assert.equal(response.status, 302);
	}

	for (let i = 1; i <= 5; i++) {
		const spoofed = new Request('https://komma.so/api/download/windows-x64', {
			method: 'GET',
			headers: {
				'x-forwarded-for': `198.51.100.${i}, 10.0.0.1`,
				'cf-connecting-ip': `203.0.113.${i}`
			}
		});
		const response = await runThroughHook(spoofed, undefined, () =>
			downloadGet({
				params: { target: 'windows-x64' },
				platform: undefined,
				request: spoofed
			} as unknown as Parameters<typeof downloadGet>[0])
		);
		assert.equal(response.status, 429);
	}
});

test('percent-encoded /api/%74rial shares the trial rate-limit bucket with /api/trial', async () => {
	resetInMemoryRateLimiter();
	const { kv } = createMockKv();
	const platform: App.Platform = {
		env: {
			KOMMA_TRIALS: kv,
			KOMMA_TRIAL_SECRET: 'test-trial-secret'
		}
	};

	for (let i = 1; i <= RATE_LIMIT_POLICIES.trial.limit; i++) {
		const request = new Request('https://komma.so/api/trial', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				'cf-connecting-ip': '203.0.113.71'
			},
			body: JSON.stringify({ machine_id: String(i).padStart(32, '0') })
		});
		const response = await runThroughHook(
			request,
			platform,
			() =>
				trialPost({
					request,
					platform
				} as unknown as Parameters<typeof trialPost>[0]),
			'/api/trial'
		);
		assert.equal(response.status, 200);
	}

	// Encoded path with route.id === null (decoded pathname fallback) returns 429.
	const encodedFallbackReq = new Request('https://komma.so/api/%74rial', {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			'cf-connecting-ip': '203.0.113.71'
		},
		body: JSON.stringify({ machine_id: '9'.repeat(32) })
	});
	const encodedFallbackRes = await runThroughHook(
		encodedFallbackReq,
		platform,
		() =>
			trialPost({
				request: encodedFallbackReq,
				platform
			} as unknown as Parameters<typeof trialPost>[0]),
		null
	);
	assert.equal(encodedFallbackRes.status, 429);

	// Encoded path with matched route.id === '/api/trial' also returns 429.
	const encodedRouteReq = new Request('https://komma.so/api/%74rial', {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			'cf-connecting-ip': '203.0.113.71'
		},
		body: JSON.stringify({ machine_id: '8'.repeat(32) })
	});
	const encodedRouteRes = await runThroughHook(
		encodedRouteReq,
		platform,
		() =>
			trialPost({
				request: encodedRouteReq,
				platform
			} as unknown as Parameters<typeof trialPost>[0]),
		'/api/trial'
	);
	assert.equal(encodedRouteRes.status, 429);
});

test('percent-encoded /api/%63heckout shares the checkout rate-limit bucket with /api/checkout', async (t) => {
	resetInMemoryRateLimiter();
	const originalFetch = globalThis.fetch;
	let polarCreateCalls = 0;

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const req = input instanceof Request ? input : new Request(input, init);
		const url = new URL(req.url);
		if (req.method === 'POST' && url.pathname === '/v1/checkouts/') {
			polarCreateCalls += 1;
			return new Response(
				JSON.stringify({
					id: `chk_encoded_${polarCreateCalls}`,
					url: `https://checkout.polar.sh/chk_encoded_${polarCreateCalls}`
				}),
				{ status: 200, headers: { 'content-type': 'application/json' } }
			);
		}
		throw new Error(`Unexpected Polar API request: ${req.method} ${url.toString()}`);
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	const platform: App.Platform = {
		env: {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_PRODUCT_ID: '11111111-2222-3333-4444-555555555555'
		}
	};

	for (let i = 1; i <= RATE_LIMIT_POLICIES.checkout.limit; i++) {
		const request = new Request('https://komma.so/api/checkout', {
			method: 'GET',
			headers: { 'cf-connecting-ip': '203.0.113.72' }
		});
		const response = await runThroughHook(
			request,
			platform,
			() =>
				checkoutGet({
					request,
					platform
				} as unknown as Parameters<typeof checkoutGet>[0]),
			'/api/checkout'
		);
		assert.equal(response.status, 302);
	}

	const encodedFallbackReq = new Request('https://komma.so/api/%63heckout', {
		method: 'GET',
		headers: { 'cf-connecting-ip': '203.0.113.72' }
	});
	const encodedFallbackRes = await runThroughHook(
		encodedFallbackReq,
		platform,
		() =>
			checkoutGet({
				request: encodedFallbackReq,
				platform
			} as unknown as Parameters<typeof checkoutGet>[0]),
		null
	);
	assert.equal(encodedFallbackRes.status, 429);

	const encodedRouteReq = new Request('https://komma.so/api/%63heckout', {
		method: 'GET',
		headers: { 'cf-connecting-ip': '203.0.113.72' }
	});
	const encodedRouteRes = await runThroughHook(
		encodedRouteReq,
		platform,
		() =>
			checkoutGet({
				request: encodedRouteReq,
				platform
			} as unknown as Parameters<typeof checkoutGet>[0]),
		'/api/checkout'
	);
	assert.equal(encodedRouteRes.status, 429);
	assert.equal(polarCreateCalls, RATE_LIMIT_POLICIES.checkout.limit);
});

test('percent-encoded /api/%64ownload/windows-x64 shares the download rate-limit bucket with /api/download/windows-x64', async () => {
	resetInMemoryRateLimiter();

	for (let i = 0; i < RATE_LIMIT_POLICIES.download.limit; i++) {
		const request = new Request('https://komma.so/api/download/windows-x64', {
			method: 'GET',
			headers: { 'cf-connecting-ip': '203.0.113.73' }
		});
		const response = await runThroughHook(
			request,
			{ env: {} },
			() =>
				downloadGet({
					params: { target: 'windows-x64' },
					platform: undefined,
					request
				} as unknown as Parameters<typeof downloadGet>[0]),
			'/api/download/[target]'
		);
		assert.equal(response.status, 302);
	}

	const encodedFallbackReq = new Request('https://komma.so/api/%64ownload/windows-x64', {
		method: 'GET',
		headers: { 'cf-connecting-ip': '203.0.113.73' }
	});
	const encodedFallbackRes = await runThroughHook(
		encodedFallbackReq,
		{ env: {} },
		() =>
			downloadGet({
				params: { target: 'windows-x64' },
				platform: undefined,
				request: encodedFallbackReq
			} as unknown as Parameters<typeof downloadGet>[0]),
		null
	);
	assert.equal(encodedFallbackRes.status, 429);

	const encodedRouteReq = new Request('https://komma.so/api/%64ownload/windows-x64', {
		method: 'GET',
		headers: { 'cf-connecting-ip': '203.0.113.73' }
	});
	const encodedRouteRes = await runThroughHook(
		encodedRouteReq,
		{ env: {} },
		() =>
			downloadGet({
				params: { target: 'windows-x64' },
				platform: undefined,
				request: encodedRouteReq
			} as unknown as Parameters<typeof downloadGet>[0]),
		'/api/download/[target]'
	);
	assert.equal(encodedRouteRes.status, 429);
});

test('hooks.server.ts handles malformed percent-encoding without throwing', async () => {
	resetInMemoryRateLimiter();
	const malformedPaths = ['/%E0%A4%A', '/api/%E0%A4%A', '/api/%64ownload/%E0%A4%A'];

	for (const path of malformedPaths) {
		const request = new Request(`https://komma.so${path}`, { method: 'GET' });
		const response = await runThroughHook(
			request,
			undefined,
			() => new Response('ok', { status: 200 }),
			null
		);
		assert.equal(response.status, 200, `expected 200 for ${path}`);
	}
});

test('GET /api/stats/downloads enforces per-IP rate limit via in-memory fallback before auth and Analytics Engine queries', async (t) => {
	resetInMemoryRateLimiter();
	const originalFetch = globalThis.fetch;
	let analyticsQueries = 0;

	globalThis.fetch = (async () => {
		analyticsQueries += 1;
		return new Response(JSON.stringify({ data: [] }), {
			status: 200,
			headers: { 'content-type': 'application/json' }
		});
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	const platform: App.Platform = {
		env: {
			STATS_SECRET: 'expected-stats-secret',
			CF_ACCOUNT_ID: 'acct_123',
			CF_ANALYTICS_API_TOKEN: 'cf-token-xyz'
		}
	};

	const statuses: number[] = [];
	for (let i = 1; i <= RATE_LIMIT_POLICIES.stats.limit + 5; i++) {
		const request = new Request('https://komma.so/api/stats/downloads', {
			method: 'GET',
			headers: {
				authorization: `Bearer wrong-guess-${i}`,
				'cf-connecting-ip': '203.0.113.80'
			}
		});
		const response = await runThroughHook(
			request,
			platform,
			() =>
				statsGet({
					request,
					platform
				} as unknown as Parameters<typeof statsGet>[0]),
			'/api/stats/downloads'
		);
		statuses.push(response.status);

		if (i <= RATE_LIMIT_POLICIES.stats.limit) {
			assert.equal(response.status, 401);
			assert.equal(response.headers.get('cache-control'), 'no-store');
			assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
		} else {
			assert.equal(response.status, 429);
			assert.ok(response.headers.get('retry-after'));
			assert.equal(response.headers.get('cache-control'), 'no-store');
			assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
		}
	}

	assert.equal(statuses.filter((s) => s === 401).length, RATE_LIMIT_POLICIES.stats.limit);
	assert.equal(statuses.filter((s) => s === 429).length, 5);
	assert.equal(analyticsQueries, 0);
});

test('GET and HEAD /api/stats/downloads share the per-IP rate-limit bucket across trailing slash and percent-encoded variants', async () => {
	resetInMemoryRateLimiter();
	const platform: App.Platform = {
		env: {
			STATS_SECRET: 'expected-stats-secret'
		}
	};

	let handlerCalls = 0;
	for (let i = 0; i < RATE_LIMIT_POLICIES.stats.limit; i++) {
		const method = i % 2 === 0 ? 'GET' : 'HEAD';
		const path = i % 3 === 0 ? '/api/stats/downloads/' : '/api/stats/downloads';
		const request = new Request(`https://komma.so${path}`, {
			method,
			headers: {
				authorization: 'Bearer wrong-secret',
				'cf-connecting-ip': '203.0.113.81'
			}
		});
		const response = await runThroughHook(
			request,
			platform,
			() => {
				handlerCalls += 1;
				return statsGet({
					request,
					platform
				} as unknown as Parameters<typeof statsGet>[0]);
			},
			'/api/stats/downloads'
		);
		assert.equal(response.status, 401);
	}

	assert.equal(handlerCalls, RATE_LIMIT_POLICIES.stats.limit);

	const blockedVariants: Array<{ method: 'GET' | 'HEAD'; path: string; routeId: string | null }> = [
		{ method: 'GET', path: '/api/stats/downloads', routeId: '/api/stats/downloads' },
		{ method: 'HEAD', path: '/api/stats/downloads/', routeId: null },
		{ method: 'GET', path: '/api/%73tats/downloads', routeId: null },
		{ method: 'GET', path: '/api/%73tats/downloads', routeId: '/api/stats/downloads' },
		{ method: 'HEAD', path: '/api/stats/%64ownloads/', routeId: null }
	];

	for (const variant of blockedVariants) {
		const request = new Request(`https://komma.so${variant.path}`, {
			method: variant.method,
			headers: {
				authorization: 'Bearer expected-stats-secret',
				'cf-connecting-ip': '203.0.113.81'
			}
		});
		const response = await runThroughHook(
			request,
			platform,
			() => {
				handlerCalls += 1;
				return statsGet({
					request,
					platform
				} as unknown as Parameters<typeof statsGet>[0]);
			},
			variant.routeId
		);
		assert.equal(
			response.status,
			429,
			`Expected 429 for ${variant.method} ${variant.path} (routeId=${String(variant.routeId)})`
		);
		assert.ok(response.headers.get('retry-after'));
		assert.equal(response.headers.get('cache-control'), 'no-store');
		assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
	}

	assert.equal(handlerCalls, RATE_LIMIT_POLICIES.stats.limit);
});

test('GET and HEAD /api/stats/downloads isolate rate limits per cf-connecting-ip and honor STATS_RATE_LIMITER binding', async (t) => {
	resetInMemoryRateLimiter();
	const originalFetch = globalThis.fetch;
	let analyticsQueries = 0;

	globalThis.fetch = (async () => {
		analyticsQueries += 1;
		return new Response(JSON.stringify({ data: [] }), {
			status: 200,
			headers: { 'content-type': 'application/json' }
		});
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	const seenKeys: string[] = [];
	const mockLimiter: RateLimiterLike = {
		async limit({ key }) {
			seenKeys.push(key);
			return { success: seenKeys.filter((k) => k === key).length <= 2 };
		}
	};

	const platform: App.Platform = {
		env: {
			STATS_SECRET: 'expected-stats-secret',
			CF_ACCOUNT_ID: 'acct_123',
			CF_ANALYTICS_API_TOKEN: 'cf-token-xyz',
			STATS_RATE_LIMITER: mockLimiter
		}
	};

	const sendFromIp = async (ip: string, method: 'GET' | 'HEAD' = 'GET', path = '/api/stats/downloads') => {
		const request = new Request(`https://komma.so${path}`, {
			method,
			headers: {
				authorization: 'Bearer expected-stats-secret',
				'cf-connecting-ip': ip
			}
		});
		return runThroughHook(
			request,
			platform,
			() =>
				statsGet({
					request,
					platform
				} as unknown as Parameters<typeof statsGet>[0]),
			'/api/stats/downloads'
		);
	};

	assert.equal((await sendFromIp('198.51.100.30', 'GET')).status, 200);
	assert.equal((await sendFromIp('198.51.100.30', 'HEAD', '/api/stats/downloads/')).status, 200);
	const blocked = await sendFromIp('198.51.100.30', 'GET');
	assert.equal(blocked.status, 429);
	assert.equal(blocked.headers.get('retry-after'), String(RATE_LIMIT_POLICIES.stats.periodSecs));
	assert.equal(blocked.headers.get('cache-control'), 'no-store');
	assert.equal(blocked.headers.get('x-robots-tag'), 'noindex, nofollow');

	// Different IP is still allowed.
	assert.equal((await sendFromIp('198.51.100.31', 'GET')).status, 200);
	// 3 allowed requests x 2 Analytics Engine SQL queries each = 6 queries; blocked request issued 0.
	assert.equal(analyticsQueries, 6);
	assert.deepEqual(seenKeys, [
		'stats:198.51.100.30',
		'stats:198.51.100.30',
		'stats:198.51.100.30',
		'stats:198.51.100.31'
	]);
});
