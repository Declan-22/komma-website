import { normalizeSiteUrl } from '../seo/structuredData.ts';

export type SitemapChangeFreq = 'daily' | 'weekly' | 'monthly';

export interface SitemapEntry {
	path: string;
	changefreq: SitemapChangeFreq;
	priority: string;
	lastmod: string;
}

export interface SitemapBlogEntry {
	slug: string;
	updatedAt: string;
	draft?: boolean;
}

export interface SitemapComparisonEntry {
	slug: string;
	verifiedAt?: string;
}

export interface SitemapUseCaseEntry {
	slug: string;
	updatedAt?: string;
}

export interface SitemapDynamicSources {
	posts: readonly SitemapBlogEntry[];
	comparisons: readonly SitemapComparisonEntry[];
	useCases: readonly SitemapUseCaseEntry[];
	extraEntries?: readonly SitemapEntry[];
	staticRoutes?: readonly SitemapEntry[];
	defaultLastmod?: string;
}

export const DEFAULT_LASTMOD = '2026-12-31';

export const STATIC_SITEMAP_ROUTES: readonly SitemapEntry[] = [
	{ path: '/', changefreq: 'weekly', priority: '1.0', lastmod: '2026-12-31' },
	{ path: '/download', changefreq: 'weekly', priority: '0.9', lastmod: '2026-12-30' },
	{ path: '/pricing', changefreq: 'monthly', priority: '0.9', lastmod: '2026-12-30' },
	{ path: '/models', changefreq: 'monthly', priority: '0.8', lastmod: '2026-12-30' },
	{ path: '/security', changefreq: 'monthly', priority: '0.7', lastmod: '2026-12-30' },
	{ path: '/privacy', changefreq: 'monthly', priority: '0.6', lastmod: '2026-12-30' },
	{ path: '/terms', changefreq: 'monthly', priority: '0.5', lastmod: '2026-12-30' },
	{ path: '/support', changefreq: 'monthly', priority: '0.7', lastmod: '2026-12-31' }
];

const DISALLOWED_PREFIXES = ['/api', '/success'] as const;

export function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export function normalizePathname(pathname: string): string {
	const trimmed = pathname.trim();
	if (!trimmed || trimmed === '/') {
		return '/';
	}
	const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
	const withoutTrailingSlashes = withLeadingSlash.replace(/\/+$/, '');
	return withoutTrailingSlashes || '/';
}

export function isDisallowedSitemapPath(pathname: string): boolean {
	const normalized = normalizePathname(pathname).toLowerCase();
	return DISALLOWED_PREFIXES.some(
		(prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
	);
}

export function toIsoDate(value: string | undefined, fallback = DEFAULT_LASTMOD): string {
	if (!value) {
		return fallback;
	}
	const trimmed = value.trim();
	if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
		const parsedDateOnly = new Date(`${trimmed}T00:00:00.000Z`);
		if (!Number.isNaN(parsedDateOnly.getTime())) {
			return trimmed;
		}
	}
	const parsed = new Date(trimmed);
	if (Number.isNaN(parsed.getTime())) {
		return fallback;
	}
	return parsed.toISOString().split('T')[0];
}

export function latestIsoDate(
	values: readonly (string | undefined)[],
	fallback = DEFAULT_LASTMOD
): string {
	let latestTimestamp = -Infinity;
	let latestDate = fallback;

	for (const value of values) {
		if (!value) continue;
		const iso = toIsoDate(value, '');
		if (!iso) continue;
		const timestamp = new Date(`${iso}T00:00:00.000Z`).getTime();
		if (timestamp > latestTimestamp) {
			latestTimestamp = timestamp;
			latestDate = iso;
		}
	}

	return latestDate;
}

export function buildSitemapEntries(sources: SitemapDynamicSources): SitemapEntry[] {
	const fallbackLastmod = toIsoDate(sources.defaultLastmod, DEFAULT_LASTMOD);
	const publishedPosts = sources.posts.filter((post) => !post.draft);

	const latestBlogLastmod = latestIsoDate(
		publishedPosts.map((post) => post.updatedAt),
		fallbackLastmod
	);
	const latestComparisonLastmod = latestIsoDate(
		sources.comparisons.map((comparison) => comparison.verifiedAt),
		fallbackLastmod
	);
	const latestUseCaseLastmod = latestIsoDate(
		sources.useCases.map((useCase) => useCase.updatedAt),
		fallbackLastmod
	);

	const rawEntries: SitemapEntry[] = [
		...(sources.staticRoutes ?? STATIC_SITEMAP_ROUTES),
		{
			path: '/blog',
			changefreq: 'weekly',
			priority: '0.7',
			lastmod: latestBlogLastmod
		},
		...publishedPosts.map<SitemapEntry>((post) => ({
			path: `/blog/${post.slug}`,
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: toIsoDate(post.updatedAt, fallbackLastmod)
		})),
		{
			path: '/vs',
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: latestComparisonLastmod
		},
		...sources.comparisons.map<SitemapEntry>((comparison) => ({
			path: `/vs/${comparison.slug}`,
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: toIsoDate(comparison.verifiedAt, fallbackLastmod)
		})),
		{
			path: '/use-cases',
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: latestUseCaseLastmod
		},
		...sources.useCases.map<SitemapEntry>((useCase) => ({
			path: `/use-cases/${useCase.slug}`,
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: toIsoDate(useCase.updatedAt, fallbackLastmod)
		})),
		...(sources.extraEntries ?? [])
	];

	const deduped: SitemapEntry[] = [];
	const seenPaths = new Set<string>();

	for (const entry of rawEntries) {
		const normalizedPath = normalizePathname(entry.path);
		if (isDisallowedSitemapPath(normalizedPath) || seenPaths.has(normalizedPath)) {
			continue;
		}
		seenPaths.add(normalizedPath);
		deduped.push({
			...entry,
			path: normalizedPath,
			lastmod: toIsoDate(entry.lastmod, fallbackLastmod)
		});
	}

	return deduped;
}

export function renderSitemapXml(entries: readonly SitemapEntry[]): string {
	const urlsXml = entries
		.map((entry) => {
			const loc = normalizeSiteUrl(entry.path);
			const lastmod = toIsoDate(entry.lastmod, DEFAULT_LASTMOD);
			return [
				'\t<url>',
				`\t\t<loc>${escapeXml(loc)}</loc>`,
				`\t\t<lastmod>${escapeXml(lastmod)}</lastmod>`,
				`\t\t<changefreq>${entry.changefreq}</changefreq>`,
				`\t\t<priority>${entry.priority}</priority>`,
				'\t</url>'
			].join('\n');
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}

export function buildSitemapXml(sources: SitemapDynamicSources): string {
	return renderSitemapXml(buildSitemapEntries(sources));
}
