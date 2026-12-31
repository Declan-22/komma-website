import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ARCHITECTURE_ITEMS } from '../src/lib/data/architecture.ts';
import { HOME_FAQ_ITEMS } from '../src/lib/data/faq.ts';
import { buildLlmsFullMarkdown } from '../src/lib/data/llmsFull.ts';
import { MODEL_GROUPS } from '../src/lib/data/models.ts';
import { SECURITY_SECTIONS } from '../src/lib/data/security.ts';
import { GET } from '../src/routes/llms-full.txt/+server.ts';

test('GET /llms-full.txt returns HTTP 200 with text/markdown; charset=utf-8 and cache headers', async () => {
	const response = await GET({} as Parameters<typeof GET>[0]);
	assert.equal(response.status, 200);
	assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
	assert.equal(response.headers.get('cache-control'), 'public, max-age=3600');

	const body = await response.text();
	assert.equal(body, buildLlmsFullMarkdown());
});

test('/llms-full.txt returns plain Markdown with zero raw HTML tags, verified metrics, and no unpublished anchors', () => {
	const markdown = buildLlmsFullMarkdown();

	assert.equal(/<[a-z][^>]*>/i.test(markdown), false, 'Expected zero raw HTML tags in Markdown');
	assert.equal(
		markdown.includes('#how-it-works'),
		false,
		'Must not reference unpublished /#how-it-works anchor'
	);
	assert.equal(markdown.includes('30 MB'), true);
	assert.equal(markdown.includes('under 200 MB'), true);
	assert.equal(markdown.includes('0 KB'), true);
	assert.equal(markdown.includes('$39 USD one-time purchase'), true);
	assert.equal(markdown.includes('7-day free trial'), true);
	assert.equal(markdown.includes('Windows 10 or 11'), true);
	assert.equal(markdown.includes('macOS 13 Ventura or later'), true);
});

test('/llms-full.txt compiles all shared architecture, model, security, and FAQ entries', () => {
	const markdown = buildLlmsFullMarkdown();

	assert.equal(ARCHITECTURE_ITEMS.length, 4);
	for (const item of ARCHITECTURE_ITEMS) {
		assert.equal(markdown.includes(`### ${item.title}`), true, `Missing pillar: ${item.title}`);
		assert.equal(
			markdown.includes(item.description),
			true,
			`Missing pillar description: ${item.title}`
		);
	}

	const allModels = MODEL_GROUPS.flatMap((group) => group.models);
	assert.equal(allModels.length, 6);
	for (const group of MODEL_GROUPS) {
		assert.equal(
			markdown.includes(`### ${group.title}`),
			true,
			`Missing model group: ${group.title}`
		);
		for (const model of group.models) {
			assert.equal(
				markdown.includes(`- **${model.name}** (${model.size}): ${model.desc}`),
				true,
				`Missing model entry: ${model.name}`
			);
		}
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

	assert.equal(HOME_FAQ_ITEMS.length, 6);
	for (const faq of HOME_FAQ_ITEMS) {
		assert.equal(markdown.includes(`### ${faq.question}`), true, `Missing FAQ question: ${faq.question}`);
		assert.equal(markdown.includes(faq.answer), true, `Missing FAQ answer: ${faq.question}`);
	}
});

test('static/llms.txt points to /llms-full.txt, omits /#how-it-works, and has no duplicate links', () => {
	const llmsTxt = readFileSync(new URL('../static/llms.txt', import.meta.url), 'utf8');
	assert.equal(llmsTxt.includes('https://komma.so/llms-full.txt'), true);
	assert.equal(llmsTxt.includes('#how-it-works'), false);

	const urls = [...llmsTxt.matchAll(/\]\((https:\/\/komma\.so[^)]*)\)/g)].map((match) => match[1]);
	const uniqueUrls = new Set(urls);
	assert.equal(
		urls.length,
		uniqueUrls.size,
		`Duplicate URLs found in static/llms.txt: ${urls.filter((u, i) => urls.indexOf(u) !== i).join(', ')}`
	);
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
	assert.equal(homePage.includes('buildFaqPage(getHomeFaqStructuredDataEntries(HOME_FAQ_ITEMS))'), true);
	assert.equal(homePage.includes('What is Komma?'), false);
	assert.equal(homePage.includes('HowItWorksSection'), false);
	assert.equal(faqSection.includes("from '#lib/data/faq.ts'"), true);
	assert.equal(faqSection.includes('What is Komma?'), false);
	assert.equal(modelsPage.includes('#how-it-works'), false);
});
