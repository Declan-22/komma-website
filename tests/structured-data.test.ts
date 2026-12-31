import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import {
	ORGANIZATION_ID,
	ORGANIZATION_LOGO_URL,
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
	assert.equal(org.logo, ORGANIZATION_LOGO_URL);
	assert.equal(org.logo, 'https://komma.so/komma-logo.png');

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
	assert.equal(base.operatingSystem, 'Windows 10, Windows 11, macOS 13+');
	assert.deepEqual(base.publisher, { '@id': ORGANIZATION_ID });
	assert.deepEqual(base.featureList, [...SOFTWARE_FEATURE_LIST]);
	assert.ok(base.featureList.length > 0);
	assert.equal(base.softwareVersion, undefined);

	const download = buildSoftwareApplication({
		softwareVersion: '0.1.2',
		offers: { description: 'Custom offer description' }
	});
	assert.equal(download.softwareVersion, '0.1.2');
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
		pathname: '/blog'
	});
	assert.equal(collectionPage['@type'], 'CollectionPage');
	assert.equal(collectionPage['@id'], 'https://komma.so/blog#webpage');
	assert.deepEqual(collectionPage.isPartOf, { '@id': WEBSITE_ID });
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
