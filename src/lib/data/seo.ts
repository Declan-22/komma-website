import type { BlogPostSummary } from './blogFormat.js';
import {
	ORGANIZATION_ID,
	ORGANIZATION_LOGO_URL,
	SITE_ORIGIN,
	buildBreadcrumbList,
	buildCollectionPage,
	buildFaqPage,
	serializeJsonLd,
	type BreadcrumbItem
} from '../seo/structuredData.js';

export type { BreadcrumbItem };

export interface FaqItem {
	id: string;
	question: string;
	answer: string;
}

const KOMMA_PUBLISHER = {
	'@type': 'Organization',
	'@id': ORGANIZATION_ID,
	name: 'Komma',
	url: SITE_ORIGIN,
	logo: {
		'@type': 'ImageObject',
		url: ORGANIZATION_LOGO_URL
	}
};

export { serializeJsonLd };

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
	return buildBreadcrumbList(items);
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
	return buildFaqPage(faqs);
}

export function buildPageStructuredData(breadcrumbs: BreadcrumbItem[], faqs: FaqItem[]) {
	return serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [buildBreadcrumbJsonLd(breadcrumbs), buildFaqJsonLd(faqs)]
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
					publisher: KOMMA_PUBLISHER,
					blogPost: posts.map((post) => ({
						'@type': 'BlogPosting',
						headline: post.title,
						description: post.description,
						url: `${SITE_ORIGIN}/blog/${post.slug}`,
						datePublished: post.publishedAt,
						dateModified: post.updatedAt,
						author: {
							'@type': 'Organization',
							'@id': ORGANIZATION_ID,
							name: post.author,
							url: SITE_ORIGIN
						}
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
					'@id': canonicalUrl
				},
				image: [post.ogImage],
				datePublished: post.publishedAt,
				dateModified: post.updatedAt,
				author: {
					'@type': 'Organization',
					name: post.author,
					url: SITE_ORIGIN
				},
				publisher: KOMMA_PUBLISHER,
				keywords: post.tags.join(', ')
			},
			buildBreadcrumbJsonLd(breadcrumbs)
		]
	});
}
