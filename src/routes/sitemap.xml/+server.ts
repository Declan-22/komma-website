import { MODELS_ARTICLE_MODIFIED_AT } from '#lib/data/seo.js';
import { getPublishedPosts } from '#lib/server/blog.js';
import { COMPARISONS } from '#lib/server/comparisons.js';
import { buildSitemapXml } from '#lib/server/sitemap.js';
import { USE_CASES } from '#lib/server/useCases.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const xml = buildSitemapXml({
		posts: getPublishedPosts(),
		comparisons: COMPARISONS,
		useCases: USE_CASES,
		modelsModifiedAt: MODELS_ARTICLE_MODIFIED_AT
	});

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
