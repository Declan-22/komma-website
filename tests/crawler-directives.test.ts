import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { shouldEmitIndexableHeadMetadata } from '../src/lib/seo/structuredData.ts';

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
