import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { POST } from '../src/routes/api/polar/webhook/+server.ts';

const TEST_WEBHOOK_SECRET = 'whsec_dGVzdF9wb2xhcl93ZWJob29rX3NlY3JldF8xMjM0NTY=';
const TEST_POLAR_TOKEN = 'polar_oat_test_secret_token_xyz';
const TEST_RESEND_KEY = 're_test_secret_api_key_xyz';
const TEST_LICENSE_KEY = 'KOMMA-FULL-SECRET-LICENSE-KEY-9999';
const TEST_CUSTOMER_EMAIL = 'buyer.private@example.com';

interface CapturedFetchCall {
	url: string;
	method: string;
	headers: Headers;
	signal: AbortSignal | null | undefined;
	bodyText: string;
}

function signPolarWebhook(params: {
	body: string;
	secret?: string;
	webhookId?: string;
	timestamp?: number;
}): {
	'webhook-id': string;
	'webhook-timestamp': string;
	'webhook-signature': string;
} {
	const secret = params.secret ?? TEST_WEBHOOK_SECRET;
	const webhookId = params.webhookId ?? 'msg_test_webhook_001';
	const timestamp = Math.floor(params.timestamp ?? Date.now() / 1000);
	const signedContent = `${webhookId}.${timestamp}.${params.body}`;
	const rawSecret = secret.startsWith('whsec_')
		? Buffer.from(secret.slice(6), 'base64')
		: Buffer.from(secret, 'utf8');
	const sig = createHmac('sha256', rawSecret).update(signedContent).digest('base64');

	return {
		'webhook-id': webhookId,
		'webhook-timestamp': String(timestamp),
		'webhook-signature': `v1,${sig}`
	};
}

function createBenefitGrantPayload(overrides?: {
	grantId?: string | undefined;
	email?: string | null;
	licenseKeyId?: string | undefined;
}): string {
	const hasGrantId = overrides && 'grantId' in overrides;
	const hasLicenseKeyId = overrides && 'licenseKeyId' in overrides;
	const grantId = hasGrantId ? overrides.grantId : 'grant_01JTESTGRANT987654';
	const licenseKeyId = hasLicenseKeyId ? overrides.licenseKeyId : 'lk_01JTESTKEY123456';

	return JSON.stringify({
		type: 'benefit_grant.created',
		timestamp: new Date().toISOString(),
		data: {
			...(grantId !== undefined ? { id: grantId } : {}),
			customer: {
				email: overrides && 'email' in overrides ? overrides.email : TEST_CUSTOMER_EMAIL
			},
			properties: {
				...(licenseKeyId !== undefined ? { license_key_id: licenseKeyId } : {}),
				display_key: 'KOMMA-****-9999'
			}
		}
	});
}

function createWebhookEvent(request: Request, platform?: App.Platform) {
	return {
		request,
		platform
	} as unknown as Parameters<typeof POST>[0];
}

function withMockFetch(
	t: test.TestContext,
	handler: (call: CapturedFetchCall) => Response | Promise<Response>
): CapturedFetchCall[] {
	const calls: CapturedFetchCall[] = [];
	const originalFetch = globalThis.fetch;

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const isRequest = input instanceof Request;
		const url = isRequest ? input.url : input instanceof URL ? input.toString() : String(input);
		const method = (init?.method ?? (isRequest ? input.method : 'GET')).toUpperCase();
		const headers = new Headers(init?.headers ?? (isRequest ? input.headers : undefined));
		const signal = init?.signal ?? (isRequest ? input.signal : undefined);

		let bodyText = '';
		if (typeof init?.body === 'string') {
			bodyText = init.body;
		} else if (isRequest && method !== 'GET' && method !== 'HEAD') {
			bodyText = await input.clone().text();
		}

		const call: CapturedFetchCall = {
			url,
			method,
			headers,
			signal,
			bodyText
		};
		calls.push(call);
		return handler(call);
	}) as typeof fetch;

	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	return calls;
}

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json' }
	});
}

test('POST /api/polar/webhook returns 500 when POLAR_WEBHOOK_SECRET is not configured', async (t) => {
	const prevSecret = process.env.POLAR_WEBHOOK_SECRET;
	delete process.env.POLAR_WEBHOOK_SECRET;
	t.after(() => {
		if (prevSecret !== undefined) {
			process.env.POLAR_WEBHOOK_SECRET = prevSecret;
		}
	});

	const calls = withMockFetch(t, () => {
		throw new Error('Unexpected outbound fetch');
	});

	const request = new Request('https://komma.so/api/polar/webhook', {
		method: 'POST',
		body: '{}'
	});
	const response = await POST(createWebhookEvent(request, { env: {} }));

	assert.equal(response.status, 500);
	assert.deepEqual(await response.json(), { error: 'POLAR_WEBHOOK_SECRET not configured' });
	assert.equal(calls.length, 0);
});

test('POST /api/polar/webhook returns 403 on missing or invalid webhook signature', async (t) => {
	const calls = withMockFetch(t, () => {
		throw new Error('Unexpected outbound fetch');
	});

	const body = createBenefitGrantPayload();
	const badHeaders = signPolarWebhook({ body, secret: 'whsec_d3Jvbmdfc2VjcmV0X2tleQ==' });
	const request = new Request('https://komma.so/api/polar/webhook', {
		method: 'POST',
		headers: badHeaders,
		body
	});
	const response = await POST(
		createWebhookEvent(request, { env: { POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET } })
	);

	assert.equal(response.status, 403);
	assert.deepEqual(await response.json(), { received: false });
	assert.equal(calls.length, 0);
});

test('POST /api/polar/webhook returns 400 on valid signature with malformed JSON payload', async (t) => {
	const calls = withMockFetch(t, () => {
		throw new Error('Unexpected outbound fetch');
	});

	const malformedBody = '{not-valid-json';
	const headers = signPolarWebhook({ body: malformedBody });
	const request = new Request('https://komma.so/api/polar/webhook', {
		method: 'POST',
		headers,
		body: malformedBody
	});
	const response = await POST(
		createWebhookEvent(request, { env: { POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET } })
	);

	assert.equal(response.status, 400);
	assert.deepEqual(await response.json(), { received: false });
	assert.equal(calls.length, 0);
});

test('POST /api/polar/webhook returns 202 for unknown webhook event types without outbound calls', async (t) => {
	const calls = withMockFetch(t, () => {
		throw new Error('Unexpected outbound fetch');
	});

	const body = JSON.stringify({
		type: 'unknown.custom_event',
		timestamp: new Date().toISOString(),
		data: { id: 'evt_unknown_1' }
	});
	const headers = signPolarWebhook({ body });
	const request = new Request('https://komma.so/api/polar/webhook', {
		method: 'POST',
		headers,
		body
	});
	const response = await POST(
		createWebhookEvent(request, {
			env: {
				POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET,
				POLAR_ACCESS_TOKEN: TEST_POLAR_TOKEN,
				RESEND_API_KEY: TEST_RESEND_KEY
			}
		})
	);

	assert.equal(response.status, 202);
	assert.deepEqual(await response.json(), { received: true });
	assert.equal(calls.length, 0);
});

test('POST /api/polar/webhook offloads benefit_grant.created fulfillment to platform.ctx.waitUntil and responds in < 50 ms', async (t) => {
	let polarCompleted = false;
	let resendCompleted = false;

	const calls = withMockFetch(t, async (call) => {
		if (call.url.startsWith('https://api.polar.sh/v1/license-keys/')) {
			await delay(150);
			polarCompleted = true;
			return jsonResponse({ id: 'lk_01JTESTKEY123456', key: TEST_LICENSE_KEY });
		}
		if (call.url === 'https://api.resend.com/emails') {
			await delay(150);
			resendCompleted = true;
			return jsonResponse({ id: 'email_001' });
		}
		throw new Error(`Unexpected fetch: ${call.method} ${call.url}`);
	});

	const waitUntilPromises: Promise<unknown>[] = [];
	const body = createBenefitGrantPayload();
	const headers = signPolarWebhook({ body, webhookId: 'msg_timing_001' });
	const request = new Request('https://komma.so/api/polar/webhook', {
		method: 'POST',
		headers,
		body
	});

	const startMs = performance.now();
	const response = await POST(
		createWebhookEvent(request, {
			env: {
				POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET,
				POLAR_ACCESS_TOKEN: TEST_POLAR_TOKEN,
				RESEND_API_KEY: TEST_RESEND_KEY
			},
			ctx: {
				waitUntil(promise) {
					waitUntilPromises.push(promise);
				}
			}
		})
	);
	const elapsedMs = performance.now() - startMs;

	assert.equal(response.status, 202);
	assert.deepEqual(await response.json(), { received: true });
	assert.ok(elapsedMs < 50, `Expected POST with waitUntil to resolve in < 50 ms, got ${elapsedMs.toFixed(1)} ms`);
	assert.equal(polarCompleted, false, 'Polar lookup should still be running in background');
	assert.equal(resendCompleted, false, 'Resend call should not have completed yet');
	assert.equal(waitUntilPromises.length, 1);

	await Promise.all(waitUntilPromises);

	assert.equal(polarCompleted, true);
	assert.equal(resendCompleted, true);
	assert.equal(calls.length, 2);
});

test('POST /api/polar/webhook awaits Polar and Resend inline when waitUntil is unavailable', async (t) => {
	let polarCompleted = false;
	let resendCompleted = false;

	const calls = withMockFetch(t, async (call) => {
		if (call.url.startsWith('https://api.polar.sh/v1/license-keys/')) {
			await delay(40);
			polarCompleted = true;
			return jsonResponse({ id: 'lk_01JTESTKEY123456', key: TEST_LICENSE_KEY });
		}
		if (call.url === 'https://api.resend.com/emails') {
			await delay(40);
			resendCompleted = true;
			return jsonResponse({ id: 'email_inline_001' });
		}
		throw new Error(`Unexpected fetch: ${call.method} ${call.url}`);
	});

	const body = createBenefitGrantPayload();
	const headers = signPolarWebhook({ body, webhookId: 'msg_inline_001' });
	const request = new Request('https://komma.so/api/polar/webhook', {
		method: 'POST',
		headers,
		body
	});

	const response = await POST(
		createWebhookEvent(request, {
			env: {
				POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET,
				POLAR_ACCESS_TOKEN: TEST_POLAR_TOKEN,
				RESEND_API_KEY: TEST_RESEND_KEY
			}
		})
	);

	assert.equal(response.status, 202);
	assert.deepEqual(await response.json(), { received: true });
	assert.equal(polarCompleted, true, 'Polar lookup must complete before POST resolves inline');
	assert.equal(resendCompleted, true, 'Resend delivery must complete before POST resolves inline');
	assert.equal(calls.length, 2);
});

test('POST /api/polar/webhook sends AbortSignal and deterministic Idempotency-Key on repeated deliveries', async (t) => {
	const calls = withMockFetch(t, (call) => {
		if (call.url.startsWith('https://api.polar.sh/v1/license-keys/')) {
			return jsonResponse({ id: 'lk_01JTESTKEY123456', key: TEST_LICENSE_KEY });
		}
		if (call.url === 'https://api.resend.com/emails') {
			return jsonResponse({ id: 'email_idem_001' });
		}
		throw new Error(`Unexpected fetch: ${call.method} ${call.url}`);
	});

	const bodyWithGrantId = createBenefitGrantPayload({ grantId: 'grant_dupe_abc123' });

	for (const webhookId of ['msg_delivery_1', 'msg_delivery_2']) {
		const waitUntilPromises: Promise<unknown>[] = [];
		const request = new Request('https://komma.so/api/polar/webhook', {
			method: 'POST',
			headers: signPolarWebhook({ body: bodyWithGrantId, webhookId }),
			body: bodyWithGrantId
		});
		const response = await POST(
			createWebhookEvent(request, {
				env: {
					POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET,
					POLAR_ACCESS_TOKEN: TEST_POLAR_TOKEN,
					RESEND_API_KEY: TEST_RESEND_KEY
				},
				ctx: {
					waitUntil(promise) {
						waitUntilPromises.push(promise);
					}
				}
			})
		);
		assert.equal(response.status, 202);
		await Promise.all(waitUntilPromises);
	}

	const resendCalls = calls.filter((c) => c.url === 'https://api.resend.com/emails');
	assert.equal(resendCalls.length, 2);

	for (const resendCall of resendCalls) {
		assert.ok(resendCall.signal instanceof AbortSignal, 'Resend fetch must include an AbortSignal');
		assert.equal(
			resendCall.headers.get('idempotency-key'),
			'polar-license-email:grant_dupe_abc123'
		);
	}
	assert.equal(
		resendCalls[0].headers.get('idempotency-key'),
		resendCalls[1].headers.get('idempotency-key')
	);

	// Fallback to webhook-id when grant.id is absent.
	const bodyWithoutGrantId = createBenefitGrantPayload({ grantId: undefined });
	const fallbackPromises: Promise<unknown>[] = [];
	const fallbackRequest = new Request('https://komma.so/api/polar/webhook', {
		method: 'POST',
		headers: signPolarWebhook({ body: bodyWithoutGrantId, webhookId: 'msg_fallback_789' }),
		body: bodyWithoutGrantId
	});
	const fallbackResponse = await POST(
		createWebhookEvent(fallbackRequest, {
			env: {
				POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET,
				POLAR_ACCESS_TOKEN: TEST_POLAR_TOKEN,
				RESEND_API_KEY: TEST_RESEND_KEY
			},
			ctx: {
				waitUntil(promise) {
					fallbackPromises.push(promise);
				}
			}
		})
	);
	assert.equal(fallbackResponse.status, 202);
	await Promise.all(fallbackPromises);

	const fallbackResendCall = calls
		.filter((c) => c.url === 'https://api.resend.com/emails')
		.at(-1);
	assert.ok(fallbackResendCall);
	assert.ok(fallbackResendCall.signal instanceof AbortSignal);
	assert.equal(
		fallbackResendCall.headers.get('idempotency-key'),
		'polar-license-email:msg_fallback_789'
	);
});

test('stalled or failing Resend and Polar calls inside waitUntil do not cause unhandled rejections or log PII', async (t) => {
	const unhandledRejections: unknown[] = [];
	const onUnhandledRejection = (reason: unknown) => {
		unhandledRejections.push(reason);
	};
	process.on('unhandledRejection', onUnhandledRejection);

	const loggedEntries: unknown[][] = [];
	const originalConsoleError = console.error;
	console.error = (...args: unknown[]) => {
		loggedEntries.push(args);
	};

	const requestedTimeoutValues: number[] = [];
	const originalAbortSignalTimeout = AbortSignal.timeout;
	AbortSignal.timeout = ((ms: number) => {
		requestedTimeoutValues.push(ms);
		return originalAbortSignalTimeout.call(AbortSignal, 25);
	}) as typeof AbortSignal.timeout;

	t.after(() => {
		process.off('unhandledRejection', onUnhandledRejection);
		console.error = originalConsoleError;
		AbortSignal.timeout = originalAbortSignalTimeout;
	});

	let scenario: 'resend_timeout' | 'resend_500' | 'polar_error' = 'resend_timeout';

	withMockFetch(t, (call) => {
		if (call.url.startsWith('https://api.polar.sh/v1/license-keys/')) {
			if (scenario === 'polar_error') {
				return Promise.reject(new Error('Polar upstream connection reset'));
			}
			return jsonResponse({ id: 'lk_01JTESTKEY123456', key: TEST_LICENSE_KEY });
		}
		if (call.url === 'https://api.resend.com/emails') {
			if (scenario === 'resend_timeout') {
				return new Promise<Response>((_resolve, reject) => {
					const signal = call.signal;
					if (!signal) {
						reject(new Error('Missing AbortSignal'));
						return;
					}
					if (signal.aborted) {
						reject(signal.reason);
						return;
					}
					// Simulate an open stalled socket keeping the event loop active until aborted.
					const keepAlive = setTimeout(() => {
						reject(new Error('Mock stalled request was not aborted by AbortSignal'));
					}, 5_000);
					signal.addEventListener(
						'abort',
						() => {
							clearTimeout(keepAlive);
							reject(signal.reason);
						},
						{ once: true }
					);
				});
			}
			return new Response(`Resend error for ${TEST_CUSTOMER_EMAIL}`, { status: 500 });
		}
		throw new Error(`Unexpected fetch: ${call.method} ${call.url}`);
	});

	for (const currentScenario of ['resend_timeout', 'resend_500', 'polar_error'] as const) {
		scenario = currentScenario;
		const waitUntilPromises: Promise<unknown>[] = [];
		const body = createBenefitGrantPayload({ grantId: `grant_${currentScenario}` });
		const request = new Request('https://komma.so/api/polar/webhook', {
			method: 'POST',
			headers: signPolarWebhook({ body, webhookId: `msg_${currentScenario}` }),
			body
		});

		const response = await POST(
			createWebhookEvent(request, {
				env: {
					POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET,
					POLAR_ACCESS_TOKEN: TEST_POLAR_TOKEN,
					RESEND_API_KEY: TEST_RESEND_KEY
				},
				ctx: {
					waitUntil(promise) {
						waitUntilPromises.push(promise);
					}
				}
			})
		);

		assert.equal(response.status, 202);
		assert.equal(waitUntilPromises.length, 1);
		// Must resolve without rejecting.
		await assert.doesNotReject(async () => {
			await waitUntilPromises[0];
		});
	}

	assert.equal(unhandledRejections.length, 0, 'No unhandled rejections may occur');
	assert.ok(
		requestedTimeoutValues.includes(8_000),
		`Expected Resend request to configure 8000 ms timeout, observed: ${JSON.stringify(requestedTimeoutValues)}`
	);
	assert.equal(loggedEntries.length, 3);

	const serializedLogs = JSON.stringify(loggedEntries);
	assert.ok(serializedLogs.includes('resend_email_delivery'));
	assert.ok(serializedLogs.includes('polar_license_lookup'));
	assert.ok(serializedLogs.includes('grant_resend_timeout'));
	assert.ok(serializedLogs.includes('msg_resend_timeout'));
	assert.equal(serializedLogs.includes(TEST_CUSTOMER_EMAIL), false, 'Must not log customer email');
	assert.equal(serializedLogs.includes(TEST_LICENSE_KEY), false, 'Must not log full license key');
	assert.equal(serializedLogs.includes(TEST_RESEND_KEY), false, 'Must not log Resend API key');
	assert.equal(serializedLogs.includes(TEST_POLAR_TOKEN), false, 'Must not log Polar access token');
});

test('benchmark: waitUntil reduces POST /api/polar/webhook response latency from >= 400 ms to < 25 ms under 200 ms Polar + 200 ms Resend delays', async (t) => {
	withMockFetch(t, async (call) => {
		if (call.url.startsWith('https://api.polar.sh/v1/license-keys/')) {
			await delay(200);
			return jsonResponse({ id: 'lk_01JTESTKEY123456', key: TEST_LICENSE_KEY });
		}
		if (call.url === 'https://api.resend.com/emails') {
			await delay(200);
			return jsonResponse({ id: 'email_bench_001' });
		}
		throw new Error(`Unexpected fetch: ${call.method} ${call.url}`);
	});

	const body = createBenefitGrantPayload({ grantId: 'grant_bench_001' });

	// Synchronous inline baseline (no waitUntil).
	const baselineRequest = new Request('https://komma.so/api/polar/webhook', {
		method: 'POST',
		headers: signPolarWebhook({ body, webhookId: 'msg_bench_baseline' }),
		body
	});
	const baselineStart = performance.now();
	const baselineResp = await POST(
		createWebhookEvent(baselineRequest, {
			env: {
				POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET,
				POLAR_ACCESS_TOKEN: TEST_POLAR_TOKEN,
				RESEND_API_KEY: TEST_RESEND_KEY
			}
		})
	);
	const baselineMs = performance.now() - baselineStart;
	assert.equal(baselineResp.status, 202);

	// Offloaded via waitUntil.
	const waitUntilPromises: Promise<unknown>[] = [];
	const offloadedRequest = new Request('https://komma.so/api/polar/webhook', {
		method: 'POST',
		headers: signPolarWebhook({ body, webhookId: 'msg_bench_waituntil' }),
		body
	});
	const offloadedStart = performance.now();
	const offloadedResp = await POST(
		createWebhookEvent(offloadedRequest, {
			env: {
				POLAR_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET,
				POLAR_ACCESS_TOKEN: TEST_POLAR_TOKEN,
				RESEND_API_KEY: TEST_RESEND_KEY
			},
			ctx: {
				waitUntil(promise) {
					waitUntilPromises.push(promise);
				}
			}
		})
	);
	const offloadedMs = performance.now() - offloadedStart;
	assert.equal(offloadedResp.status, 202);

	await Promise.all(waitUntilPromises);

	t.diagnostic(
		`Polar webhook latency benchmark (200ms Polar + 200ms Resend): inline=${baselineMs.toFixed(1)}ms, waitUntil=${offloadedMs.toFixed(1)}ms`
	);

	assert.ok(
		baselineMs >= 400,
		`Expected synchronous inline baseline latency >= 400 ms, got ${baselineMs.toFixed(1)} ms`
	);
	assert.ok(
		offloadedMs < 25,
		`Expected waitUntil response latency < 25 ms, got ${offloadedMs.toFixed(1)} ms`
	);
});
