import assert from 'node:assert/strict';
import test from 'node:test';
import { POLAR_ORGANIZATION_ID } from '../src/lib/server/polar.ts';
import { load } from '../src/routes/success/+page.server.ts';

interface RecordedRequest {
	method: string;
	url: URL;
}

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json' }
	});
}

function createLoadEvent(
	checkoutId: string | null,
	env: Record<string, string> = {},
	recordedHeaders?: Record<string, string>
) {
	const url = new URL('https://komma.so/success');
	if (checkoutId !== null) {
		url.searchParams.set('checkout_id', checkoutId);
	}
	return {
		url,
		platform: { env },
		setHeaders: (headers: Record<string, string>) => {
			if (recordedHeaders) {
				Object.assign(recordedHeaders, headers);
			}
		}
	} as unknown as Parameters<typeof load>[0];
}

function withMockPolarFetch(
	t: test.TestContext,
	handler: (req: RecordedRequest) => Response | Promise<Response>
): RecordedRequest[] {
	const recorded: RecordedRequest[] = [];
	const originalFetch = globalThis.fetch;

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const request = input instanceof Request ? input : new Request(input, init);
		const record: RecordedRequest = {
			method: request.method,
			url: new URL(request.url)
		};
		recorded.push(record);
		return handler(record);
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	return recorded;
}

const VICTIM_KEY = 'KOMMA-MARKER-VICTIM-KEY';
const UUID_MISSING_TOKEN = '00000000-0000-4000-8000-000000000001';
const UUID_UNPAID = '00000000-0000-4000-8000-000000000002';
const UUID_PAID_NO_KEY = '00000000-0000-4000-8000-000000000003';
const UUID_MISMATCH = '00000000-0000-4000-8000-000000000004';
const UUID_PAID_VALID = '00000000-0000-4000-8000-000000000005';
const UUID_HEADERS_NO_TOKEN = '00000000-0000-4000-8000-000000000006';
const UUID_HEADERS_ERROR = '00000000-0000-4000-8000-000000000007';

test('returns preview receipt when checkout_id is absent', async () => {
	const result = await load(createLoadEvent(null));
	assert.equal(result.receipt.status, 'preview');
	assert.equal(result.receipt.checkoutId, null);
	assert.equal(result.receipt.licenseKey, null);
});

test('malformed non-UUID checkout_id returns pending fallback receipt with zero outbound Polar API calls', async (t) => {
	const recorded = withMockPolarFetch(t, ({ url }) => {
		throw new Error(`Unexpected Polar API request for malformed checkout_id: ${url.toString()}`);
	});

	const invalidIds = [
		'not-a-valid-uuid',
		'chk_test_unpaid_001',
		'../orders/123',
		`${UUID_PAID_VALID}?extra=1`,
		` ${UUID_PAID_VALID} `,
		'00000000-0000-4000-8000-00000000000g'
	];

	for (const invalidId of invalidIds) {
		const headers: Record<string, string> = {};
		const result = await load(
			createLoadEvent(
				invalidId,
				{
					POLAR_ACCESS_TOKEN: 'polar_test_token',
					POLAR_ORGANIZATION_ID
				},
				headers
			)
		);

		assert.equal(result.receipt.status, 'pending', `status for ${invalidId}`);
		assert.equal(result.receipt.checkoutId, invalidId, `checkoutId for ${invalidId}`);
		assert.equal(result.receipt.licenseKey, null, `licenseKey for ${invalidId}`);
		assert.equal(headers['Cache-Control'], 'no-store');
		assert.equal(headers['Referrer-Policy'], 'no-referrer');
	}

	assert.equal(recorded.length, 0);
});

test('returns pending fallback receipt when POLAR_ACCESS_TOKEN is unset', async () => {
	const prev = process.env.POLAR_ACCESS_TOKEN;
	delete process.env.POLAR_ACCESS_TOKEN;
	try {
		const result = await load(createLoadEvent(UUID_MISSING_TOKEN, {}));
		assert.equal(result.receipt.status, 'pending');
		assert.equal(result.receipt.checkoutId, UUID_MISSING_TOKEN);
		assert.equal(result.receipt.licenseKey, null);
	} finally {
		if (prev !== undefined) {
			process.env.POLAR_ACCESS_TOKEN = prev;
		}
	}
});

test('unpaid checkout (status: open) does not query or return any license key', async (t) => {
	const recorded = withMockPolarFetch(t, ({ url }) => {
		if (url.pathname === `/v1/checkouts/${UUID_UNPAID}`) {
			return jsonResponse({
				id: UUID_UNPAID,
				status: 'open',
				customer_id: 'cust_attacker_001',
				customer_email: 'attacker@example.com',
				currency: 'usd',
				total_amount: 3900
			});
		}
		throw new Error(`Unexpected Polar API request for unpaid checkout: ${url.toString()}`);
	});

	const result = await load(
		createLoadEvent(UUID_UNPAID, {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_ORGANIZATION_ID
		})
	);

	assert.equal(result.receipt.status, 'pending');
	assert.equal(result.receipt.licenseKey, null);
	assert.equal(result.receipt.customerEmail, 'attacker@example.com');
	assert.equal(recorded.length, 1);
	assert.equal(recorded[0].url.pathname, `/v1/checkouts/${UUID_UNPAID}`);
});

test('paid checkout without customer license key does not leak another customer key or issue unscoped license-keys list', async (t) => {
	const recorded = withMockPolarFetch(t, ({ url }) => {
		if (url.pathname === `/v1/checkouts/${UUID_PAID_NO_KEY}`) {
			return jsonResponse({
				id: UUID_PAID_NO_KEY,
				status: 'succeeded',
				customer_id: 'cust_attacker_002',
				customer_email: 'attacker2@example.com',
				currency: 'usd',
				total_amount: 3900
			});
		}
		if (url.pathname === '/v1/benefit-grants/') {
			assert.equal(url.searchParams.get('customer_id'), 'cust_attacker_002');
			assert.equal(url.searchParams.get('organization_id'), POLAR_ORGANIZATION_ID);
			assert.equal(url.searchParams.get('is_granted'), 'true');
			return jsonResponse({
				items: [],
				pagination: { total_count: 0, max_page: 1 }
			});
		}
		if (url.pathname === '/v1/license-keys/') {
			return jsonResponse({
				items: [
					{
						id: 'lk_victim_999',
						organization_id: POLAR_ORGANIZATION_ID,
						customer_id: 'cust_victim_999',
						key: VICTIM_KEY,
						limit_activations: 2
					}
				],
				pagination: { total_count: 1, max_page: 1 }
			});
		}
		throw new Error(`Unexpected Polar API request: ${url.toString()}`);
	});

	const result = await load(
		createLoadEvent(UUID_PAID_NO_KEY, {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_ORGANIZATION_ID
		})
	);

	assert.equal(result.receipt.status, 'paid');
	assert.equal(result.receipt.licenseKey, null);
	assert.equal(
		recorded.some((req) => req.url.pathname === '/v1/license-keys/'),
		false,
		'must never call unscoped GET /v1/license-keys/'
	);
	assert.equal(
		recorded.some(
			(req) =>
				req.url.pathname === '/v1/benefit-grants/' &&
				req.url.searchParams.get('customer_id') === 'cust_attacker_002'
		),
		true
	);
});

test('fails closed when fetched license key belongs to a different customer or organization', async (t) => {
	withMockPolarFetch(t, ({ url }) => {
		if (url.pathname === `/v1/checkouts/${UUID_MISMATCH}`) {
			return jsonResponse({
				id: UUID_MISMATCH,
				status: 'succeeded',
				customer_id: 'cust_buyer_003',
				customer_email: 'buyer3@example.com',
				currency: 'usd',
				total_amount: 3900
			});
		}
		if (url.pathname === '/v1/benefit-grants/') {
			return jsonResponse({
				items: [
					{
						id: 'grant_wrong_customer',
						customer_id: 'cust_victim_999',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_victim_999' }
					},
					{
						id: 'grant_mismatched_key_owner',
						customer_id: 'cust_buyer_003',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_wrong_owner' }
					},
					{
						id: 'grant_mismatched_org',
						customer_id: 'cust_buyer_003',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_wrong_org' }
					}
				],
				pagination: { total_count: 3, max_page: 1 }
			});
		}
		if (url.pathname === '/v1/license-keys/lk_wrong_owner') {
			return jsonResponse({
				id: 'lk_wrong_owner',
				organization_id: POLAR_ORGANIZATION_ID,
				customer_id: 'cust_victim_999',
				key: VICTIM_KEY,
				limit_activations: 2
			});
		}
		if (url.pathname === '/v1/license-keys/lk_wrong_org') {
			return jsonResponse({
				id: 'lk_wrong_org',
				organization_id: 'org_other_999',
				customer_id: 'cust_buyer_003',
				key: 'KOMMA-OTHER-ORG-KEY',
				limit_activations: 2
			});
		}
		throw new Error(`Unexpected Polar API request: ${url.toString()}`);
	});

	const result = await load(
		createLoadEvent(UUID_MISMATCH, {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_ORGANIZATION_ID
		})
	);

	assert.equal(result.receipt.status, 'paid');
	assert.equal(result.receipt.licenseKey, null);
});

test('paid checkout returns verified customer-owned license key and activation limit', async (t) => {
	const recorded = withMockPolarFetch(t, ({ url }) => {
		if (url.pathname === `/v1/checkouts/${UUID_PAID_VALID}`) {
			return jsonResponse({
				id: UUID_PAID_VALID,
				status: 'confirmed',
				customer_id: 'cust_legit_004',
				customer_email: 'legit@example.com',
				currency: 'usd',
				total_amount: 3900
			});
		}
		if (url.pathname === '/v1/benefit-grants/') {
			assert.equal(url.searchParams.get('customer_id'), 'cust_legit_004');
			return jsonResponse({
				items: [
					{
						id: 'grant_non_license',
						customer_id: 'cust_legit_004',
						is_granted: true,
						is_revoked: false,
						properties: {}
					},
					{
						id: 'grant_license_004',
						customer_id: 'cust_legit_004',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_legit_004' }
					}
				],
				pagination: { total_count: 2, max_page: 1 }
			});
		}
		if (url.pathname === '/v1/license-keys/lk_legit_004') {
			return jsonResponse({
				id: 'lk_legit_004',
				organization_id: POLAR_ORGANIZATION_ID,
				customer_id: 'cust_legit_004',
				key: 'KOMMA-LEGIT-KEY-004',
				limit_activations: 3
			});
		}
		throw new Error(`Unexpected Polar API request: ${url.toString()}`);
	});

	const result = await load(
		createLoadEvent(UUID_PAID_VALID, {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_ORGANIZATION_ID
		})
	);

	assert.equal(result.receipt.status, 'paid');
	assert.equal(result.receipt.customerEmail, 'legit@example.com');
	assert.equal(result.receipt.licenseKey, 'KOMMA-LEGIT-KEY-004');
	assert.equal(result.receipt.activationsLimit, 3);
	assert.equal(
		recorded.some((req) => req.url.pathname === '/v1/license-keys/'),
		false
	);
});

test('sets Cache-Control: no-store and Referrer-Policy: no-referrer on all /success loader branches', async (t) => {
	// 1. Preview mode (missing checkout_id)
	const previewHeaders: Record<string, string> = {};
	const previewResult = await load(createLoadEvent(null, {}, previewHeaders));
	assert.equal(previewResult.receipt.status, 'preview');
	assert.equal(previewHeaders['Cache-Control'], 'no-store');
	assert.equal(previewHeaders['Referrer-Policy'], 'no-referrer');

	// 2. Missing POLAR_ACCESS_TOKEN fallback
	const prev = process.env.POLAR_ACCESS_TOKEN;
	delete process.env.POLAR_ACCESS_TOKEN;
	try {
		const missingTokenHeaders: Record<string, string> = {};
		const missingTokenResult = await load(
			createLoadEvent(UUID_HEADERS_NO_TOKEN, {}, missingTokenHeaders)
		);
		assert.equal(missingTokenResult.receipt.status, 'pending');
		assert.equal(missingTokenHeaders['Cache-Control'], 'no-store');
		assert.equal(missingTokenHeaders['Referrer-Policy'], 'no-referrer');
	} finally {
		if (prev !== undefined) {
			process.env.POLAR_ACCESS_TOKEN = prev;
		}
	}

	// 3. Polar API error fallback
	withMockPolarFetch(t, () => {
		throw new Error('Polar API unavailable');
	});
	const errorHeaders: Record<string, string> = {};
	const errorResult = await load(
		createLoadEvent(
			UUID_HEADERS_ERROR,
			{
				POLAR_ACCESS_TOKEN: 'polar_test_token',
				POLAR_ORGANIZATION_ID
			},
			errorHeaders
		)
	);
	assert.equal(errorResult.receipt.status, 'pending');
	assert.equal(errorHeaders['Cache-Control'], 'no-store');
	assert.equal(errorHeaders['Referrer-Policy'], 'no-referrer');
});
