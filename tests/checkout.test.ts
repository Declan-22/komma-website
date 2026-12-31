import assert from 'node:assert/strict';
import test from 'node:test';
import { handle } from '../src/hooks.server.ts';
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
