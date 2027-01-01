import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { Marked, type Tokens } from 'marked';
import { parse as parseYaml } from 'yaml';
import { rankRelatedPosts, type BlogPost } from '../src/lib/data/blogFormat.ts';
import { COMPARISONS, getComparisonBySlug } from '../src/lib/server/comparisons.ts';
import { buildRssFeedXml, wrapCdata } from '../src/lib/server/rss.ts';
import { USE_CASES, getUseCaseBySlug } from '../src/lib/server/useCases.ts';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

function assertValidOgPng(relativePath: string) {
	const fileUrl = new URL(`../${relativePath}`, import.meta.url);
	assert.equal(existsSync(fileUrl), true, `Expected OG PNG to exist: ${relativePath}`);
	const buffer = readFileSync(fileUrl);
	assert.equal(
		buffer.subarray(0, 8).equals(PNG_SIGNATURE),
		true,
		`Expected valid PNG signature for ${relativePath}`
	);
	const width = buffer.readUInt32BE(16);
	const height = buffer.readUInt32BE(20);
	assert.equal(width, 1200, `Expected 1200px width for ${relativePath}`);
	assert.equal(height, 630, `Expected 630px height for ${relativePath}`);
	assert.ok(buffer.length < 150_000, `Expected lightweight PNG (<150 KB) for ${relativePath}`);
}

function loadMarkdownPosts() {
	const blogDir = new URL('../src/content/blog/', import.meta.url);
	const files = readdirSync(blogDir).filter((file) => file.endsWith('.md'));

	return files.map((file) => {
		const raw = readFileSync(new URL(file, blogDir), 'utf8');
		const match = raw.match(FRONTMATTER_REGEX);
		assert.ok(match, `Missing frontmatter in ${file}`);
		const frontmatter = parseYaml(match[1]) as Record<string, unknown>;
		const body = match[2].trim();
		return { file, frontmatter, body };
	});
}

test('COMPARISONS expands to 16 verified competitor entries with valid cross-links and OG images', () => {
	assert.equal(COMPARISONS.length, 16);

	const expectedSlugs = [
		'otter-ai',
		'fireflies-ai',
		'granola',
		'wispr-flow',
		'superwhisper',
		'macwhisper',
		'krisp',
		'fathom',
		'notion-ai',
		'apple-dictation',
		'loom',
		'dragon-naturallyspeaking',
		'windows-voice-access',
		'tactiq',
		'tldv',
		'read-ai'
	];

	const actualSlugs = COMPARISONS.map((c) => c.slug);
	for (const slug of expectedSlugs) {
		assert.equal(actualSlugs.includes(slug), true, `Missing comparison slug: ${slug}`);
	}

	const seenOgImages = new Set<string>();

	for (const item of COMPARISONS) {
		assert.match(item.verifiedAt, /^\d{4}-\d{2}-\d{2}$/, `Invalid verifiedAt on ${item.slug}`);
		assert.ok(item.rows.length >= 6, `Expected at least 6 comparison rows on ${item.slug}`);
		for (const row of item.rows) {
			assert.match(row.verifiedAt, /^\d{4}-\d{2}-\d{2}$/, `Missing row verifiedAt on ${item.slug}`);
		}
		for (const relatedSlug of item.relatedComparisons) {
			assert.ok(
				getComparisonBySlug(relatedSlug),
				`Unknown relatedComparison "${relatedSlug}" in ${item.slug}`
			);
		}
		for (const useCaseSlug of item.relatedUseCases) {
			assert.ok(
				getUseCaseBySlug(useCaseSlug),
				`Unknown relatedUseCase "${useCaseSlug}" in ${item.slug}`
			);
		}
		assert.equal(
			item.ogImage,
			`https://komma.so/og/vs/${item.slug}.png`,
			`Expected unique ogImage on ${item.slug}`
		);
		seenOgImages.add(item.ogImage);
		assertValidOgPng(`static/og/vs/${item.slug}.png`);
	}

	assert.equal(seenOgImages.size, COMPARISONS.length);
});

test('every USE_CASES entry (9 roles) defines a unique route-specific ogImage with a valid generated PNG', () => {
	assert.equal(USE_CASES.length, 9);
	const expectedUseCaseSlugs = [
		'lawyers',
		'doctors',
		'engineers',
		'journalists',
		'researchers',
		'therapists',
		'founders',
		'writers',
		'financial-advisors'
	];
	const actualSlugs = USE_CASES.map((u) => u.slug);
	for (const slug of expectedUseCaseSlugs) {
		assert.equal(actualSlugs.includes(slug), true, `Missing use-case slug: ${slug}`);
	}

	const seen = new Set<string>();
	for (const useCase of USE_CASES) {
		assert.equal(
			useCase.ogImage,
			`https://komma.so/og/use-cases/${useCase.slug}.png`,
			`Expected unique ogImage on use case ${useCase.slug}`
		);
		for (const relatedSlug of useCase.relatedUseCases) {
			assert.ok(
				getUseCaseBySlug(relatedSlug),
				`Unknown relatedUseCase "${relatedSlug}" in ${useCase.slug}`
			);
		}
		for (const comparisonSlug of useCase.relatedComparisons) {
			assert.ok(
				getComparisonBySlug(comparisonSlug),
				`Unknown relatedComparison "${comparisonSlug}" in ${useCase.slug}`
			);
		}
		seen.add(useCase.ogImage);
		assertValidOgPng(`static/og/use-cases/${useCase.slug}.png`);
	}
	assert.equal(seen.size, USE_CASES.length);
});

test('blog posts use verified editorial authors, per-post OG PNGs, and include >= 2 benchmark deep-dives with GFM tables', () => {
	const posts = loadMarkdownPosts().filter((p) => p.frontmatter.draft === false);
	assert.equal(posts.length, 9);

	const instance = new Marked({ gfm: true, breaks: false });
	instance.use({
		renderer: {
			table(this, token: Tokens.Table) {
				let header = '';
				for (const cell of token.header) {
					header += `<th scope="col">${this.parser.parseInline(cell.tokens)}</th>`;
				}
				let body = '';
				for (const row of token.rows) {
					let cells = '';
					for (const cell of row) {
						cells += `<td>${this.parser.parseInline(cell.tokens)}</td>`;
					}
					body += `<tr>${cells}</tr>`;
				}
				return `<div class="table-scroll"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>\n`;
			}
		}
	});

	let benchmarkPosts = 0;

	for (const { file, frontmatter, body } of posts) {
		const slug = String(frontmatter.slug);
		const author = String(frontmatter.author);
		assert.notEqual(author, 'Komma Team', `Post ${file} must not use generic "Komma Team" author`);
		assert.equal(
			frontmatter.ogImage,
			`/og/blog/${slug}.png`,
			`Post ${file} must specify route-specific ogImage`
		);
		assertValidOgPng(`static/og/blog/${slug}.png`);

		const html = instance.parse(body, { async: false });
		const hasBenchmarkTerms =
			body.includes('WER') &&
			(body.includes('Real-Time Factor') || body.includes('RTF')) &&
			body.includes('Vulkan') &&
			body.includes('Metal') &&
			body.includes('Whisper');
		const hasMethodology = /##\s+.*(methodology|protocol)/i.test(body);
		const hasScrollTable = html.includes('<div class="table-scroll"><table>');

		if (hasBenchmarkTerms && hasMethodology && hasScrollTable) {
			benchmarkPosts++;
		}
	}

	assert.ok(
		benchmarkPosts >= 2,
		`Expected at least 2 benchmark deep-dive posts with methodology and GFM tables, found ${benchmarkPosts}`
	);
});

test('buildRssFeedXml declares content and dc namespaces, emits full HTML CDATA and dc:creator, and escapes ]]> safely', () => {
	assert.equal(wrapCdata('hello ]]> world'), '<![CDATA[hello ]]]]><![CDATA[> world]]>');

	const samplePosts: BlogPost[] = [
		{
			title: 'Benchmarking Local ASR',
			slug: 'benchmarking-local-asr',
			description: 'Local ASR benchmark methodology & tables.',
			publishedAt: '2026-12-31',
			updatedAt: '2026-12-31',
			author: 'Komma ML & Benchmarks Editorial',
			tags: ['Benchmarks', 'Local AI'],
			draft: false,
			ogImage: 'https://komma.so/og/blog/benchmarking-local-asr.png',
			readingTimeMinutes: 6,
			readingTimeLabel: '6 min read',
			html: '<p>Full HTML with tricky sequence ]]> inside code.</p><div class="table-scroll"><table><tr><td>OK</td></tr></table></div>',
			toc: []
		}
	];

	const xml = buildRssFeedXml(samplePosts);
	assert.equal(xml.includes('xmlns:content="http://purl.org/rss/1.0/modules/content/"'), true);
	assert.equal(xml.includes('xmlns:dc="http://purl.org/dc/elements/1.1/"'), true);
	assert.equal(xml.includes('<dc:creator>Komma ML &amp; Benchmarks Editorial</dc:creator>'), true);
	assert.equal(
		xml.includes(
			'<content:encoded><![CDATA[<p>Full HTML with tricky sequence ]]]]><![CDATA[> inside code.</p><div class="table-scroll"><table><tr><td>OK</td></tr></table></div>]]></content:encoded>'
		),
		true
	);
});

test('+layout.svelte suppresses default og-banner.png on /blog/[slug], /vs/[slug], and /use-cases/[slug]', () => {
	const layout = readFileSync(new URL('../src/routes/+layout.svelte', import.meta.url), 'utf8');
	assert.equal(layout.includes("'/blog/[slug]'"), true);
	assert.equal(layout.includes("'/vs/[slug]'"), true);
	assert.equal(layout.includes("'/use-cases/[slug]'"), true);
	assert.equal(layout.includes('{#if !hasCustomOgImage}'), true);
});

test('all 9 published blog posts have zero pending hardware placeholder cells, align specs, and link inline to valid /vs/* and /use-cases/* slugs', () => {
	const posts = loadMarkdownPosts().filter((p) => p.frontmatter.draft === false);
	assert.equal(posts.length, 9);

	for (const { file, body } of posts) {
		assert.equal(
			body.includes('Pending local hardware run'),
			false,
			`Blog post ${file} must not contain "Pending local hardware run" placeholder cells`
		);

		const vsLinks = [...body.matchAll(/\]\(\/vs\/([a-z0-9-]+)\)/g)].map((m) => m[1]);
		const useCaseLinks = [...body.matchAll(/\]\(\/use-cases\/([a-z0-9-]+)\)/g)].map((m) => m[1]);

		assert.ok(
			vsLinks.length >= 1,
			`Blog post ${file} must include at least one inline link to a /vs/<slug> page`
		);
		assert.ok(
			useCaseLinks.length >= 1,
			`Blog post ${file} must include at least one inline link to a /use-cases/<slug> page`
		);

		for (const slug of vsLinks) {
			assert.ok(getComparisonBySlug(slug), `Blog post ${file} links to unknown /vs/${slug}`);
		}
		for (const slug of useCaseLinks) {
			assert.ok(getUseCaseBySlug(slug), `Blog post ${file} links to unknown /use-cases/${slug}`);
		}
	}

	const dictationGuide = posts.find(
		(p) => p.frontmatter.slug === 'offline-speech-to-text-windows-mac-guide'
	);
	assert.ok(dictationGuide);
	assert.equal(dictationGuide.body.includes('Under 500 MB'), false);
	assert.equal(dictationGuide.body.includes('under half a second'), false);
	assert.equal(dictationGuide.body.includes('<200 MB'), true);
	assert.equal(dictationGuide.body.includes('367 MB'), true);
	assert.equal(dictationGuide.body.includes('504 MB'), true);
	assert.equal(dictationGuide.body.includes('710 MB'), true);
});

test('rankRelatedPosts scores by shared tag overlap and breaks ties by publishedAt descending', () => {
	const sample = [
		{ slug: 'current', tags: ['Privacy', 'Audio', 'Linux'], publishedAt: '2027-01-01' },
		{ slug: 'newest-zero-overlap', tags: ['Rust'], publishedAt: '2027-01-02' },
		{ slug: 'two-shared-older', tags: ['privacy', 'AUDIO'], publishedAt: '2026-12-10' },
		{ slug: 'two-shared-newer', tags: ['Linux', 'Privacy'], publishedAt: '2026-12-20' },
		{ slug: 'one-shared-newest', tags: ['Linux'], publishedAt: '2026-12-31' }
	];

	const ranked = rankRelatedPosts(sample, 'current', 3);
	assert.deepEqual(
		ranked.map((p) => p.slug),
		['two-shared-newer', 'two-shared-older', 'one-shared-newest']
	);

	const blogServerSource = readFileSync(
		new URL('../src/lib/server/blog.ts', import.meta.url),
		'utf8'
	);
	assert.equal(blogServerSource.includes('rankRelatedPosts('), true);
});

test('/vs and /use-cases hub pages derive meta descriptions and JSON-LD dynamically from catalog data', () => {
	const vsHub = readFileSync(new URL('../src/routes/vs/+page.svelte', import.meta.url), 'utf8');
	assert.equal(vsHub.includes('data.comparisons.map('), true);
	assert.equal(vsHub.includes('content={hubDescription}'), true);
	assert.equal(vsHub.includes('description: hubDescription'), true);

	const useCasesHub = readFileSync(
		new URL('../src/routes/use-cases/+page.svelte', import.meta.url),
		'utf8'
	);
	assert.equal(useCasesHub.includes('data.useCases.map('), true);
	assert.equal(useCasesHub.includes('content={hubDescription}'), true);
	assert.equal(useCasesHub.includes('description: hubDescription'), true);
});
