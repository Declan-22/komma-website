import { buildPageMarkdownHeaders } from '#lib/data/markdownDiscovery.ts';
import { renderComparisonMarkdown } from '#lib/data/markdownRenderers.ts';
import { getComparisonBySlug } from '#lib/server/comparisons.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params }) => {
	const comparison = getComparisonBySlug(params.slug);
	if (!comparison) {
		return new Response('Not found', {
			status: 404,
			headers: { 'Content-Type': 'text/plain; charset=utf-8' }
		});
	}

	const markdown = `${renderComparisonMarkdown(comparison)}\n`;
	return new Response(markdown, {
		status: 200,
		headers: buildPageMarkdownHeaders(`/vs/${comparison.slug}`)
	});
};
