import assert from 'node:assert/strict';
import test from 'node:test';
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
