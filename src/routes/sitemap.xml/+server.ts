import { getPublishedPosts } from '#lib/server/blog.js';
import { COMPARISONS } from '#lib/server/comparisons.js';
import { USE_CASES } from '#lib/server/useCases.js';
import type { RequestHandler } from './$types';

export const prerender = true;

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

export const GET: RequestHandler = () => {
	const posts = getPublishedPosts();
	const latestBlogDate =
		posts.length > 0
			? posts.reduce((latest, post) => {
					const postDate = new Date(post.updatedAt).getTime();
					return postDate > latest ? postDate : latest;
				}, 0)
			: null;

	const entries: SitemapEntry[] = [
		{ path: '/', changefreq: 'weekly', priority: '1.0' },
		{ path: '/download', changefreq: 'weekly', priority: '0.9' },
		{ path: '/pricing', changefreq: 'monthly', priority: '0.9' },
		{ path: '/models', changefreq: 'monthly', priority: '0.8' },
		{ path: '/security', changefreq: 'monthly', priority: '0.7' },
		{ path: '/privacy', changefreq: 'monthly', priority: '0.6' },
		{ path: '/terms', changefreq: 'monthly', priority: '0.5' },
		{
			path: '/blog',
			changefreq: 'weekly',
			priority: '0.7',
			lastmod: latestBlogDate ? new Date(latestBlogDate).toISOString().split('T')[0] : undefined
		},
		...posts.map<SitemapEntry>((post) => ({
			path: `/blog/${post.slug}`,
			changefreq: 'monthly',
			priority: '0.8',
			lastmod: toIsoDate(post.updatedAt)
		})),
		{ path: '/support', changefreq: 'monthly', priority: '0.6' },
		{ path: '/vs', changefreq: 'monthly', priority: '0.8' },
		...COMPARISONS.map<SitemapEntry>((comparison) => ({
			path: `/vs/${comparison.slug}`,
			changefreq: 'monthly',
			priority: '0.8'
		})),
		{ path: '/use-cases', changefreq: 'monthly', priority: '0.8' },
		...USE_CASES.map<SitemapEntry>((useCase) => ({
			path: `/use-cases/${useCase.slug}`,
			changefreq: 'monthly',
			priority: '0.8'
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

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
