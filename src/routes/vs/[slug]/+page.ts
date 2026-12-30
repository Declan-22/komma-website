import { error } from '@sveltejs/kit';
import { getComparisonBySlug, getRelatedComparisons } from '#lib/data/comparisons.js';
import { getRelatedUseCases } from '#lib/data/useCases.js';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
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
