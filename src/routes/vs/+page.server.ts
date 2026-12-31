import { getComparisonCards, VS_HUB_FAQS } from '#lib/server/comparisons.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	return {
		comparisons: getComparisonCards(),
		faqs: VS_HUB_FAQS
	};
};
