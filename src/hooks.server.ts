import type { Handle } from '@sveltejs/kit/hooks';
import { isSuccessRoutePath, safeDecodePathname } from '#lib/analytics/gtm.ts';
import {
	buildDiscoveryLinkHeader,
	buildPageMarkdownHeaders,
	parseNegotiatedContentPath,
	prefersMarkdownAcceptHeader
} from '#lib/data/markdownDiscovery.ts';
import {
	renderBlogPostMarkdown,
	renderComparisonMarkdown,
	renderUseCaseMarkdown
} from '#lib/data/markdownRenderers.ts';
import { getPublishedPostBySlug } from '#lib/server/blog.ts';
import { getComparisonBySlug } from '#lib/server/comparisons.ts';
import { checkRateLimit, RATE_LIMIT_POLICIES, type RateLimitPolicy } from '#lib/server/rate-limit.ts';
import { getUseCaseBySlug } from '#lib/server/useCases.ts';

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

function applyLlmsDiscoveryLinkHeader(
	response: Response,
	pathname: string,
	routeId?: string | null
): Response {
	const linkHeader = buildDiscoveryLinkHeader(pathname, routeId);
	const existingLink = response.headers.get('link');
	if (existingLink === linkHeader) {
		return response;
	}
	const shouldReplaceGeneric = Boolean(existingLink?.includes('https://komma.so/llms.txt'));

	try {
		if (shouldReplaceGeneric) {
			response.headers.set('Link', linkHeader);
		} else {
			response.headers.append('Link', linkHeader);
		}
		return response;
	} catch {
		const headers = new Headers(response.headers);
		if (shouldReplaceGeneric) {
			headers.set('Link', linkHeader);
		} else {
			headers.append('Link', linkHeader);
		}
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers
		});
	}
}

function applyVaryAcceptHeader(response: Response): Response {
	const existingVary = response.headers.get('vary');
	const tokens = existingVary
		? existingVary
				.split(',')
				.map((token) => token.trim().toLowerCase())
				.filter(Boolean)
		: [];
	if (tokens.includes('accept') || tokens.includes('*')) {
		return response;
	}

	const nextVary = existingVary ? `${existingVary}, Accept` : 'Accept';

	try {
		response.headers.set('Vary', nextVary);
		return response;
	} catch {
		const headers = new Headers(response.headers);
		headers.set('Vary', nextVary);
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers
		});
	}
}

interface NegotiatedContent {
	canonicalPath: string;
	renderMarkdown: () => string;
}

function lookupNegotiatedContent(pathname: string): NegotiatedContent | null {
	const match = parseNegotiatedContentPath(pathname);
	if (!match) {
		return null;
	}

	if (match.kind === 'blog') {
		const post = getPublishedPostBySlug(match.slug);
		if (!post) {
			return null;
		}
		return {
			canonicalPath: match.canonicalPath,
			renderMarkdown: () => renderBlogPostMarkdown(post)
		};
	}

	if (match.kind === 'vs') {
		const comparison = getComparisonBySlug(match.slug);
		if (!comparison) {
			return null;
		}
		return {
			canonicalPath: match.canonicalPath,
			renderMarkdown: () => renderComparisonMarkdown(comparison)
		};
	}

	const useCase = getUseCaseBySlug(match.slug);
	if (!useCase) {
		return null;
	}
	return {
		canonicalPath: match.canonicalPath,
		renderMarkdown: () => renderUseCaseMarkdown(useCase)
	};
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
		if ((method === 'GET' || method === 'HEAD') && routeId === '/api/stats/downloads') {
			return RATE_LIMIT_POLICIES.stats;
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
	if (
		(method === 'GET' || method === 'HEAD') &&
		(decodedPathname === '/api/stats/downloads' || decodedPathname === '/api/stats/downloads/')
	) {
		return RATE_LIMIT_POLICIES.stats;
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

	const method = event.request.method.toUpperCase();
	const isGetOrHead = method === 'GET' || method === 'HEAD';
	const negotiatedContent = isGetOrHead ? lookupNegotiatedContent(event.url.pathname) : null;

	if (negotiatedContent && prefersMarkdownAcceptHeader(event.request.headers.get('accept'))) {
		const markdown = `${negotiatedContent.renderMarkdown()}\n`;
		return new Response(method === 'HEAD' ? null : markdown, {
			status: 200,
			headers: buildPageMarkdownHeaders(negotiatedContent.canonicalPath, {
				Vary: 'Accept'
			})
		});
	}

	let response = await resolve(event);
	if (isSuccessRoute(event.url.pathname, routeId)) {
		return applySuccessSecurityHeaders(response);
	}
	if (isApiRoute(event.url.pathname, routeId)) {
		return applyNoIndexRobotsHeader(response);
	}
	if (shouldApplyLlmsDiscoveryLinkHeader(event.url.pathname, routeId, response)) {
		response = applyLlmsDiscoveryLinkHeader(response, event.url.pathname, routeId);
		if (negotiatedContent) {
			response = applyVaryAcceptHeader(response);
		}
		return response;
	}
	return response;
};
