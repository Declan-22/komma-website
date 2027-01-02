import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { parse as parseYaml } from 'yaml';
import { PLATFORM_MANIFEST, VERIFIED_MODELS } from '../src/lib/data/kommaSpecs.ts';
import { COMPARISONS } from '../src/lib/server/comparisons.ts';
import { USE_CASES } from '../src/lib/server/useCases.ts';

const TITLE_MIN = 25;
const TITLE_MAX = 60;
const DESCRIPTION_MIN = 90;
const DESCRIPTION_MAX = 160;
const HUB_DESCRIPTION_MIN = 110;
const HUB_DESCRIPTION_MAX = 155;
const PROGRAMMATIC_DESCRIPTION_MIN = 120;
const PROGRAMMATIC_DESCRIPTION_MAX = 158;

const DUPLICATE_BRAND_PATTERN = /\bKomma\b.*\|\s*Komma\s*$/i;
const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

function decodeHtmlEntities(value: string): string {
	return value
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.trim();
}

function readRepoFile(relativePath: string): string {
	return readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');
}

function extractTagContent(source: string, pattern: RegExp, label: string): string {
	const match = source.match(pattern);
	assert.ok(match && match[1], `Could not extract ${label}`);
	return decodeHtmlEntities(match[1]);
}

function assertTitleBounds(route: string, title: string): void {
	assert.ok(
		title.length >= TITLE_MIN && title.length <= TITLE_MAX,
		`${route} title (${title.length} chars) must be ${TITLE_MIN}-${TITLE_MAX} chars: ${JSON.stringify(title)}`
	);
	assert.equal(
		DUPLICATE_BRAND_PATTERN.test(title),
		false,
		`${route} title duplicates brand token ("Komma ... | Komma"): ${JSON.stringify(title)}`
	);
}

function assertDescriptionBounds(
	route: string,
	description: string,
	min = DESCRIPTION_MIN,
	max = DESCRIPTION_MAX
): void {
	assert.ok(
		description.length >= min && description.length <= max,
		`${route} description (${description.length} chars) must be ${min}-${max} chars: ${JSON.stringify(description)}`
	);
}

function loadBlogFrontmatters(): Array<{
	file: string;
	title: string;
	metaTitle?: string;
	slug: string;
	description: string;
	draft: boolean;
}> {
	const blogDir = new URL('../src/content/blog/', import.meta.url);
	return readdirSync(blogDir)
		.filter((file) => file.endsWith('.md'))
		.sort()
		.map((file) => {
			const raw = readFileSync(join(blogDir.pathname, file), 'utf8');
			const match = raw.match(FRONTMATTER_REGEX);
			assert.ok(match, `Blog post ${file} is missing YAML frontmatter`);
			const parsed = parseYaml(match[1]) as Record<string, unknown>;
			return {
				file,
				title: String(parsed.title ?? ''),
				metaTitle: typeof parsed.metaTitle === 'string' ? parsed.metaTitle : undefined,
				slug: String(parsed.slug ?? ''),
				description: String(parsed.description ?? ''),
				draft: Boolean(parsed.draft)
			};
		});
}

test('core static routes satisfy SERP title and meta description bounds', () => {
	const coreRoutes = [
		{ route: '/', file: 'src/routes/+page.svelte' },
		{ route: '/pricing', file: 'src/routes/pricing/+page.svelte' },
		{ route: '/models', file: 'src/routes/models/+page.svelte' },
		{ route: '/download', file: 'src/routes/download/+page.svelte' },
		{ route: '/support', file: 'src/routes/support/+page.svelte' },
		{ route: '/blog', file: 'src/routes/blog/+page.svelte' }
	];

	for (const { route, file } of coreRoutes) {
		const source = readRepoFile(file);
		const title = extractTagContent(source, /<title>([\s\S]*?)<\/title>/, `${route} <title>`);
		const description = extractTagContent(
			source,
			/<meta\s+name="description"\s+content="([^"]+)"\s*\/>/,
			`${route} <meta name="description">`
		);

		assertTitleBounds(route, title);
		assertDescriptionBounds(route, description);
	}
});

test('legal routes satisfy SERP title and meta description bounds via LegalPage', () => {
	const legalRoutes = [
		{ route: '/privacy', file: 'src/routes/privacy/+page.svelte' },
		{ route: '/security', file: 'src/routes/security/+page.svelte' },
		{ route: '/terms', file: 'src/routes/terms/+page.svelte' }
	];

	for (const { route, file } of legalRoutes) {
		const source = readRepoFile(file);
		const metaTitle = extractTagContent(source, /metaTitle="([^"]+)"/, `${route} metaTitle`);
		const metaDescription = extractTagContent(
			source,
			/metaDescription="([^"]+)"/,
			`${route} metaDescription`
		);

		assertTitleBounds(route, metaTitle);
		assertDescriptionBounds(route, metaDescription);
	}
});

test('/vs and /use-cases hub routes satisfy title bounds and count-based hubDescription bounds', () => {
	const hubs = [
		{
			route: '/vs',
			file: 'src/routes/vs/+page.svelte',
			lengthExpr: '${data.comparisons.length}',
			count: COMPARISONS.length
		},
		{
			route: '/use-cases',
			file: 'src/routes/use-cases/+page.svelte',
			lengthExpr: '${data.useCases.length}',
			count: USE_CASES.length
		}
	];

	for (const { route, file, lengthExpr, count } of hubs) {
		const source = readRepoFile(file);
		const title = extractTagContent(source, /<title>([\s\S]*?)<\/title>/, `${route} <title>`);
		assertTitleBounds(route, title);

		const descMatch = source.match(/let\s+hubDescription\s*=\s*\$derived\(\s*`([^`]+)`\s*\)/);
		assert.ok(descMatch && descMatch[1], `${route} must derive hubDescription from a template string`);
		assert.equal(
			descMatch[1].includes(lengthExpr),
			true,
			`${route} hubDescription must interpolate ${lengthExpr}`
		);

		const resolved = descMatch[1].replaceAll(lengthExpr, String(count));
		assertDescriptionBounds(route, resolved, HUB_DESCRIPTION_MIN, HUB_DESCRIPTION_MAX);
	}
});

test('all /vs/[slug] comparisons satisfy SERP title and description bounds without brand duplication', () => {
	assert.ok(COMPARISONS.length >= 16, `Expected at least 16 comparisons, got ${COMPARISONS.length}`);

	for (const comparison of COMPARISONS) {
		const route = `/vs/${comparison.slug}`;
		assertTitleBounds(route, comparison.metaTitle);
		assert.equal(
			comparison.metaTitle.endsWith('| Komma'),
			false,
			`${route} metaTitle must not append "| Komma"`
		);
		assertDescriptionBounds(
			route,
			comparison.metaDescription,
			PROGRAMMATIC_DESCRIPTION_MIN,
			PROGRAMMATIC_DESCRIPTION_MAX
		);
	}
});

test('all /use-cases/[slug] pages satisfy SERP title and description bounds', () => {
	assert.ok(USE_CASES.length >= 9, `Expected at least 9 use cases, got ${USE_CASES.length}`);

	for (const useCase of USE_CASES) {
		const route = `/use-cases/${useCase.slug}`;
		assertTitleBounds(route, useCase.metaTitle);
		assertDescriptionBounds(
			route,
			useCase.metaDescription,
			PROGRAMMATIC_DESCRIPTION_MIN,
			PROGRAMMATIC_DESCRIPTION_MAX
		);
	}
});

test('all published /blog/[slug] posts satisfy SERP title and description bounds', () => {
	const blogPageSource = readRepoFile('src/routes/blog/[slug]/+page.svelte');
	assert.equal(
		blogPageSource.includes('<title>{post.metaTitle ?? post.title} | Komma</title>'),
		true,
		'Blog post route must render <title>{post.metaTitle ?? post.title} | Komma</title>'
	);
	assert.equal(
		blogPageSource.includes('| Komma Blog'),
		false,
		'Blog post route must not append "| Komma Blog"'
	);

	const posts = loadBlogFrontmatters().filter((post) => !post.draft);
	assert.ok(posts.length >= 9, `Expected at least 9 published blog posts, got ${posts.length}`);

	const flagshipSlugs = [
		'bot-free-meeting-capture-wasapi-core-audio',
		'rust-gpui-30mb-idle-memory-architecture',
		'record-zoom-teams-meet-without-bot',
		'how-speaker-diarization-works-locally'
	];

	for (const post of posts) {
		const route = `/blog/${post.slug}`;
		const renderedTitle = `${post.metaTitle ?? post.title} | Komma`;
		assertTitleBounds(route, renderedTitle);
		assertDescriptionBounds(route, post.description);

		if (flagshipSlugs.includes(post.slug)) {
			assert.ok(
				post.metaTitle && post.metaTitle.trim().length > 0,
				`Flagship post ${route} must define custom metaTitle frontmatter`
			);
			assert.ok(
				renderedTitle.length >= 45 && renderedTitle.length <= 60,
				`Flagship post ${route} rendered title (${renderedTitle.length} chars) must be 45-60 chars: ${JSON.stringify(renderedTitle)}`
			);
		}
	}
});

test('/models copy and blog frontmatter stay aligned with kommaSpecs.ts runtime and audio specs', () => {
	// Verify kommaSpecs.ts still defines these capabilities
	assert.equal(PLATFORM_MANIFEST.gpuBackends.includes('Vulkan'), true);
	assert.equal(PLATFORM_MANIFEST.gpuBackends.includes('Apple Metal'), true);
	assert.equal(PLATFORM_MANIFEST.gpuBackends.includes('CPU inference on Linux'), true);
	assert.equal(
		VERIFIED_MODELS.some((m) => m.summary.includes('ONNX Runtime')),
		true
	);

	const modelsSource = readRepoFile('src/routes/models/+page.svelte');
	const subtitle = extractTagContent(
		modelsSource,
		/<p class="models-subtitle">([\s\S]*?)<\/p>/,
		'/models .models-subtitle'
	).replace(/\s+/g, ' ');
	const ogDesc = extractTagContent(
		modelsSource,
		/<meta\s+property="og:description"\s+content="([^"]+)"\s*\/>/,
		'/models og:description'
	);
	const twitterDesc = extractTagContent(
		modelsSource,
		/<meta\s+name="twitter:description"\s+content="([^"]+)"\s*\/>/,
		'/models twitter:description'
	);

	for (const [label, text] of [
		['.models-subtitle', subtitle],
		['og:description', ogDesc],
		['twitter:description', twitterDesc]
	] as const) {
		for (const token of ['Vulkan', 'Apple Metal', 'Linux CPU inference', 'ONNX Runtime']) {
			assert.equal(
				text.includes(token),
				true,
				`/models ${label} must include "${token}" per kommaSpecs.ts`
			);
		}
	}

	const posts = loadBlogFrontmatters();

	const dictationGuide = posts.find((p) => p.slug === 'offline-speech-to-text-windows-mac-guide');
	assert.ok(dictationGuide, 'Missing offline-speech-to-text-windows-mac-guide post');
	assert.equal(
		dictationGuide.title.includes('Linux'),
		true,
		'offline-speech-to-text-windows-mac-guide title must include Linux'
	);
	assert.equal(
		dictationGuide.description.includes('Linux'),
		true,
		'offline-speech-to-text-windows-mac-guide description must include Linux'
	);

	const meetingCapture = posts.find(
		(p) => p.slug === 'bot-free-meeting-capture-wasapi-core-audio'
	);
	assert.ok(meetingCapture, 'Missing bot-free-meeting-capture-wasapi-core-audio post');
	for (const token of ['WASAPI', 'Core Audio', 'ALSA', 'PipeWire']) {
		assert.equal(
			meetingCapture.description.includes(token),
			true,
			`bot-free-meeting-capture-wasapi-core-audio description must include "${token}"`
		);
	}
});
