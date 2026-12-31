import type { BlogPostSummary } from './blogFormat.js';

export interface FaqItem {
	id: string;
	question: string;
	answer: string;
}

export interface BreadcrumbItem {
	name: string;
	href: string;
}

const SITE_ORIGIN = 'https://komma.so';

const KOMMA_PUBLISHER = {
	'@type': 'Organization',
	name: 'Komma',
	url: SITE_ORIGIN,
	logo: {
		'@type': 'ImageObject',
		url: `${SITE_ORIGIN}/og-banner.png`
	}
};

export function serializeJsonLd(data: unknown): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: `${SITE_ORIGIN}${item.href === '/' ? '/' : item.href.replace(/\/$/, '')}`
		}))
	};
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
	return {
		'@type': 'FAQPage',
		mainEntity: faqs.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: item.answer
			}
		}))
	};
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
			{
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
						name: post.author,
						url: SITE_ORIGIN
					}
				}))
			},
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
