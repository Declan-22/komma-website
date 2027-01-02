import type { BlogPostSummary } from './blogFormat.ts';
import { PLATFORM_MANIFEST } from './kommaSpecs.ts';
import {
	ORGANIZATION_ID,
	SITE_OG_IMAGE_URL,
	SITE_ORIGIN,
	SOFTWARE_ID,
	WEBSITE_ID,
	buildBreadcrumbList,
	buildCollectionPage,
	buildFaqPage,
	buildWebPage,
	serializeJsonLd,
	type AudienceSchema,
	type BreadcrumbItem,
	type ItemListSchema
} from '../seo/structuredData.ts';

export type { BreadcrumbItem };

export interface FaqItem {
	id: string;
	question: string;
	answer: string;
}

export interface PageStructuredDataOptions {
	name: string;
	description: string;
	pathname: string;
	pageType?: 'WebPage' | 'CollectionPage';
	mainEntity?: ItemListSchema | Record<string, unknown>;
	dateModified?: string;
	audience?: AudienceSchema;
}

function buildBlogAuthor(authorName: string) {
	const trimmed = authorName.trim();
	if (trimmed === 'Komma') {
		return { '@id': ORGANIZATION_ID };
	}
	return {
		'@type': 'Organization',
		name: trimmed,
		url: SITE_ORIGIN,
		parentOrganization: { '@id': ORGANIZATION_ID }
	};
}

export { serializeJsonLd };

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
	return buildBreadcrumbList(items);
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
	return buildFaqPage(faqs);
}

export function buildPageStructuredData(
	breadcrumbs: BreadcrumbItem[],
	faqs: FaqItem[],
	page?: PageStructuredDataOptions
) {
	const graph: Array<Record<string, unknown>> = [];

	if (page) {
		const pageOptions = {
			name: page.name,
			description: page.description,
			pathname: page.pathname,
			about: { '@id': SOFTWARE_ID }
		};
		const pageNode =
			page.pageType === 'CollectionPage'
				? buildCollectionPage({
						...pageOptions,
						...(page.mainEntity ? { mainEntity: page.mainEntity } : {})
					})
				: buildWebPage({
						...pageOptions,
						...(page.dateModified ? { dateModified: page.dateModified } : {}),
						...(page.audience ? { audience: page.audience } : {})
					});
		graph.push(pageNode as unknown as Record<string, unknown>);
	}

	graph.push(buildBreadcrumbJsonLd(breadcrumbs) as unknown as Record<string, unknown>);

	if (faqs.length > 0) {
		graph.push(buildFaqJsonLd(faqs) as unknown as Record<string, unknown>);
	}

	return serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': graph
	});
}

export const MODELS_ARTICLE_PUBLISHED_AT = '2026-12-29';
export const MODELS_ARTICLE_MODIFIED_AT = '2026-12-31';

export function buildModelsStructuredData() {
	const canonicalUrl = `${SITE_ORIGIN}/models`;
	return serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'TechArticle',
				headline: 'Komma Local AI Models',
				description:
					`On-device speech recognition, speaker diarization, and note enhancement models supported by Komma on ${PLATFORM_MANIFEST.summary}.`,
				url: canonicalUrl,
				mainEntityOfPage: {
					'@type': 'WebPage',
					'@id': `${canonicalUrl}#webpage`
				},
				image: SITE_OG_IMAGE_URL,
				datePublished: MODELS_ARTICLE_PUBLISHED_AT,
				dateModified: MODELS_ARTICLE_MODIFIED_AT,
				author: { '@id': ORGANIZATION_ID },
				isPartOf: { '@id': WEBSITE_ID },
				publisher: { '@id': ORGANIZATION_ID },
				about: { '@id': SOFTWARE_ID }
			},
			buildBreadcrumbList([
				{ name: 'Home', href: '/' },
				{ name: 'Models', href: '/models' }
			])
		]
	});
}

export function buildBlogIndexStructuredData(
	breadcrumbs: BreadcrumbItem[],
	posts: BlogPostSummary[]
) {
	return serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [
			buildCollectionPage({
				name: 'Blog | Komma Engineering & Local AI Essays',
				description:
					'Engineering essays, local AI model guides, and architecture deep dives from the Komma team.',
				pathname: '/blog',
				mainEntity: {
					'@type': 'Blog',
					name: 'Komma Blog',
					description:
						'Engineering essays, local AI architecture notes, and release updates from the Komma team.',
					url: `${SITE_ORIGIN}/blog`,
					publisher: { '@id': ORGANIZATION_ID },
					blogPost: posts.map((post) => ({
						'@type': 'BlogPosting',
						headline: post.title,
						description: post.description,
						url: `${SITE_ORIGIN}/blog/${post.slug}`,
						datePublished: post.publishedAt,
						dateModified: post.updatedAt,
						author: buildBlogAuthor(post.author)
					}))
				}
			}),
			buildBreadcrumbJsonLd(breadcrumbs)
		]
	});
}

export function buildBlogPostStructuredData(
	post: BlogPostSummary,
	breadcrumbs: BreadcrumbItem[]
) {
	const canonicalUrl = `${SITE_ORIGIN}/blog/${post.slug}`;
	return serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'BlogPosting',
				headline: post.title,
				description: post.description,
				url: canonicalUrl,
				mainEntityOfPage: {
					'@type': 'WebPage',
					'@id': `${canonicalUrl}#webpage`
				},
				image: [post.ogImage],
				datePublished: post.publishedAt,
				dateModified: post.updatedAt,
				author: buildBlogAuthor(post.author),
				publisher: { '@id': ORGANIZATION_ID },
				isPartOf: { '@id': WEBSITE_ID },
				about: { '@id': SOFTWARE_ID },
				...(typeof post.wordCount === 'number' && post.wordCount > 0
					? { wordCount: post.wordCount }
					: {}),
				keywords: post.tags.join(', ')
			},
			buildBreadcrumbJsonLd(breadcrumbs)
		]
	});
}
