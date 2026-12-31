import { getPublishedPostSummaries } from '#lib/server/blog.js';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => {
	return {
		posts: getPublishedPostSummaries()
	};
};
