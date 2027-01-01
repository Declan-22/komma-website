import { buildPageMarkdownHeaders } from '#lib/data/markdownDiscovery.ts';
import { renderUseCaseMarkdown } from '#lib/data/markdownRenderers.ts';
import { getUseCaseBySlug } from '#lib/server/useCases.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params }) => {
	const useCase = getUseCaseBySlug(params.slug);
	if (!useCase) {
		return new Response('Not found', {
			status: 404,
			headers: { 'Content-Type': 'text/plain; charset=utf-8' }
		});
	}

	const markdown = `${renderUseCaseMarkdown(useCase)}\n`;
	return new Response(markdown, {
		status: 200,
		headers: buildPageMarkdownHeaders(`/use-cases/${useCase.slug}`)
	});
};
