import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { COMPARISONS } from '../src/lib/server/comparisons.ts';
import {
	STATIC_SITEMAP_ROUTES,
	buildSitemapEntries,
	buildSitemapXml,
	isDisallowedSitemapPath
} from '../src/lib/server/sitemap.ts';
import { USE_CASES } from '../src/lib/server/useCases.ts';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function extractUrlBlocks(xml: string): Array<{ loc: string; lastmod: string | null }> {
	const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
	return blocks.map((match) => {
		const content = match[1];
		const locMatch = content.match(/<loc>([^<]+)<\/loc>/);
		const lastmodMatch = content.match(/<lastmod>([^<]+)<\/lastmod>/);
		assert.ok(locMatch, `Expected <loc> in <url> block:\n${content}`);
		return {
			loc: locMatch[1],
			lastmod: lastmodMatch ? lastmodMatch[1] : null
		};
	});
}

test('static/sitemap.xml is removed in favor of dynamic server route', () => {
	const staticSitemap = new URL('../static/sitemap.xml', import.meta.url);
	assert.equal(existsSync(staticSitemap), false);
});

test('buildSitemapXml emits canonical https://komma.so URLs and ISO 8601 <lastmod> for every <url>', () => {
	const xml = buildSitemapXml({
		posts: [
			{ slug: 'local-ai-architecture', updatedAt: '2026-12-28T10:00:00Z', draft: false }
		],
		comparisons: COMPARISONS,
		useCases: USE_CASES
	});

	assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
	assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);

	const urls = extractUrlBlocks(xml);
	assert.ok(urls.length >= STATIC_SITEMAP_ROUTES.length + COMPARISONS.length + USE_CASES.length + 4);

	const seen = new Set<string>();
	for (const { loc, lastmod } of urls) {
		assert.equal(loc.startsWith('https://komma.so/'), true, `Unexpected origin: ${loc}`);
		if (loc !== 'https://komma.so/') {
			assert.equal(loc.endsWith('/'), false, `Non-root URL must not end with slash: ${loc}`);
		}
		assert.equal(seen.has(loc), false, `Duplicate <loc> found: ${loc}`);
		seen.add(loc);

		assert.ok(lastmod, `Missing <lastmod> for ${loc}`);
		assert.match(lastmod, ISO_DATE_RE, `Invalid ISO 8601 <lastmod> "${lastmod}" for ${loc}`);
		assert.equal(Number.isNaN(new Date(`${lastmod}T00:00:00.000Z`).getTime()), false);
	}

	assert.equal(seen.has('https://komma.so/'), true);
	assert.equal(seen.has('https://komma.so/support'), true);
	assert.equal(seen.has('https://komma.so/blog/local-ai-architecture'), true);
	assert.equal(seen.has('https://komma.so/vs/otter-ai'), true);
	assert.equal(seen.has('https://komma.so/use-cases/lawyers'), true);
});

test('disallowed routes (/api/* and /success) are excluded from the sitemap', () => {
	assert.equal(isDisallowedSitemapPath('/api'), true);
	assert.equal(isDisallowedSitemapPath('/api/checkout'), true);
	assert.equal(isDisallowedSitemapPath('/API/trial'), true);
	assert.equal(isDisallowedSitemapPath('/success'), true);
	assert.equal(isDisallowedSitemapPath('/success/receipt'), true);
	assert.equal(isDisallowedSitemapPath('/support'), false);

	const entries = buildSitemapEntries({
		posts: [],
		comparisons: [],
		useCases: [],
		extraEntries: [
			{ path: '/api/checkout', changefreq: 'monthly', priority: '0.1', lastmod: '2026-12-31' },
			{ path: '/success', changefreq: 'monthly', priority: '0.1', lastmod: '2026-12-31' },
			{ path: '/success/', changefreq: 'monthly', priority: '0.1', lastmod: '2026-12-31' }
		]
	});

	const paths = entries.map((entry) => entry.path);
	assert.equal(paths.includes('/api/checkout'), false);
	assert.equal(paths.includes('/success'), false);
});

test('adding dynamic blog, comparison, and use-case entries automatically includes them and skips drafts', () => {
	const xml = buildSitemapXml({
		posts: [
			{ slug: 'new-published-guide', updatedAt: '2026-12-31', draft: false },
			{ slug: 'unpublished-draft', updatedAt: '2026-12-31', draft: true }
		],
		comparisons: [...COMPARISONS, { slug: 'new-competitor', verifiedAt: '2026-12-31' }],
		useCases: [...USE_CASES, { slug: 'podcasters', updatedAt: '2026-12-31' }]
	});

	const urls = extractUrlBlocks(xml);
	const byLoc = new Map(urls.map((u) => [u.loc, u.lastmod]));

	assert.equal(byLoc.get('https://komma.so/blog/new-published-guide'), '2026-12-31');
	assert.equal(byLoc.has('https://komma.so/blog/unpublished-draft'), false);
	assert.equal(byLoc.get('https://komma.so/vs/new-competitor'), '2026-12-31');
	assert.equal(byLoc.get('https://komma.so/use-cases/podcasters'), '2026-12-31');
});

test('root _headers configures XML content type and cache headers for /sitemap.xml', () => {
	const headersFile = new URL('../_headers', import.meta.url);
	const content = readFileSync(headersFile, 'utf8');
	assert.match(content, /^\/sitemap\.xml$/m);
	assert.match(content, /Content-Type:\s*application\/xml;\s*charset=utf-8/);
	assert.match(content, /Cache-Control:\s*public,\s*max-age=3600/);
});
