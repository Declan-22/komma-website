import { error } from '@sveltejs/kit';
import { getComparisonBySlug, getRelatedComparisons } from '#lib/server/comparisons.js';
import { getRelatedUseCases } from '#lib/server/useCases.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const comparison = getComparisonBySlug(params.slug);

	if (!comparison) {
		error(404, {
			message: `Comparison "${params.slug}" not found.`
		});
	}

	return {
		comparison,
		relatedComparisons: getRelatedComparisons(comparison.relatedComparisons),
		relatedUseCases: getRelatedUseCases(comparison.relatedUseCases)
	};
};
