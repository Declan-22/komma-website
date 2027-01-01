import { buildPageMarkdownHeaders } from '#lib/data/markdownDiscovery.ts';
import { renderBlogPostMarkdown } from '#lib/data/markdownRenderers.ts';
import { getPublishedPostBySlug } from '#lib/server/blog.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params }) => {
	const post = getPublishedPostBySlug(params.slug);
	if (!post) {
		return new Response('Not found', {
			status: 404,
			headers: { 'Content-Type': 'text/plain; charset=utf-8' }
		});
	}

	const markdown = `${renderBlogPostMarkdown(post)}\n`;
	return new Response(markdown, {
		status: 200,
		headers: buildPageMarkdownHeaders(`/blog/${post.slug}`)
	});
};
