import assert from 'node:assert/strict';
import test from 'node:test';
import { GET as statsGet } from '../src/routes/api/stats/downloads/+server.ts';

function invokeStatsGet(request: Request, platform?: App.Platform) {
	return statsGet({
		request,
		platform
	} as unknown as Parameters<typeof statsGet>[0]);
}

test('GET /api/stats/downloads returns 503 when STATS_SECRET is unset even if POLAR_WEBHOOK_SECRET is set', async (t) => {
	const prevStatsSecret = process.env.STATS_SECRET;
	const prevWebhookSecret = process.env.POLAR_WEBHOOK_SECRET;
	delete process.env.STATS_SECRET;
	delete process.env.POLAR_WEBHOOK_SECRET;
	t.after(() => {
		if (prevStatsSecret !== undefined) process.env.STATS_SECRET = prevStatsSecret;
		else delete process.env.STATS_SECRET;
		if (prevWebhookSecret !== undefined) process.env.POLAR_WEBHOOK_SECRET = prevWebhookSecret;
		else delete process.env.POLAR_WEBHOOK_SECRET;
	});

	const platform: App.Platform = {
		env: {
			POLAR_WEBHOOK_SECRET: 'inert-webhook-secret-marker'
		}
	};

	const queryReq = new Request(
		'https://komma.so/api/stats/downloads?key=inert-webhook-secret-marker',
		{ method: 'GET' }
	);
	const queryRes = await invokeStatsGet(queryReq, platform);
	assert.equal(queryRes.status, 503);
	assert.equal(queryRes.headers.get('cache-control'), 'no-store');
	assert.deepEqual(await queryRes.json(), { error: 'Stats secret is not configured' });

	const bearerReq = new Request('https://komma.so/api/stats/downloads', {
		method: 'GET',
		headers: {
			authorization: 'Bearer inert-webhook-secret-marker'
		}
	});
	const bearerRes = await invokeStatsGet(bearerReq, platform);
	assert.equal(bearerRes.status, 503);
	assert.equal(bearerRes.headers.get('cache-control'), 'no-store');
	assert.deepEqual(await bearerRes.json(), { error: 'Stats secret is not configured' });
});

test('GET /api/stats/downloads rejects ?key= query parameter authentication with 401', async () => {
	const platform: App.Platform = {
		env: {
			STATS_SECRET: 'dedicated-stats-secret'
		}
	};

	const request = new Request(
		'https://komma.so/api/stats/downloads?key=dedicated-stats-secret',
		{ method: 'GET' }
	);
	const response = await invokeStatsGet(request, platform);

	assert.equal(response.status, 401);
	assert.equal(response.headers.get('cache-control'), 'no-store');
	assert.deepEqual(await response.json(), { error: 'Unauthorized' });
});

test('GET /api/stats/downloads rejects missing, non-Bearer, empty Bearer, and mismatched secrets with 401', async () => {
	const platform: App.Platform = {
		env: {
			STATS_SECRET: 'dedicated-stats-secret'
		}
	};

	const invalidHeaders: Array<Record<string, string>> = [
		{},
		{ authorization: '' },
		{ authorization: 'Basic dedicated-stats-secret' },
		{ authorization: 'Bearer' },
		{ authorization: 'Bearer ' },
		{ authorization: 'Bearer    ' },
		{ authorization: 'Bearer short' },
		{ authorization: 'Bearer dedicated-stats-secret-with-extra-length' },
		// Same JS string length (22) as 'dedicated-stats-secret', but 44 UTF-8 bytes.
		{ authorization: `Bearer ${'é'.repeat(22)}` }
	];

	for (const headers of invalidHeaders) {
		const request = new Request('https://komma.so/api/stats/downloads', {
			method: 'GET',
			headers
		});
		const response = await invokeStatsGet(request, platform);
		assert.equal(
			response.status,
			401,
			`Expected 401 for headers ${JSON.stringify(headers)}, got ${response.status}`
		);
		assert.equal(response.headers.get('cache-control'), 'no-store');
		assert.deepEqual(await response.json(), { error: 'Unauthorized' });
	}
});

test('GET /api/stats/downloads authenticates with Authorization: Bearer <STATS_SECRET>', async (t) => {
	const originalFetch = globalThis.fetch;
	globalThis.fetch = (async () =>
		new Response(JSON.stringify({ data: [] }), {
			status: 200,
			headers: { 'content-type': 'application/json' }
		})) as typeof fetch;
	t.after(() => {
		globalThis.fetch = originalFetch;
	});

	const secret = 'stats-secret-café-2026';
	const request = new Request('https://komma.so/api/stats/downloads', {
		method: 'GET',
		headers: {
			authorization: `Bearer ${secret}`
		}
	});
	const response = await invokeStatsGet(request, {
		env: {
			STATS_SECRET: secret,
			CF_ACCOUNT_ID: 'acct_123',
			CF_ANALYTICS_API_TOKEN: 'cf-token-xyz'
		}
	});

	assert.equal(response.status, 200);
	assert.equal(response.headers.get('cache-control'), 'no-store');
	const body = (await response.json()) as { total: number };
	assert.equal(body.total, 0);
});
