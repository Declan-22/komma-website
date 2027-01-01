import { error } from '@sveltejs/kit';
import { getRelatedComparisons } from '#lib/server/comparisons.js';
import { getRelatedUseCases, getUseCaseBySlug, USE_CASES } from '#lib/server/useCases.js';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => {
	return USE_CASES.map((useCase) => ({ slug: useCase.slug }));
};

export const load: PageServerLoad = ({ params }) => {
	const useCase = getUseCaseBySlug(params.slug);

	if (!useCase) {
		error(404, {
			message: `Use case "${params.slug}" not found.`
		});
	}

	return {
		useCase,
		relatedUseCases: getRelatedUseCases(useCase.relatedUseCases),
		relatedComparisons: getRelatedComparisons(useCase.relatedComparisons)
	};
};
