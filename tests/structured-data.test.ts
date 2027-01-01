import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import {
	HOME_FAQ_ITEMS,
	HOME_FAQ_PRIVACY_SECURITY_SUFFIX,
	getHomeFaqStructuredDataEntries
} from '../src/lib/data/faq.ts';
import { PLATFORM_MANIFEST, RELEASE_VERSION } from '../src/lib/data/kommaSpecs.ts';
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
	WEBSITE_ID,
	buildBreadcrumbList,
	buildCollectionPage,
	buildContactPage,
	buildFaqPage,
	buildOrganization,
	buildSiteGraph,
	buildSoftwareApplication,
	buildSupportStructuredData,
	buildWebPage,
	buildWebSite,
	normalizeSiteUrl,
	serializeJsonLd
} from '../src/lib/seo/structuredData.ts';

test('static/komma-logo.png exists and matches src/lib/assets/komma-logo.png', () => {
	const staticLogo = new URL('../static/komma-logo.png', import.meta.url);
	const assetLogo = new URL('../src/lib/assets/komma-logo.png', import.meta.url);
	assert.equal(existsSync(staticLogo), true);
	assert.deepEqual(readFileSync(staticLogo), readFileSync(assetLogo));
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

test('buildSiteGraph links Organization and WebSite with @id and public brand mark logo', () => {
	const graph = buildSiteGraph();
	assert.equal(graph['@context'], 'https://schema.org');
	assert.equal(graph['@graph'].length, 2);

	const org = buildOrganization();
	assert.equal(org['@type'], 'Organization');
	assert.equal(org['@id'], ORGANIZATION_ID);
	assert.deepEqual(org.logo, ORGANIZATION_LOGO);
	assert.deepEqual(org.logo, {
		'@type': 'ImageObject',
		url: ORGANIZATION_LOGO_URL
	});
	assert.equal(org.logo.url, 'https://komma.so/komma-logo.png');

	const website = buildWebSite();
	assert.equal(website['@type'], 'WebSite');
	assert.equal(website['@id'], WEBSITE_ID);
	assert.deepEqual(website.publisher, { '@id': ORGANIZATION_ID });
});

test('buildSoftwareApplication uses consistent @id, operatingSystem, publisher, featureList, and supports route overrides', () => {
	const base = buildSoftwareApplication();
	assert.equal(base['@type'], 'SoftwareApplication');
	assert.equal(base['@id'], SOFTWARE_ID);
	assert.equal(base.operatingSystem, SOFTWARE_OPERATING_SYSTEM);
	assert.equal(base.operatingSystem, PLATFORM_MANIFEST.operatingSystemSchema);
	assert.equal(base.operatingSystem, 'Windows 10, Windows 11, macOS 13+ (Apple Silicon), Linux');
	assert.equal(base.description.includes('Linux'), true);
	assert.deepEqual(base.publisher, { '@id': ORGANIZATION_ID });
	assert.deepEqual(base.featureList, [...SOFTWARE_FEATURE_LIST]);
	assert.ok(base.featureList.length > 0);
	assert.equal(base.softwareVersion, undefined);

	const download = buildSoftwareApplication({
		softwareVersion: RELEASE_VERSION,
		offers: { description: 'Custom offer description' }
	});
	assert.equal(download.softwareVersion, RELEASE_VERSION);
	assert.equal(download.offers.price, '39');
	assert.equal(download.offers.description, 'Custom offer description');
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
		pathname: '/privacy/'
	});
	assert.equal(webPage['@type'], 'WebPage');
	assert.equal(webPage['@id'], 'https://komma.so/privacy#webpage');
	assert.equal(webPage.url, 'https://komma.so/privacy');
	assert.deepEqual(webPage.isPartOf, { '@id': WEBSITE_ID });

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

test('buildPageStructuredData links WebPage and CollectionPage nodes to WEBSITE_ID and SOFTWARE_ID and omits empty FAQPage', () => {
	const breadcrumbs = [
		{ name: 'Home', href: '/' },
		{ name: 'Comparisons', href: '/vs' }
	];
	const faqs = [{ id: 'f1', question: 'Is Komma offline?', answer: 'Yes, 100% local.' }];

	const collectionGraph = JSON.parse(
		buildPageStructuredData(breadcrumbs, faqs, {
			name: 'Comparisons | Komma',
			description: 'Compare Komma with cloud tools.',
			pathname: '/vs',
			pageType: 'CollectionPage'
		})
	);
	assert.deepEqual(
		collectionGraph['@graph'].map((node: { '@type': string }) => node['@type']),
		['CollectionPage', 'BreadcrumbList', 'FAQPage']
	);
	assert.equal(collectionGraph['@graph'][0]['@id'], 'https://komma.so/vs#webpage');
	assert.deepEqual(collectionGraph['@graph'][0].isPartOf, { '@id': WEBSITE_ID });
	assert.deepEqual(collectionGraph['@graph'][0].about, { '@id': SOFTWARE_ID });

	const webPageGraph = JSON.parse(
		buildPageStructuredData(
			[...breadcrumbs, { name: 'Komma vs Otter.ai', href: '/vs/otter' }],
			[],
			{
				name: 'Komma vs Otter.ai',
				description: 'Local alternative to Otter.ai.',
				pathname: '/vs/otter',
				pageType: 'WebPage'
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
});

test('buildBlogPostStructuredData and buildBlogIndexStructuredData share Organization @id and ImageObject logo', () => {
	const samplePost = {
		slug: 'local-transcription-models',
		title: 'Local Transcription Models',
		description: 'Comparing local transcription models.',
		publishedAt: '2026-12-22',
		updatedAt: '2026-12-23',
		author: 'Komma Team',
		tags: ['local-ai', 'transcription'],
		ogImage: SITE_OG_IMAGE_URL,
		readingTimeMinutes: 5,
		readingTimeLabel: '5 min read'
	};
	const breadcrumbs = [
		{ name: 'Home', href: '/' },
		{ name: 'Blog', href: '/blog' },
		{ name: samplePost.title, href: `/blog/${samplePost.slug}` }
	];

	const postGraph = JSON.parse(buildBlogPostStructuredData(samplePost, breadcrumbs));
	const blogPosting = postGraph['@graph'][0];
	assert.equal(blogPosting['@type'], 'BlogPosting');
	assert.deepEqual(blogPosting.author, {
		'@type': 'Organization',
		'@id': ORGANIZATION_ID,
		name: 'Komma Team',
		url: SITE_ORIGIN
	});
	assert.deepEqual(blogPosting.publisher.logo, ORGANIZATION_LOGO);

	const indexGraph = JSON.parse(buildBlogIndexStructuredData(breadcrumbs.slice(0, 2), [samplePost]));
	const blogNode = indexGraph['@graph'][0].mainEntity;
	assert.deepEqual(blogNode.publisher.logo, ORGANIZATION_LOGO);
	assert.deepEqual(blogNode.blogPost[0].author, blogPosting.author);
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
		'@id': 'https://komma.so/models'
	});
	assert.equal(article.about['@id'], SOFTWARE_ID);
});
