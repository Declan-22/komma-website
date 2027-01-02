import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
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
	const license = await result.license;
	assert.equal(result.receipt.status, 'preview');
	assert.equal(result.receipt.checkoutId, null);
	assert.equal(license.licenseKey, null);
	assert.equal(license.activationsLimit, 2);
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
		const license = await result.license;
		assert.equal(license.licenseKey, null, `licenseKey for ${invalidId}`);
		assert.equal(license.activationsLimit, 2, `activationsLimit for ${invalidId}`);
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
		const license = await result.license;
		assert.equal(result.receipt.status, 'pending');
		assert.equal(result.receipt.checkoutId, UUID_MISSING_TOKEN);
		assert.equal(license.licenseKey, null);
		assert.equal(license.activationsLimit, 2);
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

	const license = await result.license;
	assert.equal(result.receipt.status, 'pending');
	assert.equal(license.licenseKey, null);
	assert.equal(license.activationsLimit, 2);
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

	const license = await result.license;
	assert.equal(result.receipt.status, 'paid');
	assert.equal(license.licenseKey, null);
	assert.equal(license.activationsLimit, 2);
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

	const license = await result.license;
	assert.equal(result.receipt.status, 'paid');
	assert.equal(license.licenseKey, null);
	assert.equal(license.activationsLimit, 2);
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

	const license = await result.license;
	assert.equal(result.receipt.status, 'paid');
	assert.equal(result.receipt.customerEmail, 'legit@example.com');
	assert.equal(license.licenseKey, 'KOMMA-LEGIT-KEY-004');
	assert.equal(license.activationsLimit, 3);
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
	assert.equal((await errorResult.license).licenseKey, null);
	assert.equal(errorHeaders['Cache-Control'], 'no-store');
	assert.equal(errorHeaders['Referrer-Policy'], 'no-referrer');
});

test('streams license resolution after checkouts.get completes without awaiting benefitGrants.list', async (t) => {
	const checkoutId = '00000000-0000-4000-8000-000000000008';
	let releaseGrants!: () => void;
	const grantsGate = new Promise<void>((resolve) => {
		releaseGrants = resolve;
	});
	let grantsResolved = false;

	withMockPolarFetch(t, async ({ url }) => {
		if (url.pathname === `/v1/checkouts/${checkoutId}`) {
			return jsonResponse({
				id: checkoutId,
				status: 'succeeded',
				customer_id: 'cust_stream_008',
				customer_email: 'stream@example.com',
				currency: 'usd',
				total_amount: 3900
			});
		}
		if (url.pathname === '/v1/benefit-grants/') {
			await grantsGate;
			grantsResolved = true;
			return jsonResponse({
				items: [
					{
						id: 'grant_stream_1',
						customer_id: 'cust_stream_008',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_stream_1' }
					}
				],
				pagination: { total_count: 1, max_page: 1 }
			});
		}
		if (url.pathname === '/v1/license-keys/lk_stream_1') {
			return jsonResponse({
				id: 'lk_stream_1',
				organization_id: POLAR_ORGANIZATION_ID,
				customer_id: 'cust_stream_008',
				key: 'KOMMA-STREAM-KEY-008',
				limit_activations: 4
			});
		}
		throw new Error(`Unexpected Polar API request: ${url.toString()}`);
	});

	const result = await load(
		createLoadEvent(checkoutId, {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_ORGANIZATION_ID
		})
	);

	// load() must return receipt metadata while benefitGrants.list is still blocked.
	assert.equal(grantsResolved, false, 'load must not block on benefitGrants.list');
	assert.equal(result.receipt.status, 'paid');
	assert.equal(result.receipt.customerEmail, 'stream@example.com');
	assert.equal(result.receipt.amountFormatted, '$39.00');

	releaseGrants();
	const license = await result.license;
	assert.equal(grantsResolved, true);
	assert.equal(license.licenseKey, 'KOMMA-STREAM-KEY-008');
	assert.equal(license.activationsLimit, 4);
});

test('fetches up to 5 candidate license keys concurrently and picks the first valid key in grant order', async (t) => {
	const checkoutId = '00000000-0000-4000-8000-000000000009';
	let inFlight = 0;
	let maxConcurrency = 0;
	let releaseBarrier!: () => void;
	const allStarted = new Promise<void>((resolve) => {
		releaseBarrier = resolve;
	});
	const requestedIds: string[] = [];

	withMockPolarFetch(t, async ({ url }) => {
		if (url.pathname === `/v1/checkouts/${checkoutId}`) {
			return jsonResponse({
				id: checkoutId,
				status: 'succeeded',
				customer_id: 'cust_parallel_009',
				customer_email: 'parallel@example.com',
				currency: 'usd',
				total_amount: 3900
			});
		}
		if (url.pathname === '/v1/benefit-grants/') {
			return jsonResponse({
				items: [
					{
						id: 'g1',
						customer_id: 'cust_parallel_009',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_reject_1' }
					},
					{
						id: 'g2',
						customer_id: 'cust_parallel_009',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_wrong_owner_2' }
					},
					{
						id: 'g2_dup',
						customer_id: 'cust_parallel_009',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_wrong_owner_2' }
					},
					{
						id: 'g3',
						customer_id: 'cust_parallel_009',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_valid_slow_3' }
					},
					{
						id: 'g4',
						customer_id: 'cust_parallel_009',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_valid_fast_4' }
					},
					{
						id: 'g5',
						customer_id: 'cust_parallel_009',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_valid_5' }
					},
					{
						id: 'g6_over_cap',
						customer_id: 'cust_parallel_009',
						is_granted: true,
						is_revoked: false,
						properties: { license_key_id: 'lk_should_not_fetch_6' }
					}
				],
				pagination: { total_count: 7, max_page: 1 }
			});
		}
		if (url.pathname.startsWith('/v1/license-keys/')) {
			const id = url.pathname.slice('/v1/license-keys/'.length);
			requestedIds.push(id);
			inFlight += 1;
			if (inFlight > maxConcurrency) maxConcurrency = inFlight;
			if (requestedIds.length === 5) {
				releaseBarrier();
			}
			try {
				await allStarted;
				if (id === 'lk_reject_1') {
					throw new Error('Upstream transient failure');
				}
				if (id === 'lk_wrong_owner_2') {
					return jsonResponse({
						id,
						organization_id: POLAR_ORGANIZATION_ID,
						customer_id: 'cust_other_999',
						key: VICTIM_KEY,
						limit_activations: 2
					});
				}
				if (id === 'lk_valid_slow_3') {
					await new Promise((resolve) => setTimeout(resolve, 25));
					return jsonResponse({
						id,
						organization_id: POLAR_ORGANIZATION_ID,
						customer_id: 'cust_parallel_009',
						key: 'KOMMA-FIRST-VALID-3',
						limit_activations: 5
					});
				}
				return jsonResponse({
					id,
					organization_id: POLAR_ORGANIZATION_ID,
					customer_id: 'cust_parallel_009',
					key: `KOMMA-LATER-${id}`,
					limit_activations: 2
				});
			} finally {
				inFlight -= 1;
			}
		}
		throw new Error(`Unexpected Polar API request: ${url.toString()}`);
	});

	const result = await load(
		createLoadEvent(checkoutId, {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_ORGANIZATION_ID
		})
	);

	const license = await result.license;
	assert.equal(maxConcurrency, 5, 'all 5 unique candidate keys must be fetched concurrently');
	assert.deepEqual(requestedIds, [
		'lk_reject_1',
		'lk_wrong_owner_2',
		'lk_valid_slow_3',
		'lk_valid_fast_4',
		'lk_valid_5'
	]);
	assert.equal(license.licenseKey, 'KOMMA-FIRST-VALID-3');
	assert.equal(license.activationsLimit, 5);
});

test('benefitGrants.list failure preserves paid receipt metadata and resolves license safely', async (t) => {
	const checkoutId = '00000000-0000-4000-8000-000000000010';
	withMockPolarFetch(t, ({ url }) => {
		if (url.pathname === `/v1/checkouts/${checkoutId}`) {
			return jsonResponse({
				id: checkoutId,
				status: 'succeeded',
				customer_id: 'cust_grants_fail_010',
				customer_email: 'buyer10@example.com',
				currency: 'eur',
				total_amount: 4500
			});
		}
		if (url.pathname === '/v1/benefit-grants/') {
			throw new Error('benefitGrants upstream timeout');
		}
		throw new Error(`Unexpected Polar API request: ${url.toString()}`);
	});

	const result = await load(
		createLoadEvent(checkoutId, {
			POLAR_ACCESS_TOKEN: 'polar_test_token',
			POLAR_ORGANIZATION_ID
		})
	);

	assert.equal(result.receipt.status, 'paid');
	assert.equal(result.receipt.customerEmail, 'buyer10@example.com');
	assert.equal(result.receipt.amountFormatted, '€45.00');

	const license = await result.license;
	assert.deepEqual(license, { licenseKey: null, activationsLimit: 2 });
});

type SuccessPageModule = {
	COPY_SUCCESS_MESSAGE: string;
	COPY_ERROR_MESSAGE: string;
	COPY_SUCCESS_RESET_MS: number;
	COPY_ERROR_RESET_MS: number;
	createCopyKeyController: (options: {
		writeText: (text: string) => Promise<void>;
		setCopiedKey: (value: boolean) => void;
		getStatusMessage: () => string;
		setStatusMessage: (message: string) => void;
		scheduleTimeout?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
		clearScheduledTimeout?: (handle: ReturnType<typeof setTimeout>) => void;
		scheduleFrame?: (fn: () => void) => number;
		cancelFrame?: (handle: number) => void;
	}) => {
		copyKey: (licenseKey: string | null) => Promise<void>;
		dispose: () => void;
	};
	LICENSE_READY_MESSAGE: string;
	LICENSE_RETRY_MESSAGE: string;
	LICENSE_RETRY_NO_REFRESH_MESSAGE: string;
	createLicenseStatusController: (options: {
		setPending: (pending: boolean) => void;
		setStatusMessage: (message: string) => void;
		scheduleFrame?: (fn: () => void) => number;
		cancelFrame?: (handle: number) => void;
	}) => {
		observe: (params: {
			status: 'paid' | 'pending' | 'preview';
			checkoutId: string | null;
			licensePromise: Promise<{ licenseKey: string | null }>;
		}) => void;
		dispose: () => void;
	};
};

async function loadSuccessCopyControllerModule(): Promise<SuccessPageModule> {
	const pageSource = readFileSync(
		new URL('../src/routes/success/+page.svelte', import.meta.url),
		'utf8'
	);
	const moduleScriptMatch = pageSource.match(/<script\s+module\s+lang="ts">([\s\S]*?)<\/script>/);
	assert.ok(moduleScriptMatch, 'Expected <script module lang="ts"> in src/routes/success/+page.svelte');
	const transpiled = ts.transpileModule(moduleScriptMatch[1], {
		compilerOptions: {
			module: ts.ModuleKind.ESNext,
			target: ts.ScriptTarget.ES2022
		}
	});
	const dataUrl = `data:text/javascript;base64,${Buffer.from(transpiled.outputText, 'utf8').toString('base64')}`;
	return (await import(dataUrl)) as SuccessPageModule;
}

function createFakeScheduler() {
	let nextTimerId = 1;
	let nextFrameId = 1;
	const timers = new Map<number, { fn: () => void; ms: number }>();
	const frames = new Map<number, () => void>();
	const clearedTimers: number[] = [];
	const cancelledFrames: number[] = [];

	return {
		timers,
		frames,
		clearedTimers,
		cancelledFrames,
		scheduleTimeout: (fn: () => void, ms: number) => {
			const id = nextTimerId++;
			timers.set(id, { fn, ms });
			return id as unknown as ReturnType<typeof setTimeout>;
		},
		clearScheduledTimeout: (handle: ReturnType<typeof setTimeout>) => {
			const id = handle as unknown as number;
			clearedTimers.push(id);
			timers.delete(id);
		},
		scheduleFrame: (fn: () => void) => {
			const id = nextFrameId++;
			frames.set(id, fn);
			return id;
		},
		cancelFrame: (handle: number) => {
			cancelledFrames.push(handle);
			frames.delete(handle);
		},
		flushTimer(id: number) {
			const entry = timers.get(id);
			if (!entry) return false;
			timers.delete(id);
			entry.fn();
			return true;
		},
		flushAllFrames() {
			for (const [id, fn] of [...frames.entries()]) {
				frames.delete(id);
				fn();
			}
		}
	};
}

test('src/app.css defines shared .sr-only utility class', () => {
	const css = readFileSync(new URL('../src/app.css', import.meta.url), 'utf8');
	const srOnlyMatch = css.match(/\.sr-only\s*\{([\s\S]*?)\}/);
	assert.ok(srOnlyMatch, 'Expected .sr-only rule in src/app.css');
	const body = srOnlyMatch[1];
	assert.match(body, /position:\s*absolute;/);
	assert.match(body, /width:\s*1px;/);
	assert.match(body, /height:\s*1px;/);
	assert.match(body, /overflow:\s*hidden;/);
	assert.match(body, /clip:\s*rect\(0,\s*0,\s*0,\s*0\);/);
	assert.match(body, /white-space:\s*nowrap;/);
});

test('success/+page.svelte mounts persistent polite status region, hides decorative copy SVGs, and meets 24px target size', () => {
	const page = readFileSync(
		new URL('../src/routes/success/+page.svelte', import.meta.url),
		'utf8'
	);

	// Both persistent polite status regions mounted directly inside .key-section before conditional branches
	// and outside the aria-busy wrapper for streamed license content.
	const keySectionMatch = page.match(
		/<div class="key-section">\s*<p([^>]*)>\s*\{copyStatusMessage\}\s*<\/p>\s*<p([^>]*)>\s*\{licenseStatusMessage\}\s*<\/p>\s*\{#if receipt\.status === 'paid'\}\s*<div([^>]*)>\s*\{#await data\.license\}/
	);
	assert.ok(
		keySectionMatch,
		'Expected persistent copy and license status <p> regions directly inside .key-section before {#if receipt.status === \'paid\'} and outside the aria-busy wrapper around {#await data.license}'
	);
	const copyStatusAttrs = keySectionMatch[1];
	const licenseStatusAttrs = keySectionMatch[2];
	const busyWrapperAttrs = keySectionMatch[3];
	for (const statusAttrs of [copyStatusAttrs, licenseStatusAttrs]) {
		assert.match(statusAttrs, /\bclass="sr-only"/);
		assert.match(statusAttrs, /\brole="status"/);
		assert.match(statusAttrs, /\baria-live="polite"/);
		assert.match(statusAttrs, /\baria-atomic="true"/);
	}
	assert.match(busyWrapperAttrs, /\baria-busy=\{licensePending\}/);

	// Both inline SVGs inside button.inline-copy-btn must be hidden from assistive tech.
	const copyButtonMatch = page.match(
		/<button[\s\S]*?class="inline-copy-btn"[\s\S]*?>([\s\S]*?)<\/button>/
	);
	assert.ok(copyButtonMatch, 'Expected button.inline-copy-btn in success/+page.svelte');
	const svgs = [...copyButtonMatch[1].matchAll(/<svg\b([^>]*)>/g)];
	assert.equal(svgs.length, 2, 'Expected two inline <svg> icons inside button.inline-copy-btn');
	for (const [, attrs] of svgs) {
		assert.match(attrs, /\baria-hidden="true"/);
		assert.match(attrs, /\bfocusable="false"/);
	}

	// Copy button meets 24px x 24px minimum target size while preserving icon font-size.
	const btnCssMatch = page.match(/\.inline-copy-btn\s*\{([\s\S]*?)\}/);
	assert.ok(btnCssMatch, 'Expected .inline-copy-btn CSS rule');
	const btnCss = btnCssMatch[1];
	assert.match(btnCss, /min-width:\s*24px;/);
	assert.match(btnCss, /min-height:\s*24px;/);
	assert.match(btnCss, /padding:\s*4px;/);
	assert.match(btnCss, /font-size:\s*0\.9375rem;/);

	// Guards navigator.clipboard?.writeText and cleans up on unmount via $effect.
	assert.match(page, /navigator\.clipboard\?\.writeText/);
	assert.match(page, /\$effect\(\(\) => \{\s*return \(\) => \{\s*copyController\.dispose\(\);\s*\};\s*\}\);/);
	assert.match(page, /licenseStatusController\.dispose\(\);/);
});

test('copyKey controller announces success, handles rapid re-clicks with timer cancellation, handles clipboard failure, and cleans up on unmount', async () => {
	const mod = await loadSuccessCopyControllerModule();

	// 1. Success flow & 1800ms reset
	{
		const scheduler = createFakeScheduler();
		let copiedKey = false;
		let statusMessage = '';
		const written: string[] = [];

		const controller = mod.createCopyKeyController({
			writeText: async (text) => {
				written.push(text);
			},
			setCopiedKey: (value) => {
				copiedKey = value;
			},
			getStatusMessage: () => statusMessage,
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleTimeout: scheduler.scheduleTimeout,
			clearScheduledTimeout: scheduler.clearScheduledTimeout,
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		// Null key is a no-op.
		await controller.copyKey(null);
		assert.deepEqual(written, []);
		assert.equal(copiedKey, false);
		assert.equal(statusMessage, '');

		await controller.copyKey('KOMMA-KEY-123');
		assert.deepEqual(written, ['KOMMA-KEY-123']);
		assert.equal(copiedKey, true);
		assert.equal(statusMessage, mod.COPY_SUCCESS_MESSAGE);
		assert.equal(scheduler.timers.size, 1);
		assert.equal(scheduler.timers.get(1)?.ms, mod.COPY_SUCCESS_RESET_MS);
		assert.equal(mod.COPY_SUCCESS_RESET_MS, 1800);

		// Rapid re-click before first 1800ms timer expires:
		// cancels timer 1, clears statusMessage immediately, and re-announces on next animation frame.
		await controller.copyKey('KOMMA-KEY-123');
		assert.deepEqual(scheduler.clearedTimers, [1]);
		assert.equal(scheduler.timers.has(1), false);
		assert.equal(scheduler.timers.has(2), true);
		assert.equal(copiedKey, true);
		assert.equal(statusMessage, '', 'status message must clear before next-frame re-announcement');
		assert.equal(scheduler.frames.size, 1);

		scheduler.flushAllFrames();
		assert.equal(statusMessage, mod.COPY_SUCCESS_MESSAGE);

		// Firing timer 2 resets both copiedKey and statusMessage.
		assert.equal(scheduler.flushTimer(2), true);
		assert.equal(copiedKey, false);
		assert.equal(statusMessage, '');
	}

	// 2. Clipboard failure sets copiedKey = false, announces fallback, and clears after 4000ms
	{
		const scheduler = createFakeScheduler();
		let copiedKey = true;
		let statusMessage = '';

		const controller = mod.createCopyKeyController({
			writeText: async () => {
				throw new Error('Permission denied');
			},
			setCopiedKey: (value) => {
				copiedKey = value;
			},
			getStatusMessage: () => statusMessage,
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleTimeout: scheduler.scheduleTimeout,
			clearScheduledTimeout: scheduler.clearScheduledTimeout,
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		await controller.copyKey('KOMMA-KEY-456');
		assert.equal(copiedKey, false);
		assert.equal(statusMessage, mod.COPY_ERROR_MESSAGE);
		assert.equal(scheduler.timers.size, 1);
		assert.equal(scheduler.timers.get(1)?.ms, mod.COPY_ERROR_RESET_MS);
		assert.equal(mod.COPY_ERROR_RESET_MS, 4000);

		assert.equal(scheduler.flushTimer(1), true);
		assert.equal(statusMessage, '');
	}

	// 3. Dispose on unmount cancels pending timer & frame and ignores late async completion
	{
		const scheduler = createFakeScheduler();
		let copiedKey = false;
		let statusMessage = '';
		let resolveWrite!: () => void;

		const controller = mod.createCopyKeyController({
			writeText: () =>
				new Promise<void>((resolve) => {
					resolveWrite = resolve;
				}),
			setCopiedKey: (value) => {
				copiedKey = value;
			},
			getStatusMessage: () => statusMessage,
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleTimeout: scheduler.scheduleTimeout,
			clearScheduledTimeout: scheduler.clearScheduledTimeout,
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		// First trigger a pending frame + timer scenario, then dispose.
		statusMessage = mod.COPY_SUCCESS_MESSAGE;
		const inFlight = controller.copyKey('KOMMA-KEY-789');
		controller.dispose();
		resolveWrite();
		await inFlight;

		assert.equal(copiedKey, false);
		assert.equal(scheduler.timers.size, 0);
		assert.equal(scheduler.frames.size, 0);
	}
});

test('licenseStatus controller announces paid key resolution, null-key and rejection fallbacks, non-paid no-op, and cleans up on dispose', async () => {
	const mod = await loadSuccessCopyControllerModule();

	// 1. Paid checkout resolving with a license key
	{
		const scheduler = createFakeScheduler();
		let pending = false;
		let statusMessage = '';
		let resolveLicense!: (value: { licenseKey: string | null }) => void;

		const controller = mod.createLicenseStatusController({
			setPending: (value) => {
				pending = value;
			},
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		const licensePromise = new Promise<{ licenseKey: string | null }>((resolve) => {
			resolveLicense = resolve;
		});

		controller.observe({
			status: 'paid',
			checkoutId: 'checkout-123',
			licensePromise
		});

		assert.equal(pending, true);
		assert.equal(statusMessage, '');

		resolveLicense({ licenseKey: 'KOMMA-LIVE-KEY-123' });
		await licensePromise;
		await Promise.resolve();

		assert.equal(pending, false);
		assert.equal(statusMessage, '', 'announcement should defer by one animation frame');
		assert.equal(scheduler.frames.size, 1);

		scheduler.flushAllFrames();
		assert.equal(statusMessage, mod.LICENSE_READY_MESSAGE);
	}

	// 2. Paid checkout resolving with null licenseKey (with checkoutId -> mentions Refresh key)
	{
		const scheduler = createFakeScheduler();
		let pending = false;
		let statusMessage = '';

		const controller = mod.createLicenseStatusController({
			setPending: (value) => {
				pending = value;
			},
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		const licensePromise = Promise.resolve({ licenseKey: null });
		controller.observe({
			status: 'paid',
			checkoutId: 'checkout-456',
			licensePromise
		});

		assert.equal(pending, true);
		await licensePromise;
		await Promise.resolve();

		assert.equal(pending, false);
		scheduler.flushAllFrames();
		assert.equal(statusMessage, mod.LICENSE_RETRY_MESSAGE);
		assert.match(statusMessage, /Refresh key/);
	}

	// 3. Paid checkout resolving with null licenseKey and null checkoutId omits Refresh key guidance
	{
		const scheduler = createFakeScheduler();
		let pending = false;
		let statusMessage = '';

		const controller = mod.createLicenseStatusController({
			setPending: (value) => {
				pending = value;
			},
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		const licensePromise = Promise.resolve({ licenseKey: null });
		controller.observe({
			status: 'paid',
			checkoutId: null,
			licensePromise
		});

		await licensePromise;
		await Promise.resolve();

		assert.equal(pending, false);
		scheduler.flushAllFrames();
		assert.equal(statusMessage, mod.LICENSE_RETRY_NO_REFRESH_MESSAGE);
		assert.doesNotMatch(statusMessage, /Refresh key/);
	}

	// 4. Paid checkout where licensePromise rejects announces fallback retry message
	{
		const scheduler = createFakeScheduler();
		let pending = false;
		let statusMessage = '';

		const controller = mod.createLicenseStatusController({
			setPending: (value) => {
				pending = value;
			},
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		const licensePromise = Promise.reject(new Error('Stream failed'));
		controller.observe({
			status: 'paid',
			checkoutId: 'checkout-789',
			licensePromise
		});

		await licensePromise.catch(() => {});
		await Promise.resolve();

		assert.equal(pending, false);
		scheduler.flushAllFrames();
		assert.equal(statusMessage, mod.LICENSE_RETRY_MESSAGE);
	}

	// 5. Non-paid (preview and pending) receipts stay idle and emit no announcements
	for (const status of ['preview', 'pending'] as const) {
		const scheduler = createFakeScheduler();
		let pending = true;
		let statusMessage = 'stale';

		const controller = mod.createLicenseStatusController({
			setPending: (value) => {
				pending = value;
			},
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		const licensePromise = Promise.resolve({ licenseKey: 'SHOULD-NOT-ANNOUNCE' });
		controller.observe({
			status,
			checkoutId: status === 'pending' ? 'checkout-pending' : null,
			licensePromise
		});

		await licensePromise;
		await Promise.resolve();
		scheduler.flushAllFrames();

		assert.equal(pending, false);
		assert.equal(statusMessage, '');
		assert.equal(scheduler.frames.size, 0);
	}

	// 6. Dispose on unmount cancels pending animation frame and ignores late promise settlements
	{
		const scheduler = createFakeScheduler();
		let pending = false;
		let statusMessage = '';
		let resolveLicense!: (value: { licenseKey: string | null }) => void;

		const controller = mod.createLicenseStatusController({
			setPending: (value) => {
				pending = value;
			},
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		const licensePromise = new Promise<{ licenseKey: string | null }>((resolve) => {
			resolveLicense = resolve;
		});

		controller.observe({
			status: 'paid',
			checkoutId: 'checkout-dispose',
			licensePromise
		});
		assert.equal(pending, true);

		controller.dispose();
		resolveLicense({ licenseKey: 'LATE-KEY' });
		await licensePromise;
		await Promise.resolve();
		scheduler.flushAllFrames();

		assert.equal(pending, true, 'disposed controller must ignore late settlement');
		assert.equal(statusMessage, '');
		assert.equal(scheduler.frames.size, 0);
	}

	// 7. Dispose cancels queued animation frame before announcement runs
	{
		const scheduler = createFakeScheduler();
		let pending = false;
		let statusMessage = '';

		const controller = mod.createLicenseStatusController({
			setPending: (value) => {
				pending = value;
			},
			setStatusMessage: (msg) => {
				statusMessage = msg;
			},
			scheduleFrame: scheduler.scheduleFrame,
			cancelFrame: scheduler.cancelFrame
		});

		const licensePromise = Promise.resolve({ licenseKey: 'FAST-KEY' });
		controller.observe({
			status: 'paid',
			checkoutId: 'checkout-fast',
			licensePromise
		});

		await licensePromise;
		await Promise.resolve();
		assert.equal(pending, false);
		assert.equal(scheduler.frames.size, 1);

		controller.dispose();
		assert.deepEqual(scheduler.cancelledFrames, [1]);
		assert.equal(scheduler.frames.size, 0);
		assert.equal(statusMessage, '');
	}
});
