import type { BlogPostSummary } from './blogFormat.ts';
import { PLATFORM_MANIFEST } from './kommaSpecs.ts';
import { MODEL_GROUPS } from './models.ts';
import {
	ORGANIZATION_ID,
	SITE_OG_IMAGE_URL,
	SITE_ORIGIN,
	SOFTWARE_ID,
	SOFTWARE_OPERATING_SYSTEM,
	WEBSITE_ID,
	buildBreadcrumbList,
	buildCollectionPage,
	buildFaqPage,
	buildHowTo,
	buildOgImageObject,
	buildWebPage,
	normalizeSiteUrl,
	serializeJsonLd,
	type AudienceSchema,
	type BreadcrumbItem,
	type HowToStepInput,
	type ImageObjectSchema,
	type ItemListSchema
} from '../seo/structuredData.ts';

export type { BreadcrumbItem };

export interface FaqItem {
	id: string;
	question: string;
	answer: string;
}

export interface PageHowToOptions {
	name: string;
	description?: string;
	steps: readonly HowToStepInput[];
}

export interface PageStructuredDataOptions {
	name: string;
	description: string;
	pathname: string;
	pageType?: 'WebPage' | 'CollectionPage';
	mainEntity?: ItemListSchema | Record<string, unknown>;
	dateModified?: string;
	audience?: AudienceSchema;
	mentions?: Array<Record<string, unknown>>;
	primaryImageOfPage?: string | ImageObjectSchema;
	howTo?: PageHowToOptions;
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

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[], pathname?: string) {
	return buildBreadcrumbList(items, pathname);
}

export function buildFaqJsonLd(faqs: FaqItem[], pathname?: string) {
	return buildFaqPage(faqs, pathname);
}

export function buildPageStructuredData(
	breadcrumbs: BreadcrumbItem[],
	faqs: FaqItem[],
	page?: PageStructuredDataOptions
) {
	const graph: Array<Record<string, unknown>> = [];

	if (page) {
		const url = normalizeSiteUrl(page.pathname);
		const resolvedImage =
			typeof page.primaryImageOfPage === 'string'
				? buildOgImageObject(page.primaryImageOfPage)
				: page.primaryImageOfPage;
		const pageOptions = {
			name: page.name,
			description: page.description,
			pathname: page.pathname,
			about: { '@id': SOFTWARE_ID },
			...(breadcrumbs.length > 0 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
			...(page.mentions && page.mentions.length > 0 ? { mentions: page.mentions } : {}),
			...(resolvedImage ? { primaryImageOfPage: resolvedImage } : {})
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

	if (breadcrumbs.length > 0) {
		graph.push(
			buildBreadcrumbJsonLd(breadcrumbs, page?.pathname) as unknown as Record<string, unknown>
		);
	}

	if (page?.howTo && page.howTo.steps.length > 0) {
		graph.push(
			buildHowTo({
				name: page.howTo.name,
				description: page.howTo.description,
				pathname: page.pathname,
				steps: page.howTo.steps
			}) as unknown as Record<string, unknown>
		);
	}

	if (faqs.length > 0) {
		graph.push(buildFaqJsonLd(faqs, page?.pathname) as unknown as Record<string, unknown>);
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
	const description = `On-device speech recognition, speaker diarization, and note enhancement models supported by Komma on ${PLATFORM_MANIFEST.summary}.`;
	const modelsOgImage = buildOgImageObject(`${SITE_ORIGIN}/og/pages/models.png`);
	const modelEntities = MODEL_GROUPS.flatMap((group) =>
		group.models.map((model) => ({
			'@type': 'SoftwareApplication',
			'@id': `${canonicalUrl}#model-${model.id}`,
			name: model.name,
			description: model.desc,
			applicationCategory: group.title,
			operatingSystem: SOFTWARE_OPERATING_SYSTEM,
			fileSize: model.size,
			identifier: model.id
		}))
	);

	return serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [
			buildWebPage({
				name: 'Local AI Models for Transcription & Notes | Komma',
				description,
				pathname: '/models',
				about: { '@id': SOFTWARE_ID },
				dateModified: MODELS_ARTICLE_MODIFIED_AT,
				breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
				primaryImageOfPage: modelsOgImage
			}),
			{
				'@type': 'TechArticle',
				headline: 'Komma Local AI Models',
				description,
				url: canonicalUrl,
				mainEntityOfPage: { '@id': `${canonicalUrl}#webpage` },
				image: modelsOgImage,
				datePublished: MODELS_ARTICLE_PUBLISHED_AT,
				dateModified: MODELS_ARTICLE_MODIFIED_AT,
				author: { '@id': ORGANIZATION_ID },
				isPartOf: { '@id': WEBSITE_ID },
				publisher: { '@id': ORGANIZATION_ID },
				about: { '@id': SOFTWARE_ID },
				mentions: modelEntities
			},
			buildBreadcrumbList(
				[
					{ name: 'Home', href: '/' },
					{ name: 'Models', href: '/models' }
				],
				'/models'
			)
		]
	});
}

export function buildBlogIndexStructuredData(
	breadcrumbs: BreadcrumbItem[],
	posts: BlogPostSummary[]
) {
	const canonicalUrl = `${SITE_ORIGIN}/blog`;
	return serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [
			buildCollectionPage({
				name: 'Blog | Komma Engineering & Local AI Essays',
				description:
					'Engineering essays, local AI model guides, and architecture deep dives from the Komma team.',
				pathname: '/blog',
				...(breadcrumbs.length > 0 ? { breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` } } : {}),
				primaryImageOfPage: buildOgImageObject(`${SITE_ORIGIN}/og/pages/blog.png`),
				mainEntity: {
					'@type': 'Blog',
					name: 'Komma Blog',
					description:
						'Engineering essays, local AI architecture notes, and release updates from the Komma team.',
					url: canonicalUrl,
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
			...(breadcrumbs.length > 0 ? [buildBreadcrumbJsonLd(breadcrumbs, '/blog')] : [])
		]
	});
}

export function buildBlogPostStructuredData(
	post: BlogPostSummary,
	breadcrumbs: BreadcrumbItem[]
) {
	const pathname = `/blog/${post.slug}`;
	const canonicalUrl = `${SITE_ORIGIN}${pathname}`;
	const ogImageObject = buildOgImageObject(post.ogImage || SITE_OG_IMAGE_URL);
	const primaryTag = post.tags[0]?.trim();
	const readingMinutes =
		typeof post.readingTimeMinutes === 'number' && post.readingTimeMinutes > 0
			? Math.round(post.readingTimeMinutes)
			: undefined;

	return serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [
			buildWebPage({
				name: `${post.metaTitle ?? post.title} | Komma`,
				description: post.description,
				pathname,
				about: { '@id': SOFTWARE_ID },
				dateModified: post.updatedAt,
				...(breadcrumbs.length > 0 ? { breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` } } : {}),
				primaryImageOfPage: ogImageObject
			}),
			{
				'@type': 'BlogPosting',
				headline: post.title,
				description: post.description,
				url: canonicalUrl,
				mainEntityOfPage: { '@id': `${canonicalUrl}#webpage` },
				image: ogImageObject,
				inLanguage: 'en',
				...(primaryTag ? { articleSection: primaryTag } : {}),
				...(readingMinutes ? { timeRequired: `PT${readingMinutes}M` } : {}),
				datePublished: post.publishedAt,
				dateModified: post.updatedAt,
				author: buildBlogAuthor(post.author),
				publisher: { '@id': ORGANIZATION_ID },
				isPartOf: { '@id': WEBSITE_ID },
				about: { '@id': SOFTWARE_ID },
				...(typeof post.wordCount === 'number' && post.wordCount > 0
					? { wordCount: post.wordCount }
					: {}),
				...(post.tags.length > 0 ? { keywords: post.tags.join(', ') } : {})
			},
			...(breadcrumbs.length > 0 ? [buildBreadcrumbJsonLd(breadcrumbs, pathname)] : [])
		]
	});
}
