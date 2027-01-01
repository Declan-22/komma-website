import { getPublishedPosts } from '#lib/server/blog.js';
import { buildRssFeedXml } from '#lib/server/rss.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const xml = buildRssFeedXml(getPublishedPosts());

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
