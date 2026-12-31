import { error } from '@sveltejs/kit';
import { getRelatedComparisons } from '#lib/server/comparisons.js';
import { getRelatedUseCases, getUseCaseBySlug } from '#lib/server/useCases.js';
import type { PageServerLoad } from './$types';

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
