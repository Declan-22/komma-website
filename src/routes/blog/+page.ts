import { getPublishedPostSummaries } from '#lib/data/blog.js';
import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = () => {
	return {
		posts: getPublishedPostSummaries()
	};
};
