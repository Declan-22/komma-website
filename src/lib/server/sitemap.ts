import type { BlogPostSummary } from '../data/blogFormat.ts';
import type { ComparisonPage } from '../data/comparisons.ts';
import type { UseCasePage } from '../data/useCases.ts';
import { MODELS_ARTICLE_MODIFIED_AT } from '../data/seo.ts';

const SITE_ORIGIN = 'https://komma.so';

interface SitemapEntry {
	path: string;
	changefreq: 'daily' | 'weekly' | 'monthly';
	priority: string;
	lastmod?: string;
}

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function toIsoDate(value: string): string {
	return new Date(value).toISOString().split('T')[0];
}

function getLatestIsoDate(values: string[]): string | undefined {
	const latestTimestamp = values.reduce<number | null>((latest, value) => {
		const timestamp = new Date(value).getTime();
		if (Number.isNaN(timestamp)) {
			return latest;
		}
		return latest === null || timestamp > latest ? timestamp : latest;
	}, null);

	return latestTimestamp !== null ? new Date(latestTimestamp).toISOString().split('T')[0] : undefined;
}

export interface BuildSitemapXmlInput {
	posts: Pick<BlogPostSummary, 'slug' | 'updatedAt'>[];
	comparisons: Pick<ComparisonPage, 'slug' | 'verifiedAt'>[];
	useCases: Pick<UseCasePage, 'slug' | 'verifiedAt'>[];
	modelsModifiedAt?: string;
}

export function buildSitemapXml({
	posts,
	comparisons,
	useCases,
	modelsModifiedAt = MODELS_ARTICLE_MODIFIED_AT
}: BuildSitemapXmlInput): string {
	const latestBlogDate = getLatestIsoDate(posts.map((post) => post.updatedAt));
	const latestComparisonDate = getLatestIsoDate(comparisons.map((comparison) => comparison.verifiedAt));
	const latestUseCaseDate = getLatestIsoDate(useCases.map((useCase) => useCase.verifiedAt));

	const entries: SitemapEntry[] = [
		{ path: '/', changefreq: 'weekly', priority: '1.0' },
		{ path: '/download', changefreq: 'weekly', priority: '0.9' },
		{ path: '/pricing', changefreq: 'monthly', priority: '0.9' },
		{
			path: '/models',
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: toIsoDate(modelsModifiedAt)
		},
		{ path: '/security', changefreq: 'monthly', priority: '0.7' },
		{ path: '/privacy', changefreq: 'monthly', priority: '0.6' },
		{ path: '/terms', changefreq: 'monthly', priority: '0.5' },
		{
			path: '/blog',
			changefreq: 'weekly',
			priority: '0.7',
			lastmod: latestBlogDate
		},
		...posts.map<SitemapEntry>((post) => ({
			path: `/blog/${post.slug}`,
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: toIsoDate(post.updatedAt)
		})),
		{ path: '/support', changefreq: 'monthly', priority: '0.6' },
		{
			path: '/vs',
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: latestComparisonDate
		},
		...comparisons.map<SitemapEntry>((comparison) => ({
			path: `/vs/${comparison.slug}`,
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: toIsoDate(comparison.verifiedAt)
		})),
		{
			path: '/use-cases',
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: latestUseCaseDate
		},
		...useCases.map<SitemapEntry>((useCase) => ({
			path: `/use-cases/${useCase.slug}`,
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: toIsoDate(useCase.verifiedAt)
		}))
	];

	const urlsXml = entries
		.map((entry) => {
			const loc = `${SITE_ORIGIN}${entry.path === '/' ? '/' : entry.path}`;
			const lines = [
				'\t<url>',
				`\t\t<loc>${escapeXml(loc)}</loc>`,
				entry.lastmod ? `\t\t<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : null,
				`\t\t<changefreq>${entry.changefreq}</changefreq>`,
				`\t\t<priority>${entry.priority}</priority>`,
				'\t</url>'
			].filter(Boolean);
			return lines.join('\n');
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}
