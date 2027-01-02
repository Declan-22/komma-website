import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
	buildIndexNowPayload,
	collectSitemapUrls,
	findStaticIndexNowKeyFiles,
	validateIndexNowKey
} from '../scripts/submit-indexnow.mjs';
import { MODELS_ARTICLE_MODIFIED_AT } from '../src/lib/data/seo.ts';
import { shouldEmitIndexableHeadMetadata } from '../src/lib/seo/structuredData.ts';
import { COMPARISONS } from '../src/lib/server/comparisons.ts';
import { buildSitemapXml } from '../src/lib/server/sitemap.ts';
import { USE_CASES } from '../src/lib/server/useCases.ts';

interface RobotsRule {
	type: 'allow' | 'disallow';
	pattern: string;
}

interface RobotsGroup {
	userAgents: string[];
	rules: RobotsRule[];
}

interface ParsedRobots {
	groups: RobotsGroup[];
	sitemaps: string[];
}

const AI_CRAWLERS = [
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'PerplexityBot',
	'Google-Extended'
] as const;

function parseRobotsTxt(content: string): ParsedRobots {
	const groups: RobotsGroup[] = [];
	const sitemaps: string[] = [];
	let currentGroup: RobotsGroup | null = null;
	let sawRuleInGroup = false;

	for (const rawLine of content.split(/\r?\n/)) {
		const withoutComment = rawLine.replace(/#.*$/, '').trim();
		if (!withoutComment) {
			continue;
		}
		const colonIndex = withoutComment.indexOf(':');
		if (colonIndex === -1) {
			continue;
		}
		const field = withoutComment.slice(0, colonIndex).trim().toLowerCase();
		const value = withoutComment.slice(colonIndex + 1).trim();

		if (field === 'user-agent') {
			if (!currentGroup || sawRuleInGroup) {
				currentGroup = { userAgents: [], rules: [] };
				groups.push(currentGroup);
				sawRuleInGroup = false;
			}
			currentGroup.userAgents.push(value.toLowerCase());
		} else if ((field === 'allow' || field === 'disallow') && currentGroup) {
			sawRuleInGroup = true;
			if (value) {
				currentGroup.rules.push({ type: field, pattern: value });
			}
		} else if (field === 'sitemap') {
			sitemaps.push(value);
		}
	}

	return { groups, sitemaps };
}

function matchesRobotsPattern(path: string, pattern: string): boolean {
	const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
	const anchored = pattern.endsWith('$') ? `^${escaped.slice(0, -2)}$` : `^${escaped}`;
	return new RegExp(anchored).test(path);
}

/**
 * Evaluates a path for a crawler product token per RFC 9309 Sections 2.2.1 and 2.2.2:
 * - If one or more groups match the specific product token (case-insensitive),
 *   only those groups apply (the wildcard `*` group is ignored).
 * - Otherwise, groups matching `*` apply.
 * - Among matching rules, the longest pattern wins; on equal length, `Allow` wins.
 */
function isPathAllowedForCrawler(parsed: ParsedRobots, userAgent: string, path: string): boolean {
	const token = userAgent.toLowerCase();
	const specificGroups =
		token === '*' ? [] : parsed.groups.filter((g) => g.userAgents.includes(token));
	const activeGroups =
		specificGroups.length > 0
			? specificGroups
			: parsed.groups.filter((g) => g.userAgents.includes('*'));

	let bestMatch: RobotsRule | null = null;
	for (const group of activeGroups) {
		for (const rule of group.rules) {
			if (!matchesRobotsPattern(path, rule.pattern)) {
				continue;
			}
			if (
				!bestMatch ||
				rule.pattern.length > bestMatch.pattern.length ||
				(rule.pattern.length === bestMatch.pattern.length &&
					rule.type === 'allow' &&
					bestMatch.type === 'disallow')
			) {
				bestMatch = rule;
			}
		}
	}

	return bestMatch ? bestMatch.type === 'allow' : true;
}

test('static/robots.txt disallows /api/ and /success for * and all named AI crawlers per RFC 9309', () => {
	const robotsPath = new URL('../static/robots.txt', import.meta.url);
	const parsed = parseRobotsTxt(readFileSync(robotsPath, 'utf8'));

	assert.deepEqual(parsed.sitemaps, ['https://komma.so/sitemap.xml']);

	const disallowedPaths = [
		'/api/',
		'/api/checkout',
		'/api/checkout?product=komma',
		'/api/trial',
		'/api/download/macos',
		'/success',
		'/success/',
		'/success?checkout_id=123'
	];

	const allowedPaths = ['/', '/pricing', '/download', '/support', '/blog/offline-voice-typing'];

	for (const crawler of ['*', ...AI_CRAWLERS]) {
		const hasExplicitGroup = parsed.groups.some((g) => g.userAgents.includes(crawler.toLowerCase()));
		assert.equal(hasExplicitGroup, true, `expected explicit User-agent group for ${crawler}`);

		for (const path of disallowedPaths) {
			assert.equal(
				isPathAllowedForCrawler(parsed, crawler, path),
				false,
				`expected ${crawler} to be disallowed from ${path}`
			);
		}

		for (const path of allowedPaths) {
			assert.equal(
				isPathAllowedForCrawler(parsed, crawler, path),
				true,
				`expected ${crawler} to be allowed on ${path}`
			);
		}
	}
});

test('shouldEmitIndexableHeadMetadata suppresses metadata on /success, encoded variants, and error states', () => {
	const nonIndexableCases = [
		{ pathname: '/success', routeId: '/success', error: null },
		{ pathname: '/success/', routeId: '/success', error: null },
		{ pathname: '/success/receipt', routeId: null, error: null },
		{ pathname: '/%73uccess', routeId: '/success', error: null },
		{ pathname: '/%73uccess/', routeId: null, error: null },
		{ pathname: '/%73uccess/subpath', routeId: null, error: null },
		{ pathname: '/%73uccess/%E0%A4%A', routeId: null, error: null },
		{ pathname: '/custom-alias', routeId: '/success', error: null },
		{ pathname: '/missing-page', routeId: null, error: { message: 'Not Found' } },
		{ pathname: '/', routeId: '/', error: { message: 'Internal Error' } },
		{ pathname: '/blog/missing', routeId: '/blog/[slug]', error: { message: 'Not Found' } }
	];

	for (const input of nonIndexableCases) {
		assert.equal(
			shouldEmitIndexableHeadMetadata(input),
			false,
			`expected false for ${JSON.stringify(input)}`
		);
	}
});

test('shouldEmitIndexableHeadMetadata allows indexable routes and sibling /successful paths', () => {
	const indexableCases = [
		{ pathname: '/', routeId: '/', error: null },
		{ pathname: '/pricing', routeId: '/pricing', error: null },
		{ pathname: '/download', routeId: '/download', error: undefined },
		{ pathname: '/support', routeId: '/support', error: null },
		{ pathname: '/blog/local-ai-notes', routeId: '/blog/[slug]', error: null },
		{ pathname: '/successful', routeId: '/successful', error: null },
		{ pathname: '/%73uccessful', routeId: null, error: null },
		{ pathname: '/%E0%A4%A', routeId: null, error: null }
	];

	for (const input of indexableCases) {
		assert.equal(
			shouldEmitIndexableHeadMetadata(input),
			true,
			`expected true for ${JSON.stringify(input)}`
		);
	}
});

test('src/routes/+error.svelte exists with noindex meta tag, status title, and home link', () => {
	const errorPageUrl = new URL('../src/routes/+error.svelte', import.meta.url);
	assert.equal(existsSync(errorPageUrl), true, 'Expected src/routes/+error.svelte to exist');

	const errorPage = readFileSync(errorPageUrl, 'utf8');
	assert.equal(errorPage.includes('<meta name="robots" content="noindex, nofollow" />'), true);
	assert.equal(errorPage.includes('<title>'), true);
	assert.equal(errorPage.includes('href="/"'), true);
});

test('+layout.svelte uses normalizeSiteUrl for canonicalUrl and gates OG/Twitter tags behind emitIndexableHeadMetadata', () => {
	const layout = readFileSync(new URL('../src/routes/+layout.svelte', import.meta.url), 'utf8');
	assert.equal(layout.includes('normalizeSiteUrl(page.url.pathname)'), true);

	const headMatch = layout.match(/<svelte:head>([\s\S]*?)<\/svelte:head>/);
	assert.ok(headMatch, 'Expected <svelte:head> in +layout.svelte');
	const head = headMatch[1];

	// Extract all {#if emitIndexableHeadMetadata} ... {/if} blocks accounting for nested {#if} blocks.
	const gatedBlocks: string[] = [];
	const openToken = '{#if emitIndexableHeadMetadata}';
	let searchFrom = 0;
	while (true) {
		const start = head.indexOf(openToken, searchFrom);
		if (start === -1) break;
		let depth = 1;
		let cursor = start + openToken.length;
		const tagRegex = /\{#if\b|\{\/if\}/g;
		tagRegex.lastIndex = cursor;
		let match: RegExpExecArray | null;
		while ((match = tagRegex.exec(head)) !== null) {
			if (match[0] === '{/if}') {
				depth -= 1;
				if (depth === 0) {
					gatedBlocks.push(head.slice(start + openToken.length, match.index));
					searchFrom = match.index + match[0].length;
					break;
				}
			} else {
				depth += 1;
			}
		}
		if (depth !== 0) break;
	}

	const combinedGated = gatedBlocks.join('\n');
	assert.equal(combinedGated.includes('property="og:site_name"'), true);
	assert.equal(combinedGated.includes('property="og:url"'), true);
	assert.equal(combinedGated.includes('property="og:type"'), true);
	assert.equal(combinedGated.includes('property="og:image"'), true);
	assert.equal(combinedGated.includes('name="twitter:card"'), true);
	assert.equal(combinedGated.includes('name="twitter:site"'), true);
	assert.equal(combinedGated.includes('name="twitter:image"'), true);
	assert.equal(combinedGated.includes('{#if !hasCustomOgImage}'), true);
});

test('buildSitemapXml emits lastmod for /models, /vs, /use-cases, and all detail entries', () => {
	const xml = buildSitemapXml({
		posts: [
			{ slug: 'sample-post', updatedAt: '2026-12-30' }
		],
		comparisons: COMPARISONS,
		useCases: USE_CASES,
		modelsModifiedAt: MODELS_ARTICLE_MODIFIED_AT
	});

	const getLastmodForLoc = (loc: string): string | null => {
		const escaped = loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		const blockMatch = xml.match(new RegExp(`<url>\\s*<loc>${escaped}</loc>([\\s\\S]*?)</url>`));
		assert.ok(blockMatch, `Expected <url> entry for ${loc}`);
		const lastmodMatch = blockMatch[1].match(/<lastmod>([^<]+)<\/lastmod>/);
		return lastmodMatch ? lastmodMatch[1] : null;
	};

	assert.equal(getLastmodForLoc('https://komma.so/models'), MODELS_ARTICLE_MODIFIED_AT);

	const expectedMaxComparisonDate = COMPARISONS.map((c) => c.verifiedAt).sort().at(-1);
	assert.equal(getLastmodForLoc('https://komma.so/vs'), expectedMaxComparisonDate);

	for (const comparison of COMPARISONS) {
		assert.equal(
			getLastmodForLoc(`https://komma.so/vs/${comparison.slug}`),
			comparison.verifiedAt,
			`Expected lastmod for /vs/${comparison.slug}`
		);
	}

	const expectedMaxUseCaseDate = USE_CASES.map((u) => u.verifiedAt).sort().at(-1);
	assert.ok(expectedMaxUseCaseDate, 'Expected verifiedAt dates on USE_CASES');
	assert.equal(getLastmodForLoc('https://komma.so/use-cases'), expectedMaxUseCaseDate);

	for (const useCase of USE_CASES) {
		assert.equal(
			getLastmodForLoc(`https://komma.so/use-cases/${useCase.slug}`),
			useCase.verifiedAt,
			`Expected lastmod for /use-cases/${useCase.slug}`
		);
	}
});

test('IndexNow static verification key file, payload builder, and submit-indexnow.mjs dry-run/validation work cleanly', () => {
	const keyFiles = findStaticIndexNowKeyFiles();
	assert.equal(keyFiles.length, 1, 'Expected exactly one static IndexNow key file under static/');

	const key = keyFiles[0].slice(0, -4);
	assert.equal(validateIndexNowKey(key), key);

	const envExample = readFileSync(new URL('../.env.example', import.meta.url), 'utf8');
	assert.equal(envExample.includes(`INDEXNOW_KEY=${key}`), true);

	const sitemapUrls = collectSitemapUrls();
	assert.ok(sitemapUrls.includes('https://komma.so/'));
	assert.ok(sitemapUrls.includes('https://komma.so/use-cases'));
	for (const useCase of USE_CASES) {
		assert.ok(sitemapUrls.includes(`https://komma.so/use-cases/${useCase.slug}`));
	}

	const payload = buildIndexNowPayload({ key, urlList: sitemapUrls });
	assert.equal(payload.host, 'komma.so');
	assert.equal(payload.key, key);
	assert.equal(payload.keyLocation, `https://komma.so/${key}.txt`);
	assert.deepEqual(payload.urlList, sitemapUrls);

	assert.throws(() => validateIndexNowKey(''), /INDEXNOW_KEY environment variable is required/);
	assert.throws(() => validateIndexNowKey('deadbeef12345678'), /Static IndexNow key file not found/);

	const scriptPath = fileURLToPath(new URL('../scripts/submit-indexnow.mjs', import.meta.url));
	const dryRunOutput = execFileSync(process.execPath, [scriptPath, '--dry-run'], {
		env: { ...process.env, INDEXNOW_KEY: key },
		encoding: 'utf8'
	});
	assert.equal(dryRunOutput.includes('[indexnow:dry-run]'), true);
	assert.equal(dryRunOutput.includes(`https://komma.so/${key}.txt`), true);
});
