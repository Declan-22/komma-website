import { error } from '@sveltejs/kit';
import {
	COMPARISONS,
	getComparisonBySlug,
	getRelatedComparisons
} from '#lib/server/comparisons.js';
import { getRelatedUseCases } from '#lib/server/useCases.js';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => {
	return COMPARISONS.map((comparison) => ({ slug: comparison.slug }));
};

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
