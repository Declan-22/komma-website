import type { Handle } from '@sveltejs/kit/hooks';
import { isSuccessRoutePath, safeDecodePathname } from '#lib/analytics/gtm.ts';
import { LLMS_DISCOVERY_LINK_HEADER } from '#lib/data/llmsTxt.ts';
import { checkRateLimit, RATE_LIMIT_POLICIES, type RateLimitPolicy } from '#lib/server/rate-limit.ts';

function isSuccessRoute(pathname: string, routeId?: string | null): boolean {
	return routeId === '/success' || isSuccessRoutePath(pathname);
}

function isApiRoute(pathname: string, routeId?: string | null): boolean {
	if (routeId === '/api' || routeId?.startsWith('/api/')) {
		return true;
	}
	const decoded = safeDecodePathname(pathname);
	return decoded === '/api' || decoded.startsWith('/api/');
}

function shouldApplyLlmsDiscoveryLinkHeader(
	pathname: string,
	routeId: string | null | undefined,
	response: Response
): boolean {
	if (response.status !== 200) {
		return false;
	}
	if (isSuccessRoute(pathname, routeId) || isApiRoute(pathname, routeId)) {
		return false;
	}
	const contentType = response.headers.get('content-type') ?? '';
	return contentType.toLowerCase().includes('text/html');
}

function applyLlmsDiscoveryLinkHeader(response: Response): Response {
	const existingLink = response.headers.get('link');
	if (existingLink?.includes('https://komma.so/llms.txt')) {
		return response;
	}

	try {
		response.headers.append('Link', LLMS_DISCOVERY_LINK_HEADER);
		return response;
	} catch {
		const headers = new Headers(response.headers);
		headers.append('Link', LLMS_DISCOVERY_LINK_HEADER);
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers
		});
	}
}

const NOINDEX_ROBOTS_HEADER = 'noindex, nofollow';

function applyNoIndexRobotsHeader(response: Response): Response {
	try {
		response.headers.set('X-Robots-Tag', NOINDEX_ROBOTS_HEADER);
		return response;
	} catch {
		const headers = new Headers(response.headers);
		headers.set('X-Robots-Tag', NOINDEX_ROBOTS_HEADER);
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers
		});
	}
}

function applySuccessSecurityHeaders(response: Response): Response {
	try {
		response.headers.set('Cache-Control', 'no-store');
		response.headers.set('Referrer-Policy', 'no-referrer');
		response.headers.set('X-Robots-Tag', NOINDEX_ROBOTS_HEADER);
		return response;
	} catch {
		const headers = new Headers(response.headers);
		headers.set('Cache-Control', 'no-store');
		headers.set('Referrer-Policy', 'no-referrer');
		headers.set('X-Robots-Tag', NOINDEX_ROBOTS_HEADER);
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
			if (isApiRoute(event.url.pathname, routeId)) {
				return applyNoIndexRobotsHeader(rateLimitedResponse);
			}
			return rateLimitedResponse;
		}
	}

	const response = await resolve(event);
	if (isSuccessRoute(event.url.pathname, routeId)) {
		return applySuccessSecurityHeaders(response);
	}
	if (isApiRoute(event.url.pathname, routeId)) {
		return applyNoIndexRobotsHeader(response);
	}
	if (shouldApplyLlmsDiscoveryLinkHeader(event.url.pathname, routeId, response)) {
		return applyLlmsDiscoveryLinkHeader(response);
	}
	return response;
};
