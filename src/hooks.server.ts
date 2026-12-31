import type { Handle } from '@sveltejs/kit/hooks';
import { isSuccessRoutePath, safeDecodePathname } from '#lib/analytics/gtm.ts';
import { checkRateLimit, RATE_LIMIT_POLICIES, type RateLimitPolicy } from '#lib/server/rate-limit.ts';

function isSuccessRoute(pathname: string, routeId?: string | null): boolean {
	return routeId === '/success' || isSuccessRoutePath(pathname);
}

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

function selectRateLimitPolicy(
	method: string,
	pathname: string,
	routeId?: string | null
): RateLimitPolicy | null {
	if (routeId) {
		if (method === 'POST' && routeId === '/api/trial') {
			return RATE_LIMIT_POLICIES.trial;
		}
		if ((method === 'GET' || method === 'HEAD') && routeId === '/api/download/[target]') {
			return RATE_LIMIT_POLICIES.download;
		}
		if ((method === 'GET' || method === 'HEAD') && routeId === '/api/checkout') {
			return RATE_LIMIT_POLICIES.checkout;
		}
		if ((method === 'GET' || method === 'HEAD') && routeId === '/success') {
			return RATE_LIMIT_POLICIES.success;
		}
	}

	const decodedPathname = safeDecodePathname(pathname);
	if (method === 'POST' && (decodedPathname === '/api/trial' || decodedPathname === '/api/trial/')) {
		return RATE_LIMIT_POLICIES.trial;
	}
	if ((method === 'GET' || method === 'HEAD') && decodedPathname.startsWith('/api/download/')) {
		return RATE_LIMIT_POLICIES.download;
	}
	if (
		(method === 'GET' || method === 'HEAD') &&
		(decodedPathname === '/api/checkout' || decodedPathname === '/api/checkout/')
	) {
		return RATE_LIMIT_POLICIES.checkout;
	}
	if ((method === 'GET' || method === 'HEAD') && isSuccessRoutePath(decodedPathname)) {
		return RATE_LIMIT_POLICIES.success;
	}
	return null;
}

export const handle: Handle = async ({ event, resolve }) => {
	const routeId = event.route?.id;
	const policy = selectRateLimitPolicy(event.request.method, event.url.pathname, routeId);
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
			if (isSuccessRoute(event.url.pathname, routeId)) {
				return applySuccessSecurityHeaders(rateLimitedResponse);
			}
			return rateLimitedResponse;
		}
	}

	const response = await resolve(event);
	if (isSuccessRoute(event.url.pathname, routeId)) {
		return applySuccessSecurityHeaders(response);
	}
	return response;
};
