import { isSuccessRoutePath } from '#lib/analytics/gtm.ts';
import { KOMMA_SPECS, PLATFORM_MANIFEST, RELEASE_VERSION } from '#lib/data/kommaSpecs.ts';

export const SITE_ORIGIN = 'https://komma.so';
export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
export const SOFTWARE_ID = `${SITE_ORIGIN}/#software`;
export const ORGANIZATION_LOGO_URL = `${SITE_ORIGIN}/komma-logo.png`;
export const SITE_OG_IMAGE_URL = `${SITE_ORIGIN}/og-banner.png`;
export const SUPPORT_EMAIL = 'support@komma.so';

export interface ImageObjectSchema {
	'@type': 'ImageObject';
	url: string;
	width: number;
	height: number;
}

export const ORGANIZATION_LOGO: ImageObjectSchema = {
	'@type': 'ImageObject',
	url: ORGANIZATION_LOGO_URL,
	width: 1015,
	height: 1015
};

export const SOFTWARE_OPERATING_SYSTEM = PLATFORM_MANIFEST.operatingSystemSchema;

export const SOFTWARE_FEATURE_LIST: readonly string[] = [
	'System-wide offline voice typing',
	'Local AI meeting notes with verbatim citations',
	'Live on-device speaker diarization',
	'Bot-free native microphone and system audio capture',
	'Calendar sync',
	'100% on-device processing with 0 KB cloud upload'
];

export interface BreadcrumbItem {
	name: string;
	href: string;
}

export interface FaqEntry {
	question: string;
	answer: string;
}

export interface SchemaIdRef {
	'@id': string;
}

export interface ContactPointSchema {
	'@type': 'ContactPoint';
	contactType: string;
	email: string;
	url: string;
	availableLanguage: string;
}

export interface OrganizationSchema {
	'@type': 'Organization';
	'@id': string;
	name: string;
	url: string;
	email: string;
	logo: ImageObjectSchema;
	contactPoint: ContactPointSchema;
	sameAs: string[];
}

export interface WebSiteSchema {
	'@type': 'WebSite';
	'@id': string;
	name: string;
	url: string;
	description: string;
	publisher: SchemaIdRef;
}

export interface OfferSchema {
	'@type': 'Offer';
	name?: string;
	price: string;
	priceCurrency: string;
	availability: string;
	url?: string;
	description?: string;
}

export interface SoftwareApplicationSchema {
	'@type': 'SoftwareApplication';
	'@id': string;
	name: string;
	applicationCategory: string;
	operatingSystem: string;
	url: string;
	downloadUrl: string;
	image: string;
	screenshot: string;
	description: string;
	publisher: SchemaIdRef;
	softwareRequirements: string;
	memoryRequirements: string;
	storageRequirements: string;
	featureList: string[];
	offers: OfferSchema[];
	softwareVersion: string;
}

export interface SoftwareApplicationOptions {
	softwareVersion?: string;
	description?: string;
	operatingSystem?: string;
	offers?: Partial<Omit<OfferSchema, '@type'>>;
}

export interface BreadcrumbListSchema {
	'@type': 'BreadcrumbList';
	'@id'?: string;
	itemListElement: Array<{
		'@type': 'ListItem';
		position: number;
		name: string;
		item: string;
	}>;
}

export interface ItemListEntry {
	name: string;
	href: string;
}

export interface ItemListSchema {
	'@type': 'ItemList';
	numberOfItems: number;
	itemListElement: Array<{
		'@type': 'ListItem';
		position: number;
		name: string;
		url: string;
	}>;
}

export interface FaqPageSchema {
	'@type': 'FAQPage';
	'@id'?: string;
	isPartOf?: SchemaIdRef;
	mainEntity: Array<{
		'@type': 'Question';
		name: string;
		acceptedAnswer: {
			'@type': 'Answer';
			text: string;
		};
	}>;
}

export interface HowToStepInput {
	name: string;
	text: string;
}

export interface HowToOptions {
	name: string;
	description?: string;
	pathname: string;
	steps: readonly HowToStepInput[];
}

export interface HowToStepSchema {
	'@type': 'HowToStep';
	position: number;
	name: string;
	text: string;
}

export interface HowToSchema {
	'@type': 'HowTo';
	'@id': string;
	name: string;
	description?: string;
	isPartOf: SchemaIdRef;
	tool: SchemaIdRef;
	step: HowToStepSchema[];
}

export interface AudienceSchema {
	'@type': 'Audience';
	audienceType: string;
}

export interface WebPageOptions {
	name: string;
	description: string;
	pathname: string;
	about?: SchemaIdRef | Record<string, unknown>;
	dateModified?: string;
	audience?: AudienceSchema;
	breadcrumb?: SchemaIdRef;
	mentions?: Array<Record<string, unknown>>;
	primaryImageOfPage?: ImageObjectSchema;
}

export interface WebPageSchema {
	'@type': 'WebPage';
	'@id': string;
	url: string;
	name: string;
	description: string;
	isPartOf: SchemaIdRef;
	about?: SchemaIdRef | Record<string, unknown>;
	dateModified?: string;
	audience?: AudienceSchema;
	breadcrumb?: SchemaIdRef;
	mentions?: Array<Record<string, unknown>>;
	primaryImageOfPage?: ImageObjectSchema;
}

export interface CollectionPageOptions {
	name: string;
	description: string;
	pathname: string;
	about?: SchemaIdRef | Record<string, unknown>;
	mainEntity?: ItemListSchema | Record<string, unknown>;
	breadcrumb?: SchemaIdRef;
	mentions?: Array<Record<string, unknown>>;
	primaryImageOfPage?: ImageObjectSchema;
}

export interface CollectionPageSchema {
	'@type': 'CollectionPage';
	'@id': string;
	url: string;
	name: string;
	description: string;
	isPartOf: SchemaIdRef;
	about?: SchemaIdRef | Record<string, unknown>;
	mainEntity?: ItemListSchema | Record<string, unknown>;
	breadcrumb?: SchemaIdRef;
	mentions?: Array<Record<string, unknown>>;
	primaryImageOfPage?: ImageObjectSchema;
}

export interface ContactPageOptions {
	name: string;
	description: string;
	pathname: string;
	email?: string;
	contactType?: string;
	breadcrumb?: SchemaIdRef;
	mentions?: Array<Record<string, unknown>>;
	primaryImageOfPage?: ImageObjectSchema;
}

export interface ContactPageSchema {
	'@type': 'ContactPage';
	'@id': string;
	url: string;
	name: string;
	description: string;
	isPartOf: SchemaIdRef;
	mainEntity: SchemaIdRef;
	breadcrumb?: SchemaIdRef;
	mentions?: Array<Record<string, unknown>>;
	primaryImageOfPage?: ImageObjectSchema;
}

export interface JsonLdGraph {
	'@context': 'https://schema.org';
	'@graph': Array<Record<string, unknown>>;
}

export interface IndexableHeadMetadataInput {
	pathname: string;
	routeId?: string | null;
	error?: unknown;
}

export function shouldEmitIndexableHeadMetadata({
	pathname,
	routeId,
	error
}: IndexableHeadMetadataInput): boolean {
	if (error) {
		return false;
	}
	if (routeId === '/success') {
		return false;
	}
	return !isSuccessRoutePath(pathname);
}

export function normalizeSiteUrl(pathname: string): string {
	const trimmed = pathname.trim();
	if (!trimmed || trimmed === '/') {
		return `${SITE_ORIGIN}/`;
	}
	const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
	const withoutTrailingSlashes = withLeadingSlash.replace(/\/+$/, '');
	return `${SITE_ORIGIN}${withoutTrailingSlashes || '/'}`;
}

export function serializeJsonLd(data: unknown): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildOrganization(): OrganizationSchema {
	return {
		'@type': 'Organization',
		'@id': ORGANIZATION_ID,
		name: 'Komma',
		url: SITE_ORIGIN,
		email: SUPPORT_EMAIL,
		logo: { ...ORGANIZATION_LOGO },
		contactPoint: {
			'@type': 'ContactPoint',
			contactType: 'customer support',
			email: SUPPORT_EMAIL,
			url: `${SITE_ORIGIN}/support`,
			availableLanguage: 'English'
		},
		sameAs: ['https://x.com/komma_so', 'https://discord.gg/4KpVJ7TFXc']
	};
}

export function buildWebSite(): WebSiteSchema {
	return {
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		name: 'Komma',
		url: SITE_ORIGIN,
		description:
			'Offline-first desktop app for system-wide voice typing, local AI meeting notes, live speaker diarization, and calendar sync.',
		publisher: { '@id': ORGANIZATION_ID }
	};
}

export function buildSiteGraph(): JsonLdGraph {
	return {
		'@context': 'https://schema.org',
		'@graph': [
			buildOrganization() as unknown as Record<string, unknown>,
			buildWebSite() as unknown as Record<string, unknown>,
			buildSoftwareApplication() as unknown as Record<string, unknown>
		]
	};
}

export function buildSoftwareApplication(
	options: SoftwareApplicationOptions = {}
): SoftwareApplicationSchema {
	const paidOffer: OfferSchema = {
		'@type': 'Offer',
		name: 'Komma One-Time License',
		price: '39',
		priceCurrency: 'USD',
		availability: 'https://schema.org/InStock',
		url: `${SITE_ORIGIN}/pricing`,
		description: KOMMA_SPECS.priceDetail,
		...options.offers
	};

	const freeTrialOffer: OfferSchema = {
		'@type': 'Offer',
		name: 'Komma 7-Day Free Trial',
		price: '0',
		priceCurrency: 'USD',
		availability: 'https://schema.org/InStock',
		url: `${SITE_ORIGIN}/download`,
		description: KOMMA_SPECS.trial
	};

	return {
		'@type': 'SoftwareApplication',
		'@id': SOFTWARE_ID,
		name: 'Komma',
		applicationCategory: 'ProductivityApplication',
		operatingSystem: options.operatingSystem ?? SOFTWARE_OPERATING_SYSTEM,
		url: SITE_ORIGIN,
		downloadUrl: `${SITE_ORIGIN}/download`,
		image: SITE_OG_IMAGE_URL,
		screenshot: SITE_OG_IMAGE_URL,
		description:
			options.description ??
			`Offline dictation and local AI meeting notes for ${PLATFORM_MANIFEST.summary}. Dictate into any app, separate speakers locally, and synthesize rough notes with verbatim citations with 0 KB uploaded to the cloud.`,
		publisher: { '@id': ORGANIZATION_ID },
		softwareRequirements: PLATFORM_MANIFEST.platforms,
		memoryRequirements: PLATFORM_MANIFEST.windows.memory,
		storageRequirements: `${PLATFORM_MANIFEST.windows.storage} disk space`,
		featureList: [...SOFTWARE_FEATURE_LIST],
		offers: [paidOffer, freeTrialOffer],
		softwareVersion: options.softwareVersion ?? RELEASE_VERSION
	};
}

export function buildItemList(items: readonly ItemListEntry[]): ItemListSchema {
	return {
		'@type': 'ItemList',
		numberOfItems: items.length,
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			url: normalizeSiteUrl(item.href)
		}))
	};
}

export function buildOgImageObject(url: string): ImageObjectSchema {
	const isGeneratedOgCard = url.includes('/og/');
	return {
		'@type': 'ImageObject',
		url,
		width: isGeneratedOgCard ? 1200 : 1600,
		height: isGeneratedOgCard ? 630 : 840
	};
}

export function buildBreadcrumbList(
	items: BreadcrumbItem[],
	pathname?: string
): BreadcrumbListSchema {
	const schema: BreadcrumbListSchema = {
		'@type': 'BreadcrumbList',
		...(pathname ? { '@id': `${normalizeSiteUrl(pathname)}#breadcrumb` } : {}),
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: normalizeSiteUrl(item.href)
		}))
	};
	return schema;
}

export function buildFaqPage(items: readonly FaqEntry[], pathname?: string): FaqPageSchema {
	const url = pathname ? normalizeSiteUrl(pathname) : undefined;
	return {
		'@type': 'FAQPage',
		...(url ? { '@id': `${url}#faq`, isPartOf: { '@id': `${url}#webpage` } } : {}),
		mainEntity: items.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: item.answer
			}
		}))
	};
}

export function buildHowTo(options: HowToOptions): HowToSchema {
	const url = normalizeSiteUrl(options.pathname);
	const schema: HowToSchema = {
		'@type': 'HowTo',
		'@id': `${url}#howto`,
		name: options.name,
		isPartOf: { '@id': `${url}#webpage` },
		tool: { '@id': SOFTWARE_ID },
		step: options.steps.map((item, index) => ({
			'@type': 'HowToStep',
			position: index + 1,
			name: item.name,
			text: item.text
		}))
	};

	if (options.description) {
		schema.description = options.description;
	}

	return schema;
}

export function buildWebPage(options: WebPageOptions): WebPageSchema {
	const url = normalizeSiteUrl(options.pathname);
	const schema: WebPageSchema = {
		'@type': 'WebPage',
		'@id': `${url}#webpage`,
		url,
		name: options.name,
		description: options.description,
		isPartOf: { '@id': WEBSITE_ID }
	};

	if (options.about) {
		schema.about = options.about;
	}

	if (options.dateModified) {
		schema.dateModified = options.dateModified;
	}

	if (options.audience) {
		schema.audience = options.audience;
	}

	if (options.breadcrumb) {
		schema.breadcrumb = options.breadcrumb;
	}

	if (options.mentions && options.mentions.length > 0) {
		schema.mentions = options.mentions;
	}

	if (options.primaryImageOfPage) {
		schema.primaryImageOfPage = options.primaryImageOfPage;
	}

	return schema;
}

export function buildCollectionPage(options: CollectionPageOptions): CollectionPageSchema {
	const url = normalizeSiteUrl(options.pathname);
	const schema: CollectionPageSchema = {
		'@type': 'CollectionPage',
		'@id': `${url}#webpage`,
		url,
		name: options.name,
		description: options.description,
		isPartOf: { '@id': WEBSITE_ID }
	};

	if (options.about) {
		schema.about = options.about;
	}

	if (options.mainEntity) {
		schema.mainEntity = options.mainEntity;
	}

	if (options.breadcrumb) {
		schema.breadcrumb = options.breadcrumb;
	}

	if (options.mentions && options.mentions.length > 0) {
		schema.mentions = options.mentions;
	}

	if (options.primaryImageOfPage) {
		schema.primaryImageOfPage = options.primaryImageOfPage;
	}

	return schema;
}

export function buildContactPage(options: ContactPageOptions): ContactPageSchema {
	const url = normalizeSiteUrl(options.pathname);
	const schema: ContactPageSchema = {
		'@type': 'ContactPage',
		'@id': `${url}#webpage`,
		url,
		name: options.name,
		description: options.description,
		isPartOf: { '@id': WEBSITE_ID },
		mainEntity: { '@id': ORGANIZATION_ID }
	};

	if (options.breadcrumb) {
		schema.breadcrumb = options.breadcrumb;
	}

	if (options.mentions && options.mentions.length > 0) {
		schema.mentions = options.mentions;
	}

	if (options.primaryImageOfPage) {
		schema.primaryImageOfPage = options.primaryImageOfPage;
	}

	return schema;
}

export function buildSupportStructuredData(options: {
	name: string;
	description: string;
	pathname?: string;
	email?: string;
	faqs?: FaqEntry[];
}): string {
	const pathname = options.pathname ?? '/support';
	const url = normalizeSiteUrl(pathname);
	const graph: Array<Record<string, unknown>> = [
		buildContactPage({
			name: options.name,
			description: options.description,
			pathname,
			email: options.email,
			breadcrumb: { '@id': `${url}#breadcrumb` },
			primaryImageOfPage: buildOgImageObject(`${SITE_ORIGIN}/og/pages/support.png`)
		}) as unknown as Record<string, unknown>,
		buildBreadcrumbList(
			[
				{ name: 'Home', href: '/' },
				{ name: 'Support', href: pathname }
			],
			pathname
		) as unknown as Record<string, unknown>
	];

	if (options.faqs && options.faqs.length > 0) {
		graph.push(buildFaqPage(options.faqs, pathname) as unknown as Record<string, unknown>);
	}

	return serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': graph
	});
}
