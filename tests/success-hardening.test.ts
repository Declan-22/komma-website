import assert from 'node:assert/strict';
import test from 'node:test';
import { handle } from '../src/hooks.server.ts';
import { isSuccessRoutePath, shouldLoadGtm } from '../src/lib/analytics/gtm.ts';
import { POLAR_ORGANIZATION_ID, type RateLimiterLike } from '../src/lib/server/polar.ts';
import { RATE_LIMIT_POLICIES, resetInMemoryRateLimiter } from '../src/lib/server/rate-limit.ts';
import { load as loadSuccessPage } from '../src/routes/success/+page.server.ts';

async function runThroughHook(
	urlString: string,
	resolver: () => Promise<Response> | Response,
	options?: {
		method?: string;
		headers?: HeadersInit;
		platform?: App.Platform;
		clientAddress?: string;
		routeId?: string | null;
	}
): Promise<Response> {
	const request = new Request(urlString, {
		method: options?.method ?? 'GET',
		headers: options?.headers
	});
	const url = new URL(urlString);
	const event = {
		request,
		url,
		platform: options?.platform,
		...(options?.routeId !== undefined ? { route: { id: options.routeId } } : {}),
		getClientAddress: () => options?.clientAddress ?? '127.0.0.1'
	} as unknown as Parameters<typeof handle>[0]['event'];

	return handle({
		event,
		resolve: async () => resolver()
	});
}

test('hooks.server.ts applies Cache-Control: no-store and Referrer-Policy: no-referrer to /success and /success/*', async () => {
	resetInMemoryRateLimiter();
	const successUrls = [
		'https://komma.so/success',
		'https://komma.so/success?checkout_id=chk_canary_123',
		'https://komma.so/success/',
		'https://komma.so/success/__data.json?checkout_id=chk_canary_123',
		'https://komma.so/success/subpath'
	];

	for (const url of successUrls) {
		const response = await runThroughHook(
			url,
			() =>
				new Response('ok', {
					status: 200,
					headers: {
						'Cache-Control': 'public, max-age=3600',
						'Referrer-Policy': 'strict-origin-when-cross-origin'
					}
				})
		);

		assert.equal(response.headers.get('cache-control'), 'no-store', `cache-control for ${url}`);
		assert.equal(
			response.headers.get('referrer-policy'),
			'no-referrer',
			`referrer-policy for ${url}`
		);
		assert.equal(
			response.headers.get('x-robots-tag'),
			'noindex, nofollow',
			`x-robots-tag for ${url}`
		);
	}
});

test('hooks.server.ts applies security headers to immutable /success responses (e.g. redirects)', async () => {
	resetInMemoryRateLimiter();
	const response = await runThroughHook('https://komma.so/success/', () =>
		Response.redirect('https://komma.so/success', 308)
	);

	assert.equal(response.status, 308);
	assert.equal(response.headers.get('location'), 'https://komma.so/success');
	assert.equal(response.headers.get('cache-control'), 'no-store');
	assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
	assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
});

test('hooks.server.ts does not alter Cache-Control or Referrer-Policy on non-success routes', async () => {
	const otherUrls = [
		'https://komma.so/',
		'https://komma.so/pricing',
		'https://komma.so/download',
		'https://komma.so/blog/hello',
		'https://komma.so/successful',
		'https://komma.so/api-docs'
	];

	for (const url of otherUrls) {
		const response = await runThroughHook(
			url,
			() =>
				new Response('ok', {
					status: 200,
					headers: { 'Cache-Control': 'public, max-age=60' }
				})
		);

		assert.equal(
			response.headers.get('cache-control'),
			'public, max-age=60',
			`cache-control unchanged for ${url}`
		);
		assert.equal(
			response.headers.get('referrer-policy'),
			null,
			`referrer-policy unchanged for ${url}`
		);
		assert.equal(
			response.headers.get('x-robots-tag'),
			null,
			`x-robots-tag unchanged for ${url}`
		);
	}
});

test('shouldLoadGtm disables GTM on /success routes and enables it on other routes', () => {
	assert.equal(isSuccessRoutePath('/success'), true);
	assert.equal(isSuccessRoutePath('/success/'), true);
	assert.equal(isSuccessRoutePath('/success/__data.json'), true);
	assert.equal(isSuccessRoutePath('/successful'), false);
	assert.equal(isSuccessRoutePath('/'), false);

	assert.equal(shouldLoadGtm('/success', '/success'), false);
	assert.equal(shouldLoadGtm('/success', null), false);
	assert.equal(shouldLoadGtm('/success/', '/success'), false);
	assert.equal(shouldLoadGtm('/success/receipt', null), false);
	assert.equal(shouldLoadGtm('/anything', '/success'), false);

	assert.equal(shouldLoadGtm('/', '/'), true);
	assert.equal(shouldLoadGtm('/pricing', '/pricing'), true);
	assert.equal(shouldLoadGtm('/download', '/download'), true);
	assert.equal(shouldLoadGtm('/blog/post', '/blog/[slug]'), true);
	assert.equal(shouldLoadGtm('/successful', '/successful'), true);
});

test('bursts of GET /success and GET /success/__data.json from one IP hit 429 and cap Polar API calls', async (t) => {
	resetInMemoryRateLimiter();
	const originalFetch = globalThis.fetch;
	let polarCalls = 0;

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const req = input instanceof Request ? input : new Request(input, init);
		const reqUrl = new URL(req.url);
		if (reqUrl.hostname === 'api.polar.sh' && reqUrl.pathname.startsWith('/v1/checkouts/')) {
			polarCalls += 1;
			const id = reqUrl.pathname.slice('/v1/checkouts/'.length);
			return new Response(
				JSON.stringify({
					id,
					status: 'open',
					customer_id: null,
					customer_email: null,
					currency: 'usd',
					total_amount: 3900
				}),
				{ status: 200, headers: { 'content-type': 'application/json' } }
			);
		}
		throw new Error(`Unexpected fetch request: ${req.method} ${reqUrl.toString()}`);
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	const platform: App.Platform = {
		env: {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_ORGANIZATION_ID
		}
	};

	// Malformed checkout_id must not trigger any outbound Polar API call.
	const malformedUrl = 'https://komma.so/success?checkout_id=not-a-valid-uuid';
	const malformedRes = await runThroughHook(
		malformedUrl,
		async () => {
			const data = await loadSuccessPage({
				url: new URL(malformedUrl),
				platform,
				setHeaders: () => {}
			} as unknown as Parameters<typeof loadSuccessPage>[0]);
			return Response.json(data);
		},
		{
			headers: { 'cf-connecting-ip': '198.51.100.41' },
			platform
		}
	);
	assert.equal(malformedRes.status, 200);
	assert.equal(polarCalls, 0);

	// Burst of 35 valid UUID requests alternating /success and /success/__data.json from one IP.
	const statuses: number[] = [];
	for (let i = 0; i < 35; i++) {
		const endpoint = i % 2 === 0 ? '/success' : '/success/__data.json';
		const id = `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`;
		const urlString = `https://komma.so${endpoint}?checkout_id=${id}`;
		const response = await runThroughHook(
			urlString,
			async () => {
				const data = await loadSuccessPage({
					url: new URL(urlString),
					platform,
					setHeaders: () => {}
				} as unknown as Parameters<typeof loadSuccessPage>[0]);
				return Response.json(data);
			},
			{
				headers: { 'cf-connecting-ip': '198.51.100.42' },
				platform
			}
		);
		statuses.push(response.status);

		if (i < RATE_LIMIT_POLICIES.success.limit) {
			assert.equal(response.status, 200);
		} else {
			assert.equal(response.status, 429);
			assert.ok(response.headers.get('retry-after'));
		}
		assert.equal(response.headers.get('cache-control'), 'no-store');
		assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
	}

	assert.equal(
		statuses.filter((s) => s === 200).length,
		RATE_LIMIT_POLICIES.success.limit
	);
	assert.equal(
		statuses.filter((s) => s === 429).length,
		35 - RATE_LIMIT_POLICIES.success.limit
	);
	assert.equal(polarCalls, RATE_LIMIT_POLICIES.success.limit);
});

test('/success routes isolate rate limits per IP, share GET/HEAD bucket, and honor SUCCESS_RATE_LIMITER binding', async () => {
	resetInMemoryRateLimiter();
	const seenKeys: string[] = [];
	const mockLimiter: RateLimiterLike = {
		async limit({ key }) {
			seenKeys.push(key);
			return { success: seenKeys.filter((k) => k === key).length <= 2 };
		}
	};

	const platform: App.Platform = {
		env: {
			SUCCESS_RATE_LIMITER: mockLimiter
		}
	};

	const send = (ip: string, path: string, method: 'GET' | 'HEAD' = 'GET') =>
		runThroughHook(`https://komma.so${path}`, () => new Response('ok', { status: 200 }), {
			method,
			headers: { 'cf-connecting-ip': ip },
			platform
		});

	assert.equal((await send('198.51.100.50', '/success')).status, 200);
	assert.equal((await send('198.51.100.50', '/success/', 'HEAD')).status, 200);

	const blocked = await send('198.51.100.50', '/success/__data.json');
	assert.equal(blocked.status, 429);
	assert.equal(blocked.headers.get('retry-after'), String(RATE_LIMIT_POLICIES.success.periodSecs));
	assert.equal(blocked.headers.get('cache-control'), 'no-store');
	assert.equal(blocked.headers.get('referrer-policy'), 'no-referrer');

	// Different IP is unaffected.
	assert.equal((await send('198.51.100.51', '/success')).status, 200);
	assert.deepEqual(seenKeys, [
		'success:198.51.100.50',
		'success:198.51.100.50',
		'success:198.51.100.50',
		'success:198.51.100.51'
	]);
});

test('isSuccessRoutePath and shouldLoadGtm handle percent-encoded /success paths and malformed encodings safely', () => {
	assert.equal(isSuccessRoutePath('/%73uccess'), true);
	assert.equal(isSuccessRoutePath('/%73uccess/'), true);
	assert.equal(isSuccessRoutePath('/%73uccess/__data.json'), true);
	assert.equal(isSuccessRoutePath('/%73uccess/subpath'), true);
	assert.equal(isSuccessRoutePath('/%73uccess/%E0%A4%A'), true);
	assert.equal(isSuccessRoutePath('/%73uccessful'), false);
	assert.equal(isSuccessRoutePath('/%E0%A4%A'), false);

	assert.equal(shouldLoadGtm('/%73uccess', null), false);
	assert.equal(shouldLoadGtm('/%73uccess/subpath', null), false);
	assert.equal(shouldLoadGtm('/%73uccess', '/success'), false);
	assert.equal(shouldLoadGtm('/%E0%A4%A', null), true);
});

test('hooks.server.ts applies security headers and shared rate limit to percent-encoded /success paths and /success route IDs', async () => {
	resetInMemoryRateLimiter();
	const encodedUrls = [
		'https://komma.so/%73uccess',
		'https://komma.so/%73uccess/',
		'https://komma.so/%73uccess/__data.json',
		'https://komma.so/%73uccess/subpath'
	];

	for (const url of encodedUrls) {
		const response = await runThroughHook(
			url,
			() =>
				new Response('ok', {
					status: 200,
					headers: {
						'Cache-Control': 'public, max-age=3600',
						'Referrer-Policy': 'strict-origin-when-cross-origin'
					}
				}),
			{
				headers: { 'cf-connecting-ip': '198.51.100.60' },
				platform: { env: {} },
				routeId: null
			}
		);
		assert.equal(response.status, 200);
		assert.equal(response.headers.get('cache-control'), 'no-store', `cache-control for ${url}`);
		assert.equal(
			response.headers.get('referrer-policy'),
			'no-referrer',
			`referrer-policy for ${url}`
		);
	}

	// Route-ID match applies headers even if pathname does not look like /success.
	const routeIdResponse = await runThroughHook(
		'https://komma.so/custom-alias',
		() => new Response('ok', { status: 200 }),
		{
			headers: { 'cf-connecting-ip': '198.51.100.61' },
			platform: { env: {} },
			routeId: '/success'
		}
	);
	assert.equal(routeIdResponse.status, 200);
	assert.equal(routeIdResponse.headers.get('cache-control'), 'no-store');
	assert.equal(routeIdResponse.headers.get('referrer-policy'), 'no-referrer');

	// Exhaust the remaining budget for 198.51.100.60 via unencoded /success, then verify /%73uccess/subpath hits 429 with security headers.
	for (let i = encodedUrls.length; i < RATE_LIMIT_POLICIES.success.limit; i++) {
		const res = await runThroughHook(
			'https://komma.so/success',
			() => new Response('ok', { status: 200 }),
			{
				headers: { 'cf-connecting-ip': '198.51.100.60' },
				platform: { env: {} },
				routeId: '/success'
			}
		);
		assert.equal(res.status, 200);
	}

	const blockedEncoded = await runThroughHook(
		'https://komma.so/%73uccess/subpath',
		() => new Response('ok', { status: 200 }),
		{
			headers: { 'cf-connecting-ip': '198.51.100.60' },
			platform: { env: {} },
			routeId: null
		}
	);
	assert.equal(blockedEncoded.status, 429);
	assert.equal(blockedEncoded.headers.get('cache-control'), 'no-store');
	assert.equal(blockedEncoded.headers.get('referrer-policy'), 'no-referrer');

	// Malformed percent-encoding does not throw or receive success headers.
	const malformedResponse = await runThroughHook(
		'https://komma.so/%E0%A4%A',
		() =>
			new Response('not found', {
				status: 404,
				headers: { 'Cache-Control': 'public, max-age=60' }
			}),
		{ routeId: null }
	);
	assert.equal(malformedResponse.status, 404);
	assert.equal(malformedResponse.headers.get('cache-control'), 'public, max-age=60');
	assert.equal(malformedResponse.headers.get('referrer-policy'), null);
});

test('hooks.server.ts preserves streamed /success response bodies without buffering', async () => {
	resetInMemoryRateLimiter();
	let controller!: ReadableStreamDefaultController<Uint8Array>;
	const encoder = new TextEncoder();
	const decoder = new TextDecoder();

	const stream = new ReadableStream<Uint8Array>({
		start(ctrl) {
			controller = ctrl;
			ctrl.enqueue(encoder.encode('<html>shell'));
		}
	});

	const response = await runThroughHook(
		'https://komma.so/success?checkout_id=00000000-0000-4000-8000-000000000005',
		() =>
			new Response(stream, {
				status: 200,
				headers: { 'Content-Type': 'text/html; charset=utf-8' }
			}),
		{
			headers: { 'cf-connecting-ip': '198.51.100.70' },
			platform: { env: {} },
			routeId: '/success'
		}
	);

	assert.equal(response.headers.get('cache-control'), 'no-store');
	assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
	assert.ok(response.body, 'streamed response must preserve body');

	const reader = response.body.getReader();
	const firstChunk = await reader.read();
	assert.equal(firstChunk.done, false);
	assert.equal(decoder.decode(firstChunk.value), '<html>shell');

	controller.enqueue(encoder.encode('<script>streamed-license</script></html>'));
	controller.close();

	const secondChunk = await reader.read();
	assert.equal(secondChunk.done, false);
	assert.equal(decoder.decode(secondChunk.value), '<script>streamed-license</script></html>');

	const end = await reader.read();
	assert.equal(end.done, true);
});

test('hooks.server.ts sets X-Robots-Tag: noindex, nofollow on /api/* normal, encoded, immutable, and rate-limited responses', async () => {
	resetInMemoryRateLimiter();

	const apiUrls = [
		'https://komma.so/api/checkout',
		'https://komma.so/api/download/macos',
		'https://komma.so/%61pi/checkout',
		'https://komma.so/api'
	];

	for (const url of apiUrls) {
		const response = await runThroughHook(
			url,
			() => Response.json({ ok: true }),
			{
				headers: { 'cf-connecting-ip': '198.51.100.80' },
				platform: { env: {} }
			}
		);
		assert.equal(response.status, 200);
		assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow', `x-robots-tag for ${url}`);
	}

	// Immutable redirect response on /api/* must also receive X-Robots-Tag.
	const redirectRes = await runThroughHook(
		'https://komma.so/api/download/macos',
		() => Response.redirect('https://cdn.komma.so/komma.dmg', 302),
		{
			headers: { 'cf-connecting-ip': '198.51.100.81' },
			platform: { env: {} }
		}
	);
	assert.equal(redirectRes.status, 302);
	assert.equal(redirectRes.headers.get('location'), 'https://cdn.komma.so/komma.dmg');
	assert.equal(redirectRes.headers.get('x-robots-tag'), 'noindex, nofollow');

	// Rate-limited 429 response on /api/checkout must also receive X-Robots-Tag.
	const mockLimiter: RateLimiterLike = {
		async limit() {
			return { success: false };
		}
	};
	const rateLimitedApi = await runThroughHook(
		'https://komma.so/api/checkout',
		() => Response.json({ ok: true }),
		{
			headers: { 'cf-connecting-ip': '198.51.100.82' },
			platform: { env: { CHECKOUT_RATE_LIMITER: mockLimiter } },
			routeId: '/api/checkout'
		}
	);
	assert.equal(rateLimitedApi.status, 429);
	assert.equal(rateLimitedApi.headers.get('x-robots-tag'), 'noindex, nofollow');

	// Rate-limited 429 response on /success must also receive X-Robots-Tag.
	const rateLimitedSuccess = await runThroughHook(
		'https://komma.so/success',
		() => new Response('ok', { status: 200 }),
		{
			headers: { 'cf-connecting-ip': '198.51.100.83' },
			platform: { env: { SUCCESS_RATE_LIMITER: mockLimiter } },
			routeId: '/success'
		}
	);
	assert.equal(rateLimitedSuccess.status, 429);
	assert.equal(rateLimitedSuccess.headers.get('x-robots-tag'), 'noindex, nofollow');
});
