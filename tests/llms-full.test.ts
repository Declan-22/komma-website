import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { parse as parseYaml } from 'yaml';
import { handle } from '../src/hooks.server.ts';
import { ARCHITECTURE_ITEMS } from '../src/lib/data/architecture.ts';
import type { BlogPost, BlogPostSummary } from '../src/lib/data/blogFormat.ts';
import { HOME_FAQ_ITEMS } from '../src/lib/data/faq.ts';
import { RELEASE_VERSION, VERIFIED_MODELS } from '../src/lib/data/kommaSpecs.ts';
import { buildLlmsFullMarkdown } from '../src/lib/data/llmsFull.ts';
import {
	buildLlmsTxtMarkdown,
	LLMS_DISCOVERY_LINK_HEADER,
	LLMS_MARKDOWN_HEADERS
} from '../src/lib/data/llmsTxt.ts';
import { buildDiscoveryLinkHeader } from '../src/lib/data/markdownDiscovery.ts';
import { SECURITY_SECTIONS } from '../src/lib/data/security.ts';
import { COMPARISONS } from '../src/lib/server/comparisons.ts';
import { USE_CASES } from '../src/lib/server/useCases.ts';

const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

function loadPublishedBlogPostsFromDisk(): BlogPost[] {
	const blogDir = new URL('../src/content/blog/', import.meta.url);
	const files = readdirSync(blogDir).filter((file) => file.endsWith('.md'));

	return files
		.map((file): BlogPost => {
			const raw = readFileSync(new URL(file, blogDir), 'utf8');
			const match = raw.match(FRONTMATTER_REGEX);
			assert.ok(match, `Missing frontmatter in ${file}`);
			const fm = parseYaml(match[1]) as Record<string, unknown>;
			return {
				title: String(fm.title),
				slug: String(fm.slug),
				description: String(fm.description),
				publishedAt: String(fm.publishedAt),
				updatedAt: String(fm.updatedAt),
				author: String(fm.author),
				tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
				draft: Boolean(fm.draft),
				ogImage: fm.ogImage ? String(fm.ogImage) : 'https://komma.so/og-banner.png',
				readingTimeMinutes: 5,
				readingTimeLabel: '5 min read',
				markdown: match[2].trim(),
				html: '',
				toc: []
			};
		})
		.filter((post) => !post.draft)
		.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

async function runThroughHook(
	urlString: string,
	resolver: () => Promise<Response> | Response,
	options?: { method?: string; routeId?: string | null }
): Promise<Response> {
	const request = new Request(urlString, { method: options?.method ?? 'GET' });
	const url = new URL(urlString);
	const event = {
		request,
		url,
		...(options?.routeId !== undefined ? { route: { id: options.routeId } } : {}),
		getClientAddress: () => '127.0.0.1'
	} as unknown as Parameters<typeof handle>[0]['event'];

	return handle({
		event,
		resolve: async () => resolver()
	});
}

test('static/llms.txt is removed and dynamic /llms.txt + /llms-full.txt routes share text/markdown headers', () => {
	assert.equal(
		existsSync(new URL('../static/llms.txt', import.meta.url)),
		false,
		'static/llms.txt must be deleted so src/routes/llms.txt/+server.ts serves /llms.txt'
	);

	assert.equal(LLMS_MARKDOWN_HEADERS['Content-Type'], 'text/markdown; charset=utf-8');
	assert.equal(LLMS_MARKDOWN_HEADERS['Cache-Control'], 'public, max-age=3600');

	const llmsTxtRoute = readFileSync(
		new URL('../src/routes/llms.txt/+server.ts', import.meta.url),
		'utf8'
	);
	assert.equal(llmsTxtRoute.includes('buildLlmsTxtMarkdown'), true);
	assert.equal(llmsTxtRoute.includes('getPublishedPostSummaries'), true);
	assert.equal(llmsTxtRoute.includes('COMPARISONS'), true);
	assert.equal(llmsTxtRoute.includes('USE_CASES'), true);
	assert.equal(llmsTxtRoute.includes('LLMS_MARKDOWN_HEADERS'), true);

	const llmsFullRoute = readFileSync(
		new URL('../src/routes/llms-full.txt/+server.ts', import.meta.url),
		'utf8'
	);
	assert.equal(llmsFullRoute.includes('buildLlmsFullMarkdown'), true);
	assert.equal(llmsFullRoute.includes('getPublishedPosts'), true);
	assert.equal(llmsFullRoute.includes('COMPARISONS'), true);
	assert.equal(llmsFullRoute.includes('USE_CASES'), true);
	assert.equal(llmsFullRoute.includes('LLMS_MARKDOWN_HEADERS'), true);
});

test('buildLlmsTxtMarkdown includes RELEASE_VERSION, all comparisons, use cases, and published blog posts with zero duplicates or HTML', () => {
	const publishedPosts = loadPublishedBlogPostsFromDisk();
	assert.equal(COMPARISONS.length, 23);
	assert.equal(USE_CASES.length, 15);
	assert.equal(publishedPosts.length, 12);

	const draftPost: BlogPostSummary = {
		title: 'Secret Unpublished Draft',
		slug: 'secret-unpublished-draft',
		description: 'Should never appear in llms.txt.',
		publishedAt: '2026-12-31',
		updatedAt: '2026-12-31',
		author: 'Komma Editorial',
		tags: ['Draft'],
		draft: true,
		ogImage: 'https://komma.so/og-banner.png',
		readingTimeMinutes: 2,
		readingTimeLabel: '2 min read'
	};

	const llmsTxt = buildLlmsTxtMarkdown({
		comparisons: COMPARISONS,
		useCases: USE_CASES,
		blogPosts: [...publishedPosts, draftPost]
	});

	assert.equal(/<[a-z][^>]*>/i.test(llmsTxt), false, 'Expected zero raw HTML tags in /llms.txt');
	assert.equal(llmsTxt.includes('#how-it-works'), false, 'Must not reference unpublished /#how-it-works');
	assert.equal(llmsTxt.includes(RELEASE_VERSION), true, `Expected RELEASE_VERSION (${RELEASE_VERSION})`);
	assert.equal(llmsTxt.includes('https://komma.so/llms-full.txt'), true);
	assert.equal(llmsTxt.includes('PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM'), true);
	assert.equal(llmsTxt.includes(draftPost.slug), false, 'Draft blog post must be excluded from /llms.txt');
	assert.equal(llmsTxt.includes(draftPost.title), false, 'Draft blog title must be excluded from /llms.txt');

	for (const comparison of COMPARISONS) {
		assert.equal(
			llmsTxt.includes(`[${comparison.headline}](https://komma.so/vs/${comparison.slug})`),
			true,
			`Missing comparison in /llms.txt: ${comparison.slug}`
		);
	}

	for (const useCase of USE_CASES) {
		assert.equal(
			llmsTxt.includes(`[Komma for ${useCase.role}](https://komma.so/use-cases/${useCase.slug})`),
			true,
			`Missing use case in /llms.txt: ${useCase.slug}`
		);
	}

	for (const post of publishedPosts) {
		assert.equal(
			llmsTxt.includes(`[${post.title}](https://komma.so/blog/${post.slug})`),
			true,
			`Missing published blog post in /llms.txt: ${post.slug}`
		);
	}

	const urls = [...llmsTxt.matchAll(/\]\((https:\/\/komma\.so[^)]*)\)/g)].map((match) => match[1]);
	const uniqueUrls = new Set(urls);
	assert.equal(
		urls.length,
		uniqueUrls.size,
		`Duplicate URLs found in /llms.txt: ${urls.filter((u, i) => urls.indexOf(u) !== i).join(', ')}`
	);
});

test('buildLlmsFullMarkdown returns plain Markdown with RELEASE_VERSION, VERIFIED_MODELS, full blog bodies, comparison matrices, and use-case details', () => {
	const publishedPosts = loadPublishedBlogPostsFromDisk();
	const draftPost: BlogPost = {
		title: 'Internal Draft Post',
		slug: 'internal-draft-post',
		description: 'Must not appear in llms-full.txt.',
		publishedAt: '2026-12-31',
		updatedAt: '2026-12-31',
		author: 'Komma Editorial',
		tags: ['Draft'],
		draft: true,
		ogImage: 'https://komma.so/og-banner.png',
		readingTimeMinutes: 3,
		readingTimeLabel: '3 min read',
		markdown: '## Secret Draft Section\n\nSecret draft content that must never leak.',
		html: '',
		toc: []
	};

	const markdown = buildLlmsFullMarkdown({
		comparisons: COMPARISONS,
		useCases: USE_CASES,
		blogPosts: [...publishedPosts, draftPost]
	});

	const byteLength = Buffer.byteLength(markdown, 'utf8');
	assert.ok(byteLength > 100_000, `Expected enriched /llms-full.txt to include full content, got ${byteLength} bytes`);

	assert.equal(/<[a-z][^>]*>/i.test(markdown), false, 'Expected zero raw HTML tags in Markdown');
	assert.equal(
		markdown.includes('#how-it-works'),
		false,
		'Must not reference unpublished /#how-it-works anchor'
	);
	assert.equal(markdown.includes(RELEASE_VERSION), true, `Expected RELEASE_VERSION (${RELEASE_VERSION})`);
	assert.equal(markdown.includes('30 MB'), true);
	assert.equal(markdown.includes('under 200 MB'), true);
	assert.equal(markdown.includes('0 KB'), true);
	assert.equal(markdown.includes('$39 USD one-time purchase'), true);
	assert.equal(markdown.includes('7-day free trial'), true);
	assert.equal(markdown.includes('Windows 10 or 11'), true);
	assert.equal(markdown.includes('macOS 13 Ventura or later'), true);
	assert.equal(markdown.includes('Linux LUKS'), true);
	assert.equal(markdown.includes(draftPost.slug), false, 'Draft blog post must be excluded from /llms-full.txt');

	assert.equal(ARCHITECTURE_ITEMS.length, 4);
	for (const item of ARCHITECTURE_ITEMS) {
		assert.equal(markdown.includes(`### ${item.title}`), true, `Missing pillar: ${item.title}`);
		assert.equal(
			markdown.includes(item.description),
			true,
			`Missing pillar description: ${item.title}`
		);
	}

	assert.equal(VERIFIED_MODELS.length, 6);
	assert.equal(markdown.includes('PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM'), true);
	for (const model of VERIFIED_MODELS) {
		assert.equal(
			markdown.includes(`- **${model.name}** (${model.size}): ${model.summary}`),
			true,
			`Missing canonical VERIFIED_MODELS entry: ${model.name}`
		);
	}

	assert.equal(SECURITY_SECTIONS.length, 3);
	for (const section of SECURITY_SECTIONS) {
		assert.equal(
			markdown.includes(`### ${section.title}`),
			true,
			`Missing security section: ${section.title}`
		);
		for (const subsection of section.subsections) {
			assert.equal(
				markdown.includes(`#### ${subsection.title}`),
				true,
				`Missing security subsection: ${subsection.title}`
			);
			for (const item of subsection.items) {
				assert.equal(
					markdown.includes(`- **${item.label}:** ${item.description}`),
					true,
					`Missing security control: ${item.label}`
				);
				if (item.email) {
					assert.equal(markdown.includes(item.email), true, `Missing security email: ${item.email}`);
				}
			}
		}
	}

	for (const comparison of COMPARISONS) {
		assert.equal(markdown.includes(`### ${comparison.headline}`), true, `Missing comparison heading: ${comparison.slug}`);
		assert.equal(
			markdown.includes(`https://komma.so/vs/${comparison.slug}`),
			true,
			`Missing comparison URL: ${comparison.slug}`
		);
		assert.equal(
			markdown.includes(comparison.whenCompetitorFits),
			true,
			`Missing whenCompetitorFits for: ${comparison.slug}`
		);
		for (const point of comparison.summaryPoints) {
			assert.equal(
				markdown.includes(`- **${point.title}:** ${point.description}`),
				true,
				`Missing summary point "${point.title}" for: ${comparison.slug}`
			);
		}
	}

	for (const useCase of USE_CASES) {
		assert.equal(markdown.includes(`### Komma for ${useCase.role}`), true, `Missing use case heading: ${useCase.slug}`);
		assert.equal(
			markdown.includes(`https://komma.so/use-cases/${useCase.slug}`),
			true,
			`Missing use case URL: ${useCase.slug}`
		);
		assert.equal(markdown.includes(useCase.cardSummary), true, `Missing use case summary: ${useCase.slug}`);
		for (const model of useCase.localModelNotes) {
			assert.equal(
				markdown.includes(model.name),
				true,
				`Missing model "${model.name}" in use case: ${useCase.slug}`
			);
		}
	}

	for (const post of publishedPosts) {
		assert.equal(markdown.includes(`### ${post.title}`), true, `Missing blog heading: ${post.slug}`);
		assert.equal(
			markdown.includes(`https://komma.so/blog/${post.slug}`),
			true,
			`Missing blog URL: ${post.slug}`
		);
		assert.equal(markdown.includes(post.publishedAt), true, `Missing blog publishedAt: ${post.slug}`);
		assert.equal(markdown.includes(post.description), true, `Missing blog description: ${post.slug}`);
		for (const tag of post.tags) {
			assert.equal(markdown.includes(tag), true, `Missing blog tag "${tag}": ${post.slug}`);
		}
	}

	assert.equal(HOME_FAQ_ITEMS.length, 6);
	for (const faq of HOME_FAQ_ITEMS) {
		assert.equal(markdown.includes(`### ${faq.question}`), true, `Missing FAQ question: ${faq.question}`);
		assert.equal(markdown.includes(faq.answer), true, `Missing FAQ answer: ${faq.question}`);
	}
});

test('hooks.server.ts emits Link discovery headers on indexable 200 HTML responses and suppresses on /success, /api/*, non-HTML, and errors', async () => {
	const indexablePaths = ['/', '/pricing', '/download', '/models', '/vs/otter-ai', '/use-cases/lawyers'];
	for (const path of indexablePaths) {
		const response = await runThroughHook(
			`https://komma.so${path}`,
			() =>
				new Response('<!doctype html><html></html>', {
					status: 200,
					headers: { 'Content-Type': 'text/html; charset=utf-8' }
				}),
			{ routeId: path }
		);
		assert.equal(
			response.headers.get('link'),
			buildDiscoveryLinkHeader(path, path),
			`Expected Link discovery header on ${path}`
		);
	}

	const suppressedCases: Array<{
		url: string;
		routeId?: string | null;
		status: number;
		contentType: string;
	}> = [
		{ url: 'https://komma.so/success', routeId: '/success', status: 200, contentType: 'text/html; charset=utf-8' },
		{ url: 'https://komma.so/%73uccess', routeId: null, status: 200, contentType: 'text/html; charset=utf-8' },
		{ url: 'https://komma.so/api/checkout', routeId: '/api/checkout', status: 200, contentType: 'text/html; charset=utf-8' },
		{ url: 'https://komma.so/api/trial', routeId: '/api/trial', status: 200, contentType: 'application/json' },
		{ url: 'https://komma.so/%61pi/health', routeId: null, status: 200, contentType: 'text/html; charset=utf-8' },
		{ url: 'https://komma.so/llms.txt', routeId: '/llms.txt', status: 200, contentType: 'text/markdown; charset=utf-8' },
		{ url: 'https://komma.so/missing', routeId: null, status: 404, contentType: 'text/html; charset=utf-8' },
		{ url: 'https://komma.so/error', routeId: '/', status: 500, contentType: 'text/html; charset=utf-8' }
	];

	for (const testCase of suppressedCases) {
		const response = await runThroughHook(
			testCase.url,
			() =>
				new Response('body', {
					status: testCase.status,
					headers: { 'Content-Type': testCase.contentType }
				}),
			{ routeId: testCase.routeId }
		);
		assert.equal(
			response.headers.get('link'),
			null,
			`Expected no Link discovery header for ${testCase.url} (${testCase.status}, ${testCase.contentType})`
		);
	}
});

test('+layout.svelte gates Markdown alternate links behind emitIndexableHeadMetadata and _headers mirrors prerendered blog routes', () => {
	const layout = readFileSync(new URL('../src/routes/+layout.svelte', import.meta.url), 'utf8');
	const gatedBlockMatch = layout.match(/\{#if emitIndexableHeadMetadata\}([\s\S]*?)\{\/if\}/);
	assert.ok(gatedBlockMatch, 'Expected emitIndexableHeadMetadata block in +layout.svelte');
	const gatedBlock = gatedBlockMatch[1];
	assert.equal(gatedBlock.includes('type="text/markdown"'), true);
	assert.equal(gatedBlock.includes('href="https://komma.so/llms.txt"'), true);
	assert.equal(gatedBlock.includes('href="https://komma.so/llms-full.txt"'), true);

	const headersFile = readFileSync(new URL('../_headers', import.meta.url), 'utf8');
	assert.equal(headersFile.includes('/blog\n'), true);
	assert.equal(headersFile.includes('/blog/*\n'), true);
	assert.equal(headersFile.includes(LLMS_DISCOVERY_LINK_HEADER), true);
});

test('homepage and FaqSection share HOME_FAQ_ITEMS with zero UI changes', () => {
	const homePage = readFileSync(new URL('../src/routes/+page.svelte', import.meta.url), 'utf8');
	const faqSection = readFileSync(
		new URL('../src/lib/components/FaqSection.svelte', import.meta.url),
		'utf8'
	);
	const modelsPage = readFileSync(
		new URL('../src/routes/models/+page.svelte', import.meta.url),
		'utf8'
	);

	assert.equal(homePage.includes("from '#lib/data/faq.ts'"), true);
	assert.equal(
		homePage.includes("buildFaqPage(getHomeFaqStructuredDataEntries(HOME_FAQ_ITEMS), '/')"),
		true
	);
	assert.equal(homePage.includes('What is Komma?'), false);
	assert.equal(homePage.includes('HowItWorksSection'), false);
	assert.equal(faqSection.includes("from '#lib/data/faq.ts'"), true);
	assert.equal(faqSection.includes('What is Komma?'), false);
	assert.equal(modelsPage.includes('#how-it-works'), false);
});
