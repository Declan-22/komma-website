import assert from 'node:assert/strict';
import test from 'node:test';
import { handle } from '../src/hooks.server.ts';
import { RATE_LIMIT_POLICIES, resetInMemoryRateLimiter } from '../src/lib/server/rate-limit.ts';
import { GET } from '../src/routes/api/checkout/+server.ts';

interface RecordedRequest {
	method: string;
	url: URL;
	body: Record<string, unknown> | null;
}

const DEFAULT_FALLBACK_PRODUCT_ID = '5fa4f9c1-eee7-4c39-8dae-c9273fa911c8';

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json' }
	});
}

function withMockPolarFetch(
	t: test.TestContext,
	handler: (req: RecordedRequest) => Response | Promise<Response>
): RecordedRequest[] {
	const recorded: RecordedRequest[] = [];
	const originalFetch = globalThis.fetch;

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const request = input instanceof Request ? input : new Request(input, init);
		const rawBody = request.method === 'GET' || request.method === 'HEAD' ? '' : await request.text();
		const record: RecordedRequest = {
			method: request.method,
			url: new URL(request.url),
			body: rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : null
		};
		recorded.push(record);
		return handler(record);
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	return recorded;
}

function createCheckoutEvent(urlString: string, env: Record<string, string> = {}) {
	return {
		request: new Request(urlString, { method: 'GET' }),
		platform: { env }
	} as unknown as Parameters<typeof GET>[0];
}

test('GET /api/checkout ignores untrusted products and discount_id query parameters', async (t) => {
	const configuredProductId = '11111111-2222-3333-4444-555555555555';
	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_secure_001',
				url: 'https://checkout.polar.sh/chk_test_secure_001'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	const response = await GET(
		createCheckoutEvent(
			'https://komma.so/api/checkout?products=00000000-0000-0000-0000-000000000001&discount_id=00000000-0000-0000-0000-000000000002',
			{
				POLAR_ACCESS_TOKEN: 'polar_test_token',
				POLAR_PRODUCT_ID: configuredProductId
			}
		)
	);

	assert.equal(response.status, 302);
	assert.equal(response.headers.get('location'), 'https://checkout.polar.sh/chk_test_secure_001');
	assert.equal(recorded.length, 1);
	assert.equal(recorded[0].method, 'POST');
	assert.equal(recorded[0].url.pathname, '/v1/checkouts/');
	assert.deepEqual(recorded[0].body?.products, [configuredProductId]);
	assert.equal('discount_id' in (recorded[0].body ?? {}), false);
	assert.equal(recorded[0].body?.allow_discount_codes, true);
});

test('GET /api/checkout uses default product ID fallback when POLAR_PRODUCT_ID is unset and ignores multiple products params', async (t) => {
	const prevProductId = process.env.POLAR_PRODUCT_ID;
	delete process.env.POLAR_PRODUCT_ID;
	t.after(() => {
		if (prevProductId !== undefined) {
			process.env.POLAR_PRODUCT_ID = prevProductId;
		}
	});

	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_fallback_002',
				url: 'https://checkout.polar.sh/chk_test_fallback_002'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	const response = await GET(
		createCheckoutEvent(
			'https://komma.so/api/checkout?products=00000000-0000-0000-0000-000000000001&products=00000000-0000-0000-0000-000000000003',
			{
				POLAR_ACCESS_TOKEN: 'polar_test_token'
			}
		)
	);

	assert.equal(response.status, 302);
	assert.equal(recorded.length, 1);
	assert.deepEqual(recorded[0].body?.products, [DEFAULT_FALLBACK_PRODUCT_ID]);
	assert.equal('discount_id' in (recorded[0].body ?? {}), false);
});

test('GET /api/checkout preserves theme and customer_email handling', async (t) => {
	const configuredProductId = '11111111-2222-3333-4444-555555555555';
	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_theme_003',
				url: 'https://checkout.polar.sh/chk_test_theme_003'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	const response = await GET(
		createCheckoutEvent(
			'https://komma.so/api/checkout?theme=dark&customer_email=buyer@example.com&discount_id=00000000-0000-0000-0000-000000000002',
			{
				POLAR_ACCESS_TOKEN: 'polar_test_token',
				POLAR_PRODUCT_ID: configuredProductId
			}
		)
	);

	assert.equal(response.status, 302);
	assert.equal(
		response.headers.get('location'),
		'https://checkout.polar.sh/chk_test_theme_003?theme=dark'
	);
	assert.equal(recorded.length, 1);
	assert.deepEqual(recorded[0].body?.products, [configuredProductId]);
	assert.equal(recorded[0].body?.customer_email, 'buyer@example.com');
	assert.equal('discount_id' in (recorded[0].body ?? {}), false);
});

test('GET /api/checkout returns 503 when POLAR_ACCESS_TOKEN is unset', async (t) => {
	const prevToken = process.env.POLAR_ACCESS_TOKEN;
	delete process.env.POLAR_ACCESS_TOKEN;
	t.after(() => {
		if (prevToken !== undefined) {
			process.env.POLAR_ACCESS_TOKEN = prevToken;
		}
	});

	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	const response = await GET(createCheckoutEvent('https://komma.so/api/checkout', {}));

	assert.equal(response.status, 503);
	assert.equal(recorded.length, 0);
});

test('GET /api/checkout ignores untrusted request origin and uses canonical https://komma.so callbacks', async (t) => {
	const prevSiteOrigin = process.env.SITE_ORIGIN;
	delete process.env.SITE_ORIGIN;
	t.after(() => {
		if (prevSiteOrigin !== undefined) {
			process.env.SITE_ORIGIN = prevSiteOrigin;
		}
	});

	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_origin_004',
				url: 'https://checkout.polar.sh/chk_test_origin_004'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	const request = new Request('https://canary.invalid/api/checkout', {
		method: 'GET',
		headers: { host: 'canary.invalid' }
	});
	const response = await handle({
		event: {
			request,
			url: new URL(request.url),
			platform: { env: { POLAR_ACCESS_TOKEN: 'polar_test_token' } },
			getClientAddress: () => '127.0.0.1'
		} as unknown as Parameters<typeof handle>[0]['event'],
		resolve: async (ev) => GET(ev as unknown as Parameters<typeof GET>[0])
	});

	assert.equal(response.status, 302);
	assert.equal(response.headers.get('location'), 'https://checkout.polar.sh/chk_test_origin_004');
	assert.equal(recorded.length, 1);
	assert.equal(recorded[0].body?.success_url, 'https://komma.so/success?checkout_id={CHECKOUT_ID}');
	assert.equal(recorded[0].body?.return_url, 'https://komma.so/pricing');
});

test('GET /api/checkout respects explicit SITE_ORIGIN override and normalizes trailing slash or path', async (t) => {
	const prevSiteOrigin = process.env.SITE_ORIGIN;
	delete process.env.SITE_ORIGIN;
	t.after(() => {
		if (prevSiteOrigin !== undefined) {
			process.env.SITE_ORIGIN = prevSiteOrigin;
		}
	});

	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_origin_005',
				url: 'https://checkout.polar.sh/chk_test_origin_005'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	const response = await GET(
		createCheckoutEvent('https://canary.invalid/api/checkout', {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			SITE_ORIGIN: 'https://staging.komma.so/some/path/'
		})
	);

	assert.equal(response.status, 302);
	assert.equal(recorded.length, 1);
	assert.equal(
		recorded[0].body?.success_url,
		'https://staging.komma.so/success?checkout_id={CHECKOUT_ID}'
	);
	assert.equal(recorded[0].body?.return_url, 'https://staging.komma.so/pricing');
});

test('GET /api/checkout allows explicit localhost/127.0.0.1 http SITE_ORIGIN for local development', async (t) => {
	const prevSiteOrigin = process.env.SITE_ORIGIN;
	delete process.env.SITE_ORIGIN;
	t.after(() => {
		if (prevSiteOrigin !== undefined) {
			process.env.SITE_ORIGIN = prevSiteOrigin;
		}
	});

	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_origin_006',
				url: 'https://checkout.polar.sh/chk_test_origin_006'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	for (const localOrigin of ['http://localhost:5173/', 'http://127.0.0.1:4173/checkout']) {
		const response = await GET(
			createCheckoutEvent('https://canary.invalid/api/checkout', {
				POLAR_ACCESS_TOKEN: 'polar_test_token',
				SITE_ORIGIN: localOrigin
			})
		);
		assert.equal(response.status, 302);
	}

	assert.equal(recorded.length, 2);
	assert.equal(
		recorded[0].body?.success_url,
		'http://localhost:5173/success?checkout_id={CHECKOUT_ID}'
	);
	assert.equal(recorded[0].body?.return_url, 'http://localhost:5173/pricing');
	assert.equal(
		recorded[1].body?.success_url,
		'http://127.0.0.1:4173/success?checkout_id={CHECKOUT_ID}'
	);
	assert.equal(recorded[1].body?.return_url, 'http://127.0.0.1:4173/pricing');
});

test('GET /api/checkout falls back to https://komma.so when SITE_ORIGIN is malformed or uses disallowed http host', async (t) => {
	const prevSiteOrigin = process.env.SITE_ORIGIN;
	delete process.env.SITE_ORIGIN;
	t.after(() => {
		if (prevSiteOrigin !== undefined) {
			process.env.SITE_ORIGIN = prevSiteOrigin;
		}
	});

	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_origin_007',
				url: 'https://checkout.polar.sh/chk_test_origin_007'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	for (const invalidOrigin of [
		'not-a-valid-url',
		'http://canary.invalid',
		'http://komma.so',
		'javascript:alert(1)',
		'https://user:pass@komma.so'
	]) {
		const response = await GET(
			createCheckoutEvent('https://canary.invalid/api/checkout', {
				POLAR_ACCESS_TOKEN: 'polar_test_token',
				SITE_ORIGIN: invalidOrigin
			})
		);
		assert.equal(response.status, 302);
	}

	assert.equal(recorded.length, 5);
	for (const req of recorded) {
		assert.equal(req.body?.success_url, 'https://komma.so/success?checkout_id={CHECKOUT_ID}');
		assert.equal(req.body?.return_url, 'https://komma.so/pricing');
	}
});

test('GET /api/checkout ignores spoofed proxy headers in non-Cloudflare deployments and uses getClientAddress()', async (t) => {
	const prevToken = process.env.POLAR_ACCESS_TOKEN;
	process.env.POLAR_ACCESS_TOKEN = 'polar_test_token';
	t.after(() => {
		if (prevToken === undefined) {
			delete process.env.POLAR_ACCESS_TOKEN;
		} else {
			process.env.POLAR_ACCESS_TOKEN = prevToken;
		}
	});

	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_ip_non_cf',
				url: 'https://checkout.polar.sh/chk_test_ip_non_cf'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	const request = new Request('https://komma.so/api/checkout', {
		method: 'GET',
		headers: {
			'cf-connecting-ip': '203.0.113.99',
			'x-forwarded-for': '198.51.100.1, 10.0.0.1',
			'x-real-ip': '198.51.100.2'
		}
	});

	const response = await GET({
		request,
		platform: undefined,
		getClientAddress: () => '127.0.0.1'
	} as unknown as Parameters<typeof GET>[0]);

	assert.equal(response.status, 302);
	assert.equal(recorded.length, 1);
	assert.equal(recorded[0].body?.customer_ip_address, '127.0.0.1');
});

test('GET /api/checkout trusts cf-connecting-ip on Cloudflare and falls back to getClientAddress() when absent', async (t) => {
	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_ip_cf',
				url: 'https://checkout.polar.sh/chk_test_ip_cf'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	const platform = { env: { POLAR_ACCESS_TOKEN: 'polar_test_token' } };

	const cfRequest = new Request('https://komma.so/api/checkout', {
		method: 'GET',
		headers: {
			'cf-connecting-ip': '203.0.113.55',
			'x-forwarded-for': '198.51.100.1, 10.0.0.1',
			'x-real-ip': '198.51.100.2'
		}
	});
	const cfResponse = await GET({
		request: cfRequest,
		platform,
		getClientAddress: () => '127.0.0.1'
	} as unknown as Parameters<typeof GET>[0]);
	assert.equal(cfResponse.status, 302);

	const noCfHeaderRequest = new Request('https://komma.so/api/checkout', {
		method: 'GET',
		headers: {
			'x-forwarded-for': '198.51.100.1, 10.0.0.1',
			'x-real-ip': '198.51.100.2'
		}
	});
	const noCfHeaderResponse = await GET({
		request: noCfHeaderRequest,
		platform,
		getClientAddress: () => '127.0.0.1'
	} as unknown as Parameters<typeof GET>[0]);
	assert.equal(noCfHeaderResponse.status, 302);

	assert.equal(recorded.length, 2);
	assert.equal(recorded[0].body?.customer_ip_address, '203.0.113.55');
	assert.equal(recorded[1].body?.customer_ip_address, '127.0.0.1');
});

test('GET /api/checkout omits customer_ip_address when getClientAddress() throws and no trusted header exists', async (t) => {
	const recorded = withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			return jsonResponse({
				id: 'chk_test_ip_throw',
				url: 'https://checkout.polar.sh/chk_test_ip_throw'
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	const response = await GET({
		request: new Request('https://komma.so/api/checkout', {
			method: 'GET',
			headers: {
				'x-forwarded-for': '198.51.100.1',
				'x-real-ip': '198.51.100.2'
			}
		}),
		platform: { env: { POLAR_ACCESS_TOKEN: 'polar_test_token' } },
		getClientAddress: () => {
			throw new Error('Peer socket address unavailable');
		}
	} as unknown as Parameters<typeof GET>[0]);

	assert.equal(response.status, 302);
	assert.equal(recorded.length, 1);
	assert.equal(recorded[0].body?.customer_ip_address, undefined);
});

test('GET /api/checkout cannot bypass rate limit by rotating X-Forwarded-For in non-Cloudflare mode', async (t) => {
	resetInMemoryRateLimiter();
	const prevToken = process.env.POLAR_ACCESS_TOKEN;
	process.env.POLAR_ACCESS_TOKEN = 'polar_test_token';
	t.after(() => {
		if (prevToken === undefined) {
			delete process.env.POLAR_ACCESS_TOKEN;
		} else {
			process.env.POLAR_ACCESS_TOKEN = prevToken;
		}
	});

	let polarCalls = 0;
	withMockPolarFetch(t, ({ method, url }) => {
		if (method === 'POST' && url.pathname === '/v1/checkouts/') {
			polarCalls += 1;
			return jsonResponse({
				id: `chk_spoof_${polarCalls}`,
				url: `https://checkout.polar.sh/chk_spoof_${polarCalls}`
			});
		}
		throw new Error(`Unexpected Polar API request: ${method} ${url.toString()}`);
	});

	for (let i = 1; i <= RATE_LIMIT_POLICIES.checkout.limit; i++) {
		const request = new Request('https://komma.so/api/checkout', { method: 'GET' });
		const response = await handle({
			event: {
				request,
				url: new URL(request.url),
				platform: undefined,
				getClientAddress: () => '127.0.0.1'
			} as unknown as Parameters<typeof handle>[0]['event'],
			resolve: async (ev) => GET(ev as unknown as Parameters<typeof GET>[0])
		});
		assert.equal(response.status, 302);
	}

	for (let i = 1; i <= 5; i++) {
		const request = new Request('https://komma.so/api/checkout', {
			method: 'GET',
			headers: {
				'x-forwarded-for': `198.51.100.${i}, 10.0.0.1`,
				'cf-connecting-ip': `203.0.113.${i}`
			}
		});
		const response = await handle({
			event: {
				request,
				url: new URL(request.url),
				platform: undefined,
				getClientAddress: () => '127.0.0.1'
			} as unknown as Parameters<typeof handle>[0]['event'],
			resolve: async (ev) => GET(ev as unknown as Parameters<typeof GET>[0])
		});
		assert.equal(response.status, 429);
	}

	assert.equal(polarCalls, RATE_LIMIT_POLICIES.checkout.limit);
});
