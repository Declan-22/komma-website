import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { parse as parseYaml } from 'yaml';
import type { BlogPostSummary } from '../src/lib/data/blogFormat.ts';
import {
	HOME_FAQ_ITEMS,
	HOME_FAQ_PRIVACY_SECURITY_SUFFIX,
	getHomeFaqStructuredDataEntries
} from '../src/lib/data/faq.ts';
import { KOMMA_SPECS, PLATFORM_MANIFEST, RELEASE_VERSION } from '../src/lib/data/kommaSpecs.ts';
import {
	MODELS_ARTICLE_MODIFIED_AT,
	MODELS_ARTICLE_PUBLISHED_AT,
	buildBlogIndexStructuredData,
	buildBlogPostStructuredData,
	buildModelsStructuredData,
	buildPageStructuredData
} from '../src/lib/data/seo.ts';
import {
	ORGANIZATION_ID,
	ORGANIZATION_LOGO,
	ORGANIZATION_LOGO_URL,
	SITE_OG_IMAGE_URL,
	SITE_ORIGIN,
	SOFTWARE_FEATURE_LIST,
	SOFTWARE_ID,
	SOFTWARE_OPERATING_SYSTEM,
	SUPPORT_EMAIL,
	WEBSITE_ID,
	buildBreadcrumbList,
	buildCollectionPage,
	buildContactPage,
	buildFaqPage,
	buildItemList,
	buildOrganization,
	buildSiteGraph,
	buildSoftwareApplication,
	buildSupportStructuredData,
	buildWebPage,
	buildWebSite,
	normalizeSiteUrl,
	serializeJsonLd
} from '../src/lib/seo/structuredData.ts';
import { COMPARISONS } from '../src/lib/server/comparisons.ts';
import { USE_CASES } from '../src/lib/server/useCases.ts';

test('static/komma-logo.png exists and matches src/lib/assets/komma-logo.png', () => {
	const staticLogo = new URL('../static/komma-logo.png', import.meta.url);
	const assetLogo = new URL('../src/lib/assets/komma-logo.png', import.meta.url);
	assert.equal(existsSync(staticLogo), true);
	assert.deepEqual(readFileSync(staticLogo), readFileSync(assetLogo));
});

test('static/favicon.ico exists with valid multi-size ICO header', () => {
	const faviconPath = new URL('../static/favicon.ico', import.meta.url);
	assert.equal(existsSync(faviconPath), true, 'Expected static/favicon.ico to exist');
	const bytes = readFileSync(faviconPath);
	assert.ok(bytes.length > 100, 'Expected non-empty favicon.ico');
	// ICO header: 00 00 (reserved), 01 00 (ICO type), count >= 2
	assert.equal(bytes.readUInt16LE(0), 0);
	assert.equal(bytes.readUInt16LE(2), 1);
	assert.ok(bytes.readUInt16LE(4) >= 2, 'Expected multi-size ICO with at least 2 images');
});

test('serializeJsonLd escapes < characters as \\u003c to prevent script tag breakout', () => {
	const serialized = serializeJsonLd({
		name: '</script><script>alert(1)</script>'
	});
	assert.equal(serialized.includes('<'), false);
	assert.equal(serialized.includes('\\u003c/script>'), true);
	assert.deepEqual(JSON.parse(serialized), {
		name: '</script><script>alert(1)</script>'
	});
});

test('normalizeSiteUrl strips trailing slashes except for root path', () => {
	assert.equal(normalizeSiteUrl('/'), `${SITE_ORIGIN}/`);
	assert.equal(normalizeSiteUrl('/security'), `${SITE_ORIGIN}/security`);
	assert.equal(normalizeSiteUrl('/security/'), `${SITE_ORIGIN}/security`);
	assert.equal(normalizeSiteUrl('/privacy///'), `${SITE_ORIGIN}/privacy`);
	assert.equal(normalizeSiteUrl('terms/'), `${SITE_ORIGIN}/terms`);
});

test('buildSiteGraph links Organization, WebSite, and SoftwareApplication with @id, Discord sameAs, and default softwareVersion', () => {
	const graph = buildSiteGraph();
	assert.equal(graph['@context'], 'https://schema.org');
	assert.equal(graph['@graph'].length, 3);
	assert.deepEqual(
		graph['@graph'].map((node) => node['@type']),
		['Organization', 'WebSite', 'SoftwareApplication']
	);

	const org = buildOrganization();
	assert.equal(org['@type'], 'Organization');
	assert.equal(org['@id'], ORGANIZATION_ID);
	assert.equal(org.email, SUPPORT_EMAIL);
	assert.deepEqual(org.logo, ORGANIZATION_LOGO);
	assert.deepEqual(org.logo, {
		'@type': 'ImageObject',
		url: ORGANIZATION_LOGO_URL,
		width: 1015,
		height: 1015
	});
	assert.equal(org.logo.url, 'https://komma.so/komma-logo.png');
	assert.deepEqual(org.contactPoint, {
		'@type': 'ContactPoint',
		contactType: 'customer support',
		email: SUPPORT_EMAIL,
		url: `${SITE_ORIGIN}/support`,
		availableLanguage: 'English'
	});
	assert.deepEqual(org.sameAs, ['https://x.com/komma_so', 'https://discord.gg/4KpVJ7TFXc']);

	const website = buildWebSite();
	assert.equal(website['@type'], 'WebSite');
	assert.equal(website['@id'], WEBSITE_ID);
	assert.deepEqual(website.publisher, { '@id': ORGANIZATION_ID });

	const software = graph['@graph'][2];
	assert.equal(software['@id'], SOFTWARE_ID);
	assert.equal(software.softwareVersion, RELEASE_VERSION);
});

test('buildSoftwareApplication uses consistent @id, operatingSystem, publisher, featureList, default softwareVersion, and supports route overrides', () => {
	const base = buildSoftwareApplication();
	assert.equal(base['@type'], 'SoftwareApplication');
	assert.equal(base['@id'], SOFTWARE_ID);
	assert.equal(base.operatingSystem, SOFTWARE_OPERATING_SYSTEM);
	assert.equal(base.operatingSystem, PLATFORM_MANIFEST.operatingSystemSchema);
	assert.equal(base.operatingSystem, 'Windows 10, Windows 11, macOS 13+ (Apple Silicon), Linux');
	assert.equal(base.image, SITE_OG_IMAGE_URL);
	assert.equal(base.screenshot, SITE_OG_IMAGE_URL);
	assert.equal(base.softwareRequirements, PLATFORM_MANIFEST.platforms);
	assert.equal(base.memoryRequirements, PLATFORM_MANIFEST.windows.memory);
	assert.equal(base.storageRequirements, `${PLATFORM_MANIFEST.windows.storage} disk space`);
	assert.equal(base.description.includes('Linux'), true);
	assert.deepEqual(base.publisher, { '@id': ORGANIZATION_ID });
	assert.deepEqual(base.featureList, [...SOFTWARE_FEATURE_LIST]);
	assert.ok(base.featureList.length > 0);
	assert.equal(base.softwareVersion, RELEASE_VERSION);
	assert.equal(Array.isArray(base.offers), true);
	assert.equal(base.offers.length, 2);
	assert.deepEqual(base.offers[0], {
		'@type': 'Offer',
		name: 'Komma One-Time License',
		price: '39',
		priceCurrency: 'USD',
		availability: 'https://schema.org/InStock',
		url: `${SITE_ORIGIN}/pricing`,
		description: KOMMA_SPECS.priceDetail
	});
	assert.deepEqual(base.offers[1], {
		'@type': 'Offer',
		name: 'Komma 7-Day Free Trial',
		price: '0',
		priceCurrency: 'USD',
		availability: 'https://schema.org/InStock',
		url: `${SITE_ORIGIN}/download`,
		description: KOMMA_SPECS.trial
	});

	const custom = buildSoftwareApplication({
		softwareVersion: '0.2.0',
		offers: { description: 'Custom offer description' }
	});
	assert.equal(custom.softwareVersion, '0.2.0');
	assert.equal(custom.offers.length, 2);
	assert.equal(custom.offers[0].price, '39');
	assert.equal(custom.offers[0].description, 'Custom offer description');
	assert.equal(custom.offers[1].price, '0');
	assert.equal(custom.offers[1].url, `${SITE_ORIGIN}/download`);
});

test('buildItemList produces Schema.org ItemList with numberOfItems and normalized 1-based ListItem URLs', () => {
	const list = buildItemList([
		{ name: 'Komma vs Otter.ai', href: '/vs/otter/' },
		{ name: 'Komma vs Granola', href: '/vs/granola' }
	]);
	assert.equal(list['@type'], 'ItemList');
	assert.equal(list.numberOfItems, 2);
	assert.deepEqual(list.itemListElement, [
		{
			'@type': 'ListItem',
			position: 1,
			name: 'Komma vs Otter.ai',
			url: 'https://komma.so/vs/otter'
		},
		{
			'@type': 'ListItem',
			position: 2,
			name: 'Komma vs Granola',
			url: 'https://komma.so/vs/granola'
		}
	]);
});

test('buildBreadcrumbList normalizes breadcrumb URLs without trailing slashes', () => {
	const breadcrumbs = buildBreadcrumbList([
		{ name: 'Home', href: '/' },
		{ name: 'Security', href: '/security/' }
	]);
	assert.equal(breadcrumbs['@type'], 'BreadcrumbList');
	assert.deepEqual(breadcrumbs.itemListElement, [
		{
			'@type': 'ListItem',
			position: 1,
			name: 'Home',
			item: 'https://komma.so/'
		},
		{
			'@type': 'ListItem',
			position: 2,
			name: 'Security',
			item: 'https://komma.so/security'
		}
	]);
});

test('buildWebPage and buildCollectionPage link to #website with normalized URLs', () => {
	const webPage = buildWebPage({
		name: 'Privacy Policy | Komma',
		description: 'Privacy overview',
		pathname: '/privacy/',
		dateModified: '2026-12-31',
		audience: {
			'@type': 'Audience',
			audienceType: 'Lawyers & Legal Teams'
		}
	});
	assert.equal(webPage['@type'], 'WebPage');
	assert.equal(webPage['@id'], 'https://komma.so/privacy#webpage');
	assert.equal(webPage.url, 'https://komma.so/privacy');
	assert.deepEqual(webPage.isPartOf, { '@id': WEBSITE_ID });
	assert.equal(webPage.dateModified, '2026-12-31');
	assert.deepEqual(webPage.audience, {
		'@type': 'Audience',
		audienceType: 'Lawyers & Legal Teams'
	});

	const collectionPage = buildCollectionPage({
		name: 'Blog | Komma',
		description: 'Engineering essays',
		pathname: '/blog',
		about: { '@id': SOFTWARE_ID }
	});
	assert.equal(collectionPage['@type'], 'CollectionPage');
	assert.equal(collectionPage['@id'], 'https://komma.so/blog#webpage');
	assert.deepEqual(collectionPage.isPartOf, { '@id': WEBSITE_ID });
	assert.deepEqual(collectionPage.about, { '@id': SOFTWARE_ID });
});

test('buildContactPage and buildSupportStructuredData include support@komma.so and optional FAQPage', () => {
	const contact = buildContactPage({
		name: 'Support | Komma',
		description: 'Support page',
		pathname: '/support'
	});
	assert.equal(contact['@type'], 'ContactPage');
	assert.deepEqual(contact.isPartOf, { '@id': WEBSITE_ID });
	assert.equal(contact.mainEntity['@id'], ORGANIZATION_ID);
	assert.equal(contact.mainEntity.contactPoint.email, 'support@komma.so');

	const withoutFaqs = JSON.parse(
		buildSupportStructuredData({
			name: 'Support | Komma',
			description: 'Support page'
		})
	);
	assert.deepEqual(
		withoutFaqs['@graph'].map((node: { '@type': string }) => node['@type']),
		['ContactPage', 'BreadcrumbList']
	);

	const withFaqs = JSON.parse(
		buildSupportStructuredData({
			name: 'Support | Komma',
			description: 'Support page',
			faqs: [{ question: 'Need help?', answer: 'Email support@komma.so.' }]
		})
	);
	assert.deepEqual(
		withFaqs['@graph'].map((node: { '@type': string }) => node['@type']),
		['ContactPage', 'BreadcrumbList', 'FAQPage']
	);
	assert.deepEqual(
		withFaqs['@graph'][2],
		buildFaqPage([{ question: 'Need help?', answer: 'Email support@komma.so.' }])
	);
});

test('getHomeFaqStructuredDataEntries matches HOME_FAQ_ITEMS and appends plain-text privacy/security sentence for storage', () => {
	const entries = getHomeFaqStructuredDataEntries();
	assert.equal(entries.length, HOME_FAQ_ITEMS.length);

	for (let i = 0; i < HOME_FAQ_ITEMS.length; i++) {
		const source = HOME_FAQ_ITEMS[i];
		const entry = entries[i];
		assert.equal(entry.question, source.question);
		assert.equal(/<[^>]+>/.test(entry.answer), false, 'FAQ JSON-LD answer must not contain HTML tags');
		if (source.links) {
			assert.equal(entry.answer, `${source.answer} ${HOME_FAQ_PRIVACY_SECURITY_SUFFIX}`);
		} else {
			assert.equal(entry.answer, source.answer);
		}
	}

	const faqSchema = buildFaqPage(entries);
	const storageQuestion = faqSchema.mainEntity.find(
		(q) => q.name === 'Where are my audio, transcripts, and notes stored?'
	);
	assert.ok(storageQuestion);
	assert.equal(
		storageQuestion.acceptedAnswer.text.endsWith(HOME_FAQ_PRIVACY_SECURITY_SUFFIX),
		true
	);
});

test('buildPageStructuredData links WebPage and CollectionPage nodes to WEBSITE_ID and SOFTWARE_ID, forwards mainEntity, and omits empty FAQPage', () => {
	const breadcrumbs = [
		{ name: 'Home', href: '/' },
		{ name: 'Comparisons', href: '/vs' }
	];
	const faqs = [{ id: 'f1', question: 'Is Komma offline?', answer: 'Yes, 100% local.' }];
	const mainEntity = buildItemList([{ name: 'Komma vs Otter.ai', href: '/vs/otter' }]);

	const collectionGraph = JSON.parse(
		buildPageStructuredData(breadcrumbs, faqs, {
			name: 'Comparisons | Komma',
			description: 'Compare Komma with cloud tools.',
			pathname: '/vs',
			pageType: 'CollectionPage',
			mainEntity
		})
	);
	assert.deepEqual(
		collectionGraph['@graph'].map((node: { '@type': string }) => node['@type']),
		['CollectionPage', 'BreadcrumbList', 'FAQPage']
	);
	assert.equal(collectionGraph['@graph'][0]['@id'], 'https://komma.so/vs#webpage');
	assert.deepEqual(collectionGraph['@graph'][0].isPartOf, { '@id': WEBSITE_ID });
	assert.deepEqual(collectionGraph['@graph'][0].about, { '@id': SOFTWARE_ID });
	assert.deepEqual(collectionGraph['@graph'][0].mainEntity, mainEntity);

	const webPageGraph = JSON.parse(
		buildPageStructuredData(
			[...breadcrumbs, { name: 'Komma vs Otter.ai', href: '/vs/otter' }],
			[],
			{
				name: 'Komma vs Otter.ai',
				description: 'Local alternative to Otter.ai.',
				pathname: '/vs/otter',
				pageType: 'WebPage',
				dateModified: '2026-12-30',
				audience: {
					'@type': 'Audience',
					audienceType: 'Lawyers & Legal Teams'
				}
			}
		)
	);
	assert.deepEqual(
		webPageGraph['@graph'].map((node: { '@type': string }) => node['@type']),
		['WebPage', 'BreadcrumbList']
	);
	assert.equal(webPageGraph['@graph'][0]['@id'], 'https://komma.so/vs/otter#webpage');
	assert.deepEqual(webPageGraph['@graph'][0].isPartOf, { '@id': WEBSITE_ID });
	assert.deepEqual(webPageGraph['@graph'][0].about, { '@id': SOFTWARE_ID });
	assert.equal(webPageGraph['@graph'][0].dateModified, '2026-12-30');
	assert.deepEqual(webPageGraph['@graph'][0].audience, {
		'@type': 'Audience',
		audienceType: 'Lawyers & Legal Teams'
	});
});

test('buildBlogPostStructuredData and buildBlogIndexStructuredData avoid #organization author collisions and emit BlogPosting metadata', () => {
	const editorialPost: BlogPostSummary = {
		slug: 'local-transcription-models',
		title: 'Local Transcription Models',
		description: 'Comparing local transcription models.',
		publishedAt: '2026-12-22',
		updatedAt: '2026-12-23',
		author: 'Komma ML & Benchmarks Editorial',
		tags: ['local-ai', 'transcription'],
		draft: false,
		ogImage: SITE_OG_IMAGE_URL,
		readingTimeMinutes: 5,
		readingTimeLabel: '5 min read',
		wordCount: 1120
	};
	const kommaAuthoredPost: BlogPostSummary = {
		...editorialPost,
		slug: 'komma-release-notes',
		title: 'Komma Release Notes',
		author: 'Komma',
		wordCount: 0
	};
	const breadcrumbs = [
		{ name: 'Home', href: '/' },
		{ name: 'Blog', href: '/blog' },
		{ name: editorialPost.title, href: `/blog/${editorialPost.slug}` }
	];

	const postGraph = JSON.parse(buildBlogPostStructuredData(editorialPost, breadcrumbs));
	const blogPosting = postGraph['@graph'][0];
	assert.equal(blogPosting['@type'], 'BlogPosting');
	assert.deepEqual(blogPosting.author, {
		'@type': 'Organization',
		name: 'Komma ML & Benchmarks Editorial',
		url: SITE_ORIGIN,
		parentOrganization: { '@id': ORGANIZATION_ID }
	});
	assert.equal('@id' in blogPosting.author, false);
	assert.deepEqual(blogPosting.publisher, { '@id': ORGANIZATION_ID });
	assert.deepEqual(blogPosting.isPartOf, { '@id': WEBSITE_ID });
	assert.deepEqual(blogPosting.about, { '@id': SOFTWARE_ID });
	assert.deepEqual(blogPosting.mainEntityOfPage, {
		'@type': 'WebPage',
		'@id': `https://komma.so/blog/${editorialPost.slug}#webpage`
	});
	assert.equal(blogPosting.wordCount, 1120);

	const kommaPostGraph = JSON.parse(buildBlogPostStructuredData(kommaAuthoredPost, breadcrumbs));
	const kommaPosting = kommaPostGraph['@graph'][0];
	assert.deepEqual(kommaPosting.author, { '@id': ORGANIZATION_ID });
	assert.equal('wordCount' in kommaPosting, false);

	const indexGraph = JSON.parse(
		buildBlogIndexStructuredData(breadcrumbs.slice(0, 2), [editorialPost, kommaAuthoredPost])
	);
	const blogNode = indexGraph['@graph'][0].mainEntity;
	assert.deepEqual(blogNode.publisher, { '@id': ORGANIZATION_ID });
	assert.deepEqual(blogNode.blogPost[0].author, blogPosting.author);
	assert.deepEqual(blogNode.blogPost[1].author, { '@id': ORGANIZATION_ID });
});

test('buildModelsStructuredData emits complete TechArticle Rich Results fields and static/og-banner.png exists', () => {
	const staticOgBanner = new URL('../static/og-banner.png', import.meta.url);
	assert.equal(existsSync(staticOgBanner), true);

	const graph = JSON.parse(buildModelsStructuredData());
	assert.equal(graph['@context'], 'https://schema.org');
	assert.deepEqual(
		graph['@graph'].map((node: { '@type': string }) => node['@type']),
		['TechArticle', 'BreadcrumbList']
	);

	const article = graph['@graph'][0];
	assert.equal(article.headline, 'Komma Local AI Models');
	assert.equal(article.url, 'https://komma.so/models');
	assert.equal(article.image, SITE_OG_IMAGE_URL);
	assert.equal(article.image, 'https://komma.so/og-banner.png');
	assert.deepEqual(article.author, { '@id': ORGANIZATION_ID });
	assert.deepEqual(article.publisher, { '@id': ORGANIZATION_ID });
	assert.deepEqual(article.isPartOf, { '@id': WEBSITE_ID });
	assert.equal(article.datePublished, MODELS_ARTICLE_PUBLISHED_AT);
	assert.equal(article.dateModified, MODELS_ARTICLE_MODIFIED_AT);
	assert.deepEqual(article.mainEntityOfPage, {
		'@type': 'WebPage',
		'@id': 'https://komma.so/models#webpage'
	});
	assert.deepEqual(article.about, { '@id': SOFTWARE_ID });
});

const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

function loadPublishedBlogPostsFromDisk(): BlogPostSummary[] {
	const blogDir = new URL('../src/content/blog/', import.meta.url);
	const files = readdirSync(blogDir).filter((file) => file.endsWith('.md'));

	return files
		.map((file): BlogPostSummary => {
			const raw = readFileSync(new URL(file, blogDir), 'utf8');
			const match = raw.match(FRONTMATTER_REGEX);
			assert.ok(match, `Missing frontmatter in ${file}`);
			const fm = parseYaml(match[1]) as Record<string, unknown>;
			const plainText = match[2]
				.replace(/```[\s\S]*?```/g, ' ')
				.replace(/`[^`]*`/g, ' ')
				.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
				.replace(/[#>*_~|-]+/g, ' ')
				.trim();
			const wordCount = plainText ? plainText.split(/\s+/).length : 0;
			const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 220));

			return {
				title: String(fm.title),
				slug: String(fm.slug),
				description: String(fm.description),
				publishedAt: String(fm.publishedAt),
				updatedAt: String(fm.updatedAt),
				author: String(fm.author),
				tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
				draft: Boolean(fm.draft),
				ogImage: fm.ogImage ? String(fm.ogImage) : SITE_OG_IMAGE_URL,
				readingTimeMinutes,
				readingTimeLabel: `${readingTimeMinutes} min read`,
				wordCount
			};
		})
		.filter((post) => !post.draft);
}

function assertMergedGraphIntegrity(routeLabel: string, routeGraphNodes: Array<Record<string, unknown>>) {
	const siteNodes = buildSiteGraph()['@graph'];
	const mergedNodes = [...siteNodes, ...routeGraphNodes];

	const definedIds = new Set<string>();
	const referencedHashIds = new Set<string>();
	const namesById = new Map<string, Set<string>>();
	let softwareDefinitionCount = 0;

	function walk(value: unknown) {
		if (Array.isArray(value)) {
			for (const item of value) {
				walk(item);
			}
			return;
		}
		if (!value || typeof value !== 'object') {
			return;
		}

		const record = value as Record<string, unknown>;
		const keys = Object.keys(record);
		const id = typeof record['@id'] === 'string' ? record['@id'] : undefined;

		if (id) {
			const isPureRef = keys.length === 1 && keys[0] === '@id';
			if (isPureRef) {
				if (id.includes('#')) {
					referencedHashIds.add(id);
				}
			} else {
				definedIds.add(id);
				if (id === SOFTWARE_ID && record['@type'] === 'SoftwareApplication') {
					softwareDefinitionCount++;
				}
				if (typeof record.name === 'string') {
					const seen = namesById.get(id) ?? new Set<string>();
					seen.add(record.name);
					namesById.set(id, seen);
				}
			}
		}

		for (const child of Object.values(record)) {
			walk(child);
		}
	}

	walk(mergedNodes);

	for (const refId of referencedHashIds) {
		assert.equal(
			definedIds.has(refId),
			true,
			`Route ${routeLabel} has unresolved @id reference: ${refId}`
		);
	}

	for (const [id, names] of namesById.entries()) {
		assert.equal(
			names.size,
			1,
			`Route ${routeLabel} has conflicting names for ${id}: ${[...names].join(', ')}`
		);
	}

	assert.equal(
		softwareDefinitionCount,
		1,
		`Route ${routeLabel} must define exactly one canonical ${SOFTWARE_ID} node, found ${softwareDefinitionCount}`
	);
}

test('merged site + route JSON-LD graphs have zero unresolved # @id refs, zero name collisions, and complete metadata across all routes', () => {
	const publishedPosts = loadPublishedBlogPostsFromDisk();
	assert.ok(publishedPosts.length > 0);

	// Verify site graph baseline fields
	const siteGraph = buildSiteGraph()['@graph'];
	const orgNode = siteGraph.find((node) => node['@id'] === ORGANIZATION_ID);
	const softwareNode = siteGraph.find((node) => node['@id'] === SOFTWARE_ID);
	assert.ok(orgNode);
	assert.ok(softwareNode);
	assert.equal(
		(orgNode.sameAs as string[]).includes('https://discord.gg/4KpVJ7TFXc'),
		true,
		'Organization.sameAs must include Discord URL'
	);
	assert.equal(softwareNode.softwareVersion, RELEASE_VERSION);

	// Verify /, /pricing, /download route templates do not emit duplicate SoftwareApplication nodes
	for (const relPath of [
		'../src/routes/+page.svelte',
		'../src/routes/pricing/+page.svelte',
		'../src/routes/download/+page.svelte'
	]) {
		const source = readFileSync(new URL(relPath, import.meta.url), 'utf8');
		assert.equal(
			source.includes('buildSoftwareApplication'),
			false,
			`${relPath} must not emit a duplicate buildSoftwareApplication() node alongside +layout.svelte`
		);
	}

	// Home route
	assertMergedGraphIntegrity('/', [
		buildBreadcrumbList([{ name: 'Home', href: '/' }]) as unknown as Record<string, unknown>,
		buildFaqPage(getHomeFaqStructuredDataEntries(HOME_FAQ_ITEMS)) as unknown as Record<string, unknown>
	]);

	// Pricing route
	assertMergedGraphIntegrity('/pricing', [
		buildWebPage({
			name: 'Pricing | Komma',
			description: 'Pricing overview',
			pathname: '/pricing',
			about: { '@id': SOFTWARE_ID }
		}) as unknown as Record<string, unknown>,
		buildBreadcrumbList([
			{ name: 'Home', href: '/' },
			{ name: 'Pricing', href: '/pricing' }
		]) as unknown as Record<string, unknown>
	]);

	// Download route
	assertMergedGraphIntegrity('/download', [
		buildWebPage({
			name: 'Download | Komma',
			description: 'Download Komma',
			pathname: '/download',
			about: { '@id': SOFTWARE_ID }
		}) as unknown as Record<string, unknown>,
		buildBreadcrumbList([
			{ name: 'Home', href: '/' },
			{ name: 'Download', href: '/download' }
		]) as unknown as Record<string, unknown>
	]);

	// Models route
	assertMergedGraphIntegrity('/models', JSON.parse(buildModelsStructuredData())['@graph']);

	// Support route
	assertMergedGraphIntegrity(
		'/support',
		JSON.parse(
			buildSupportStructuredData({
				name: 'Support | Komma',
				description: 'Support page',
				pathname: '/support',
				email: 'support@komma.so'
			})
		)['@graph']
	);

	// /vs hub and detail routes
	const vsHubGraph = JSON.parse(
		buildPageStructuredData(
			[
				{ name: 'Home', href: '/' },
				{ name: 'Comparisons', href: '/vs' }
			],
			[],
			{
				name: 'Comparisons | Komma',
				description: 'Compare Komma with cloud tools.',
				pathname: '/vs',
				pageType: 'CollectionPage',
				mainEntity: buildItemList(
					COMPARISONS.map((item) => ({
						name: item.headline,
						href: `/vs/${item.slug}`
					}))
				)
			}
		)
	)['@graph'];
	assertMergedGraphIntegrity('/vs', vsHubGraph);
	assert.equal(vsHubGraph[0].mainEntity['@type'], 'ItemList');
	assert.equal(vsHubGraph[0].mainEntity.numberOfItems, COMPARISONS.length);
	assert.equal(vsHubGraph[0].mainEntity.itemListElement.length, COMPARISONS.length);

	for (const item of COMPARISONS) {
		const detailGraph = JSON.parse(
			buildPageStructuredData(
				[
					{ name: 'Home', href: '/' },
					{ name: 'Comparisons', href: '/vs' },
					{ name: item.headline, href: `/vs/${item.slug}` }
				],
				[],
				{
					name: item.metaTitle,
					description: item.metaDescription,
					pathname: `/vs/${item.slug}`,
					pageType: 'WebPage',
					dateModified: item.verifiedAt
				}
			)
		)['@graph'];
		assertMergedGraphIntegrity(`/vs/${item.slug}`, detailGraph);
		assert.equal(detailGraph[0].dateModified, item.verifiedAt);
	}

	// /use-cases hub and detail routes
	const useCasesHubGraph = JSON.parse(
		buildPageStructuredData(
			[
				{ name: 'Home', href: '/' },
				{ name: 'Use Cases', href: '/use-cases' }
			],
			[],
			{
				name: 'Use Cases | Komma',
				description: 'Workflows by role.',
				pathname: '/use-cases',
				pageType: 'CollectionPage',
				mainEntity: buildItemList(
					USE_CASES.map((item) => ({
						name: item.role,
						href: `/use-cases/${item.slug}`
					}))
				)
			}
		)
	)['@graph'];
	assertMergedGraphIntegrity('/use-cases', useCasesHubGraph);
	assert.equal(useCasesHubGraph[0].mainEntity['@type'], 'ItemList');
	assert.equal(useCasesHubGraph[0].mainEntity.numberOfItems, USE_CASES.length);
	assert.equal(useCasesHubGraph[0].mainEntity.itemListElement.length, USE_CASES.length);

	for (const item of USE_CASES) {
		const detailGraph = JSON.parse(
			buildPageStructuredData(
				[
					{ name: 'Home', href: '/' },
					{ name: 'Use Cases', href: '/use-cases' },
					{ name: item.role, href: `/use-cases/${item.slug}` }
				],
				[],
				{
					name: item.metaTitle,
					description: item.metaDescription,
					pathname: `/use-cases/${item.slug}`,
					pageType: 'WebPage',
					dateModified: item.verifiedAt,
					audience: {
						'@type': 'Audience',
						audienceType: item.role
					}
				}
			)
		)['@graph'];
		assertMergedGraphIntegrity(`/use-cases/${item.slug}`, detailGraph);
		assert.equal(detailGraph[0].dateModified, item.verifiedAt);
		assert.deepEqual(detailGraph[0].audience, {
			'@type': 'Audience',
			audienceType: item.role
		});
	}

	// /blog index route with all real published posts
	const blogIndexGraph = JSON.parse(
		buildBlogIndexStructuredData(
			[
				{ name: 'Home', href: '/' },
				{ name: 'Blog', href: '/blog' }
			],
			publishedPosts
		)
	)['@graph'];
	assertMergedGraphIntegrity('/blog', blogIndexGraph);

	// /blog/[slug] routes with all real published posts
	for (const post of publishedPosts) {
		const postGraph = JSON.parse(
			buildBlogPostStructuredData(post, [
				{ name: 'Home', href: '/' },
				{ name: 'Blog', href: '/blog' },
				{ name: post.title, href: `/blog/${post.slug}` }
			])
		)['@graph'];
		assertMergedGraphIntegrity(`/blog/${post.slug}`, postGraph);

		const posting = postGraph[0];
		assert.deepEqual(posting.isPartOf, { '@id': WEBSITE_ID });
		assert.deepEqual(posting.about, { '@id': SOFTWARE_ID });
		assert.ok(
			typeof posting.wordCount === 'number' && posting.wordCount > 0,
			`Expected positive wordCount on /blog/${post.slug}`
		);
	}
});
