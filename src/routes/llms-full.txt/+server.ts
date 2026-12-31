import { buildLlmsFullMarkdown } from '#lib/data/llmsFull.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
	const markdown = buildLlmsFullMarkdown();

	return new Response(markdown, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
