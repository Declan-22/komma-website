import assert from 'node:assert/strict';
import test from 'node:test';
import { handle } from '../src/hooks.server.ts';
import { isSuccessRoutePath, shouldLoadGtm } from '../src/lib/analytics/gtm.ts';

async function runThroughHook(
	urlString: string,
	resolver: () => Promise<Response> | Response
): Promise<Response> {
	const request = new Request(urlString, { method: 'GET' });
	const url = new URL(urlString);
	const event = {
		request,
		url,
		platform: undefined,
		getClientAddress: () => '127.0.0.1'
	} as unknown as Parameters<typeof handle>[0]['event'];

	return handle({
		event,
		resolve: async () => resolver()
	});
}

test('hooks.server.ts applies Cache-Control: no-store and Referrer-Policy: no-referrer to /success and /success/*', async () => {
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
	}
});

test('hooks.server.ts applies security headers to immutable /success responses (e.g. redirects)', async () => {
	const response = await runThroughHook('https://komma.so/success/', () =>
		Response.redirect('https://komma.so/success', 308)
	);

	assert.equal(response.status, 308);
	assert.equal(response.headers.get('location'), 'https://komma.so/success');
	assert.equal(response.headers.get('cache-control'), 'no-store');
	assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
});

test('hooks.server.ts does not alter Cache-Control or Referrer-Policy on non-success routes', async () => {
	const otherUrls = [
		'https://komma.so/',
		'https://komma.so/pricing',
		'https://komma.so/download',
		'https://komma.so/blog/hello',
		'https://komma.so/successful'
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
