import { getUseCaseCards, USE_CASES_HUB_FAQS } from '#lib/server/useCases.js';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => {
	return {
		useCases: getUseCaseCards(),
		faqs: USE_CASES_HUB_FAQS
	};
};
