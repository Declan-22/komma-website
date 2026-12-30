import { error } from '@sveltejs/kit';
import { getRelatedComparisons } from '#lib/data/comparisons.js';
import { getRelatedUseCases, getUseCaseBySlug } from '#lib/data/useCases.js';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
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
