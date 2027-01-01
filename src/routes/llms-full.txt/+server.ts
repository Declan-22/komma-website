import { buildLlmsFullMarkdown } from '#lib/data/llmsFull.js';
import { LLMS_MARKDOWN_HEADERS } from '#lib/data/llmsTxt.js';
import { getPublishedPostSummaries } from '#lib/server/blog.js';
import { COMPARISONS } from '#lib/server/comparisons.js';
import { USE_CASES } from '#lib/server/useCases.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const markdown = buildLlmsFullMarkdown({
		comparisons: COMPARISONS,
		useCases: USE_CASES,
		blogPosts: getPublishedPostSummaries()
	});

	return new Response(markdown, {
		headers: LLMS_MARKDOWN_HEADERS
	});
};
