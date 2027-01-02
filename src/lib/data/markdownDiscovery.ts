import { safeDecodePathname } from '../analytics/gtm.ts';
import { LLMS_DISCOVERY_LINK_HEADER, LLMS_MARKDOWN_HEADERS, SITE_ORIGIN } from './llmsTxt.ts';

export const CONTENT_MARKDOWN_ROUTE_IDS = new Set([
	'/blog/[slug]',
	'/vs/[slug]',
	'/use-cases/[slug]'
]);

export interface NegotiatedContentMatch {
	kind: 'blog' | 'vs' | 'use-cases';
	slug: string;
	canonicalPath: string;
}

function normalizePathname(pathname: string): string {
	const decoded = safeDecodePathname(pathname);
	if (decoded.length > 1 && decoded.endsWith('/')) {
		return decoded.slice(0, -1);
	}
	return decoded;
}

export function getPageMarkdownAlternateUrl(
	pathname: string,
	routeId?: string | null
): string | null {
	if (routeId === '/success' || routeId === '/api' || routeId?.startsWith('/api/')) {
		return null;
	}

	const normalized = normalizePathname(pathname);
	const match = normalized.match(/^\/(blog|vs|use-cases)\/([^/]+)$/);
	if (!match) {
		return null;
	}

	const [, section, slug] = match;
	if (!slug || slug.endsWith('.md')) {
		return null;
	}

	return `${SITE_ORIGIN}/${section}/${slug}.md`;
}

export function buildDiscoveryLinkHeader(pathname: string, routeId?: string | null): string {
	const pageMarkdownUrl = getPageMarkdownAlternateUrl(pathname, routeId);
	if (!pageMarkdownUrl) {
		return LLMS_DISCOVERY_LINK_HEADER;
	}
	return `<${pageMarkdownUrl}>; rel="alternate"; type="text/markdown", ${LLMS_DISCOVERY_LINK_HEADER}`;
}

export function buildCanonicalLinkHeader(canonicalPath: string): string {
	const normalized = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
	return `<${SITE_ORIGIN}${normalized}>; rel="canonical"`;
}

export function buildPageMarkdownHeaders(
	canonicalPath: string,
	extraHeaders?: Record<string, string>
): Record<string, string> {
	return {
		...LLMS_MARKDOWN_HEADERS,
		Link: buildCanonicalLinkHeader(canonicalPath),
		...extraHeaders
	};
}

export function parseNegotiatedContentPath(pathname: string): NegotiatedContentMatch | null {
	const normalized = normalizePathname(pathname);
	const match = normalized.match(/^\/(blog|vs|use-cases)\/([^/]+)$/);
	if (!match) {
		return null;
	}

	const [, kind, slug] = match;
	if (!slug || slug.endsWith('.md')) {
		return null;
	}

	return {
		kind: kind as 'blog' | 'vs' | 'use-cases',
		slug,
		canonicalPath: `/${kind}/${slug}`
	};
}

function parseQualityParam(params: string[]): number | null {
	for (const rawParam of params) {
		const trimmed = rawParam.trim();
		const eqIdx = trimmed.indexOf('=');
		if (eqIdx === -1) continue;
		const key = trimmed.slice(0, eqIdx).trim().toLowerCase();
		if (key !== 'q') continue;
		const rawVal = trimmed.slice(eqIdx + 1).trim();
		if (!/^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(rawVal)) {
			return null;
		}
		const parsed = Number.parseFloat(rawVal);
		if (Number.isNaN(parsed) || parsed < 0 || parsed > 1) {
			return null;
		}
		return parsed;
	}
	return 1;
}

export function prefersMarkdownAcceptHeader(acceptHeader: string | null | undefined): boolean {
	if (!acceptHeader || acceptHeader.trim().length === 0) {
		return false;
	}

	let markdownQ = -1;
	let explicitHtmlQ = -1;
	let textWildcardQ = -1;
	let anyWildcardQ = -1;

	for (const part of acceptHeader.split(',')) {
		const trimmedPart = part.trim();
		if (!trimmedPart) continue;

		const [rawType, ...params] = trimmedPart.split(';');
		const mediaType = rawType.trim().toLowerCase();
		if (!mediaType) continue;

		const q = parseQualityParam(params);
		if (q === null) continue;

		if (mediaType === 'text/markdown') {
			markdownQ = Math.max(markdownQ, q);
		} else if (mediaType === 'text/html') {
			explicitHtmlQ = Math.max(explicitHtmlQ, q);
		} else if (mediaType === 'text/*') {
			textWildcardQ = Math.max(textWildcardQ, q);
		} else if (mediaType === '*/*') {
			anyWildcardQ = Math.max(anyWildcardQ, q);
		}
	}

	if (markdownQ <= 0) {
		return false;
	}

	const effectiveHtmlQ =
		explicitHtmlQ >= 0
			? explicitHtmlQ
			: textWildcardQ >= 0
				? textWildcardQ
				: anyWildcardQ >= 0
					? anyWildcardQ
					: 0;

	return markdownQ > effectiveHtmlQ;
}
