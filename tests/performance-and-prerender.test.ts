import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import cloudflareConfig from '../cloudflare.config.ts';
import { LLMS_DISCOVERY_LINK_HEADER } from '../src/lib/data/llmsTxt.ts';
import { getPublishedPosts } from '../src/lib/server/blog.ts';
import { COMPARISONS } from '../src/lib/server/comparisons.ts';
import { USE_CASES } from '../src/lib/server/useCases.ts';

const STATIC_PAGE_ROUTE_MODULES = [
	'../src/routes/+page.ts',
	'../src/routes/download/+page.ts',
	'../src/routes/models/+page.ts',
	'../src/routes/pricing/+page.ts',
	'../src/routes/privacy/+page.ts',
	'../src/routes/security/+page.ts',
	'../src/routes/support/+page.ts',
	'../src/routes/terms/+page.ts',
	'../src/routes/vs/+page.server.ts',
	'../src/routes/vs/[slug]/+page.server.ts',
	'../src/routes/use-cases/+page.server.ts',
	'../src/routes/use-cases/[slug]/+page.server.ts'
] as const;

const STATIC_ENDPOINT_MODULES = [
	'../src/routes/llms.txt/+server.ts',
	'../src/routes/llms-full.txt/+server.ts',
	'../src/routes/rss.xml/+server.ts',
	'../src/routes/sitemap.xml/+server.ts'
] as const;

const DYNAMIC_ROUTE_MODULES = [
	'../src/routes/success/+page.server.ts',
	'../src/routes/api/checkout/+server.ts',
	'../src/routes/api/trial/+server.ts',
	'../src/routes/api/polar/webhook/+server.ts',
	'../src/routes/api/download/[target]/+server.ts',
	'../src/routes/api/stats/downloads/+server.ts'
] as const;

test('Latin-only font configuration excludes Cyrillic subsets and unused Libre Baskerville 700 weight', () => {
	const layout = readFileSync(new URL('../src/routes/+layout.svelte', import.meta.url), 'utf8');
	const appCss = readFileSync(new URL('../src/app.css', import.meta.url), 'utf8');

	assert.equal(layout.includes("import '@fontsource-variable/allo'"), false);
	assert.equal(layout.includes("import '@fontsource-variable/geist'"), false);
	assert.equal(layout.includes('@fontsource/libre-baskerville/700.css'), false);
	assert.equal(layout.includes('@fontsource/libre-baskerville/400.css'), false);
	assert.equal(layout.includes('@fontsource/libre-baskerville/400-italic.css'), false);

	assert.equal(layout.includes("import '@fontsource/libre-baskerville/latin-400.css'"), true);
	assert.equal(layout.includes("import '@fontsource/libre-baskerville/latin-400-italic.css'"), true);

	assert.equal(
		appCss.includes('@fontsource-variable/allo/files/allo-latin-wght-normal.woff2'),
		true
	);
	assert.equal(
		appCss.includes('@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'),
		true
	);
	assert.equal(appCss.includes('cyrillic'), false);
});

test('vite.config.ts registers enhancedImages() before sveltekit()', () => {
	const viteConfig = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8');
	const enhancedIdx = viteConfig.indexOf('enhancedImages()');
	const sveltekitIdx = viteConfig.indexOf('sveltekit(');

	assert.ok(enhancedIdx !== -1, 'Expected enhancedImages() in vite.config.ts');
	assert.ok(sveltekitIdx !== -1, 'Expected sveltekit() in vite.config.ts');
	assert.ok(enhancedIdx < sveltekitIdx, 'enhancedImages() must be registered before sveltekit()');
});

test('homepage and secondary route raster images use <enhanced:img> with lazy loading and LCP priority', () => {
	const homePage = readFileSync(new URL('../src/routes/+page.svelte', import.meta.url), 'utf8');
	const layout = readFileSync(new URL('../src/routes/+layout.svelte', import.meta.url), 'utf8');
	const topbar = readFileSync(new URL('../src/lib/components/Topbar.svelte', import.meta.url), 'utf8');
	const footer = readFileSync(new URL('../src/lib/components/Footer.svelte', import.meta.url), 'utf8');
	const modesSection = readFileSync(
		new URL('../src/lib/components/ModesSection.svelte', import.meta.url),
		'utf8'
	);
	const faqSection = readFileSync(
		new URL('../src/lib/components/FaqSection.svelte', import.meta.url),
		'utf8'
	);
	const modelsPage = readFileSync(
		new URL('../src/routes/models/+page.svelte', import.meta.url),
		'utf8'
	);
	const successPage = readFileSync(
		new URL('../src/routes/success/+page.svelte', import.meta.url),
		'utf8'
	);

	for (const [name, source] of [
		['+page.svelte', homePage],
		['+layout.svelte', layout],
		['Topbar.svelte', topbar],
		['Footer.svelte', footer],
		['ModesSection.svelte', modesSection],
		['FaqSection.svelte', faqSection],
		['models/+page.svelte', modelsPage],
		['success/+page.svelte', successPage]
	] as const) {
		assert.equal(source.includes('<enhanced:img'), true, `Expected <enhanced:img in ${name}`);
		assert.equal(source.includes('<img'), false, `Expected no raw <img> in ${name}`);
		assert.equal(source.includes('&enhanced'), true, `Expected enhanced asset import in ${name}`);
	}

	assert.equal(homePage.includes('fetchpriority="high"'), true);
	assert.equal(modesSection.includes('loading="lazy"'), true);
	assert.equal(faqSection.includes('loading="lazy"'), true);

	// Favicon and Open Graph banner remain standard static asset URLs
	assert.equal(layout.includes("import kommaLogo from '#lib/assets/komma-logo.png'"), true);
	assert.equal(layout.includes('<link rel="icon" href={kommaLogo} />'), true);
	assert.equal(layout.includes('https://komma.so/og-banner.png'), true);
});

test('all 12 static routes and static endpoints export prerender = true while /success and /api/* stay dynamic', () => {
	for (const relPath of [...STATIC_PAGE_ROUTE_MODULES, ...STATIC_ENDPOINT_MODULES]) {
		const fileUrl = new URL(relPath, import.meta.url);
		assert.equal(existsSync(fileUrl), true, `Expected ${relPath} to exist`);
		const content = readFileSync(fileUrl, 'utf8');
		assert.equal(
			/export\s+const\s+prerender\s*=\s*true\s*;/.test(content),
			true,
			`Expected export const prerender = true in ${relPath}`
		);
	}

	const vsSlugServer = readFileSync(
		new URL('../src/routes/vs/[slug]/+page.server.ts', import.meta.url),
		'utf8'
	);
	assert.equal(vsSlugServer.includes('export const entries'), true);
	assert.equal(vsSlugServer.includes('COMPARISONS'), true);

	const useCasesSlugServer = readFileSync(
		new URL('../src/routes/use-cases/[slug]/+page.server.ts', import.meta.url),
		'utf8'
	);
	assert.equal(useCasesSlugServer.includes('export const entries'), true);
	assert.equal(useCasesSlugServer.includes('USE_CASES'), true);

	for (const relPath of DYNAMIC_ROUTE_MODULES) {
		const content = readFileSync(new URL(relPath, import.meta.url), 'utf8');
		assert.equal(
			content.includes('prerender = true'),
			false,
			`Expected dynamic route ${relPath} NOT to export prerender = true`
		);
	}
});

test('cloudflare.config.ts configures worker.assets.runWorkerFirst only for negotiated detail routes', () => {
	assert.deepEqual(cloudflareConfig.worker.assets?.runWorkerFirst, [
		'/vs/*',
		'/use-cases/*',
		'/blog/*'
	]);
});

test('_headers configures XML caching, Markdown Content-Type, static Link headers, and non-duplicating detail wildcards', () => {
	const headers = readFileSync(new URL('../_headers', import.meta.url), 'utf8');

	assert.equal(
		headers.includes(
			'/sitemap.xml\n  Content-Type: application/xml; charset=utf-8\n  Cache-Control: public, max-age=3600'
		),
		true,
		'Expected /sitemap.xml Content-Type and Cache-Control in _headers'
	);
	assert.equal(
		headers.includes(
			'/rss.xml\n  Content-Type: application/rss+xml; charset=utf-8\n  Cache-Control: public, max-age=3600'
		),
		true,
		'Expected /rss.xml Content-Type and Cache-Control in _headers'
	);
	assert.equal(
		headers.includes(
			'/llms.txt\n  Content-Type: text/markdown; charset=utf-8\n  Cache-Control: public, max-age=3600'
		),
		true
	);
	assert.equal(
		headers.includes(
			'/llms-full.txt\n  Content-Type: text/markdown; charset=utf-8\n  Cache-Control: public, max-age=3600'
		),
		true
	);

	for (const route of [
		'/',
		'/download',
		'/models',
		'/pricing',
		'/privacy',
		'/security',
		'/support',
		'/terms',
		'/vs',
		'/use-cases',
		'/blog'
	]) {
		assert.equal(
			headers.includes(`${route}\n  Link: ${LLMS_DISCOVERY_LINK_HEADER}`),
			true,
			`Expected Link discovery header in _headers for ${route}`
		);
	}

	for (const wildcardRoute of ['/vs/*', '/use-cases/*', '/blog/*']) {
		assert.equal(
			headers.includes(`${wildcardRoute}\n  Vary: Accept`),
			true,
			`Expected Vary: Accept in _headers for ${wildcardRoute}`
		);
		assert.equal(
			headers.includes(`${wildcardRoute}\n  Link:`),
			false,
			`Wildcard ${wildcardRoute} in _headers must not set generic Link header`
		);
	}
});

test('prerendered build output (when present) emits all static routes and zero Cyrillic fonts', () => {
	const prerenderedPagesDir = new URL('../.svelte-kit/output/prerendered/pages/', import.meta.url);
	if (!existsSync(prerenderedPagesDir)) {
		return;
	}

	const expectedFiles = [
		'index.html',
		'download.html',
		'models.html',
		'pricing.html',
		'privacy.html',
		'security.html',
		'support.html',
		'terms.html',
		'vs.html',
		'use-cases.html',
		'blog.html',
		'rss.xml',
		'sitemap.xml',
		'llms.txt',
		'llms-full.txt',
		...COMPARISONS.map((c) => `vs/${c.slug}.html`),
		...USE_CASES.map((u) => `use-cases/${u.slug}.html`),
		...getPublishedPosts().map((p) => `blog/${p.slug}.html`)
	];

	for (const file of expectedFiles) {
		assert.equal(
			existsSync(new URL(file, prerenderedPagesDir)),
			true,
			`Expected prerendered output file ${file}`
		);
	}

	assert.equal(existsSync(new URL('success.html', prerenderedPagesDir)), false);

	const homeHtml = readFileSync(new URL('index.html', prerenderedPagesDir), 'utf8');
	assert.equal(homeHtml.includes('<picture>'), true);
	assert.equal(homeHtml.includes('type="image/avif"'), true);
	assert.equal(homeHtml.includes('type="image/webp"'), true);
	assert.equal(homeHtml.includes('fetchpriority="high"'), true);
	assert.equal(homeHtml.includes('loading="lazy"'), true);
	assert.equal(homeHtml.includes('cyrillic'), false);
});
