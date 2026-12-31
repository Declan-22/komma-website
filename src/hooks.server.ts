import type { Handle } from '@sveltejs/kit/hooks';
import { isSuccessRoutePath } from '#lib/analytics/gtm.ts';
import { checkRateLimit, RATE_LIMIT_POLICIES, type RateLimitPolicy } from '#lib/server/rate-limit.ts';

function applySuccessSecurityHeaders(response: Response): Response {
	try {
		response.headers.set('Cache-Control', 'no-store');
		response.headers.set('Referrer-Policy', 'no-referrer');
		return response;
	} catch {
		const headers = new Headers(response.headers);
		headers.set('Cache-Control', 'no-store');
		headers.set('Referrer-Policy', 'no-referrer');
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers
		});
	}
}

function selectRateLimitPolicy(method: string, pathname: string): RateLimitPolicy | null {
	if (method === 'POST' && (pathname === '/api/trial' || pathname === '/api/trial/')) {
		return RATE_LIMIT_POLICIES.trial;
	}
	if ((method === 'GET' || method === 'HEAD') && pathname.startsWith('/api/download/')) {
		return RATE_LIMIT_POLICIES.download;
	}
	if (
		(method === 'GET' || method === 'HEAD') &&
		(pathname === '/api/checkout' || pathname === '/api/checkout/')
	) {
		return RATE_LIMIT_POLICIES.checkout;
	}
	if ((method === 'GET' || method === 'HEAD') && isSuccessRoutePath(pathname)) {
		return RATE_LIMIT_POLICIES.success;
	}
	return null;
}

export const handle: Handle = async ({ event, resolve }) => {
	const policy = selectRateLimitPolicy(event.request.method, event.url.pathname);
	if (policy) {
		let fallbackAddress: string | undefined;
		try {
			fallbackAddress = event.getClientAddress();
		} catch {
			fallbackAddress = undefined;
		}

		const result = await checkRateLimit(event.request, event.platform, policy, fallbackAddress);
		if (!result.allowed) {
			const rateLimitedResponse = Response.json(
				{ error: 'Too many requests. Please try again later.' },
				{
					status: 429,
					headers: {
						'Retry-After': String(result.retryAfterSecs),
						'Cache-Control': 'no-store'
					}
				}
			);
			if (isSuccessRoutePath(event.url.pathname)) {
				return applySuccessSecurityHeaders(rateLimitedResponse);
			}
			return rateLimitedResponse;
		}
	}

	const response = await resolve(event);
	if (isSuccessRoutePath(event.url.pathname)) {
		return applySuccessSecurityHeaders(response);
	}
	return response;
};
