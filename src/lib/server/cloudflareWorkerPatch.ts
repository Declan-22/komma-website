import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Adapter } from '@sveltejs/kit';
import { LLMS_DISCOVERY_LINK_HEADER, SITE_ORIGIN } from '../data/llmsTxt.ts';

export const CLOUDFLARE_WORKER_ENTRY_REL_PATH =
	'.cloudflare/output/v1/workers/default/bundle/index.js';

const WORKER_PATCH_MARKER = '// @komma-worker-first-negotiation';

const NEGOTIATION_HELPERS = `${WORKER_PATCH_MARKER}
const NEGOTIATED_SITE_ORIGIN = ${JSON.stringify(SITE_ORIGIN)};
const NEGOTIATED_LLMS_DISCOVERY_LINK_HEADER = ${JSON.stringify(LLMS_DISCOVERY_LINK_HEADER)};

function parseNegotiatedDetailPath(pathname) {
	let normalized = pathname;
	if (base_path && normalized.startsWith(base_path)) {
		normalized = normalized.slice(base_path.length) || '/';
	}
	if (normalized.length > 1 && normalized.endsWith('/')) {
		normalized = normalized.slice(0, -1);
	}
	const match = normalized.match(/^\\/(blog|vs|use-cases)\\/([^/]+)$/);
	if (!match) {
		return null;
	}
	const [, kind, slug] = match;
	if (!slug || slug.endsWith('.md')) {
		return null;
	}
	return { kind, slug, canonicalPath: \`/\${kind}/\${slug}\` };
}

function parseAcceptQualityParam(params) {
	for (const rawParam of params) {
		const trimmed = rawParam.trim();
		const eqIdx = trimmed.indexOf('=');
		if (eqIdx === -1) continue;
		const key = trimmed.slice(0, eqIdx).trim().toLowerCase();
		if (key !== 'q') continue;
		const rawVal = trimmed.slice(eqIdx + 1).trim();
		if (!/^(?:0(?:\\.\\d{0,3})?|1(?:\\.0{0,3})?)$/.test(rawVal)) {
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

function prefersMarkdownAcceptHeader(acceptHeader) {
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

		const q = parseAcceptQualityParam(params);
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

function applyNegotiatedHtmlHeaders(res, match) {
	const headers = new Headers(res.headers);
	const existingVary = headers.get('vary');
	const varyTokens = existingVary
		? existingVary
				.split(',')
				.map((token) => token.trim().toLowerCase())
				.filter(Boolean)
		: [];
	if (!varyTokens.includes('accept') && !varyTokens.includes('*')) {
		headers.set('Vary', existingVary ? \`\${existingVary}, Accept\` : 'Accept');
	}

	const discoveryLink = \`<\${NEGOTIATED_SITE_ORIGIN}/\${match.kind}/\${match.slug}.md>; rel="alternate"; type="text/markdown", \${NEGOTIATED_LLMS_DISCOVERY_LINK_HEADER}\`;
	headers.set('Link', discoveryLink);

	return new Response(res.body, {
		status: res.status,
		statusText: res.statusText,
		headers
	});
}
`;

const EXPORT_DEFAULT_ANCHOR = 'export default {';

const STATIC_ASSET_BLOCK_REGEX =
	/if \(\s*is_static_asset \|\|\s*prerendered\.has\(pathname\) \|\|\s*pathname === version_file \|\|\s*pathname\.startsWith\(immutable\)\s*\) \{\s*let res = await (env\.[A-Za-z0-9_$]+\.fetch\(req\));[\s\S]*?return res;\s*\}/;

const TRAILING_SLASH_REDIRECT_REGEX =
	/\/\/ trailing slash redirect for prerendered pages\s*if \(location && prerendered\.has\(location\)\) \{\s*if \(search\) location \+= search;\s*return new Response\('', \{\s*status: 308,\s*headers: \{\s*location\s*\}\s*\}\);\s*\}/;

export function patchCloudflareWorkerScript(workerSource: string): string {
	if (workerSource.includes(WORKER_PATCH_MARKER)) {
		return workerSource;
	}

	if (!workerSource.includes(EXPORT_DEFAULT_ANCHOR)) {
		throw new Error(
			'Could not locate `export default {` in generated Cloudflare Worker script.'
		);
	}

	const assetBlockMatch = workerSource.match(STATIC_ASSET_BLOCK_REGEX);
	if (!assetBlockMatch) {
		throw new Error(
			'Could not locate static/prerendered asset short-circuit block in generated Cloudflare Worker script.'
		);
	}

	const assetsFetchExpr = assetBlockMatch[1];

	let patched = workerSource.replace(
		EXPORT_DEFAULT_ANCHOR,
		`${NEGOTIATION_HELPERS}\n${EXPORT_DEFAULT_ANCHOR}`
	);

	const negotiatedAssetBlock = `const negotiated_match = parseNegotiatedDetailPath(pathname);
		const req_method = req.method.toUpperCase();
		const is_get_or_head = req_method === 'GET' || req_method === 'HEAD';

		if (
			negotiated_match &&
			is_get_or_head &&
			prefersMarkdownAcceptHeader(req.headers.get('accept'))
		) {
			return await server.respond(req, {
				getClientAddress() {
					return /** @type {string} */ (req.headers.get('cf-connecting-ip'));
				}
			});
		}

		if (
			is_static_asset ||
			prerendered.has(pathname) ||
			pathname === version_file ||
			pathname.startsWith(immutable)
		) {
			let res = await ${assetsFetchExpr};
			// \`_headers\` applies cache regardless of status, so we need to ensure an
			// error response does not get cached
			if (res.status >= 400) {
				res = new Response(res.body, res); // headers from ASSETS are immutable. see https://developers.cloudflare.com/workers/examples/alter-headers/
				res.headers.set('cache-control', 'no-store');
				return res;
			}
			if (
				negotiated_match &&
				res.status === 200 &&
				(res.headers.get('content-type') ?? '').toLowerCase().includes('text/html')
			) {
				return applyNegotiatedHtmlHeaders(res, negotiated_match);
			}
			return res;
		}`;

	patched = patched.replace(STATIC_ASSET_BLOCK_REGEX, negotiatedAssetBlock);

	if (TRAILING_SLASH_REDIRECT_REGEX.test(patched)) {
		patched = patched.replace(
			TRAILING_SLASH_REDIRECT_REGEX,
			`// trailing slash redirect for prerendered pages
		if (location && prerendered.has(location)) {
			if (search) location += search;
			return new Response('', {
				status: 308,
				headers: negotiated_match ? { location, Vary: 'Accept' } : { location }
			});
		}`
		);
	}

	return patched;
}

export function wrapCloudflareAdapter<T extends Adapter>(
	baseAdapter: T,
	options?: { rootDir?: string }
): T {
	return {
		...baseAdapter,
		async adapt(builder) {
			await baseAdapter.adapt(builder);
			const rootDir = options?.rootDir ?? process.cwd();
			const workerEntryPath = path.resolve(rootDir, CLOUDFLARE_WORKER_ENTRY_REL_PATH);
			if (!existsSync(workerEntryPath)) {
				throw new Error(
					`Expected generated Cloudflare Worker entrypoint at ${workerEntryPath} after @sveltejs/adapter-cloudflare adapt().`
				);
			}
			const source = readFileSync(workerEntryPath, 'utf8');
			const patched = patchCloudflareWorkerScript(source);
			writeFileSync(workerEntryPath, patched, 'utf8');
		}
	};
}
