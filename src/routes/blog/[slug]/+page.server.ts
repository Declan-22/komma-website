import { error } from '@sveltejs/kit';
import {
	getPublishedPostBySlug,
	getPublishedPosts,
	getRelatedPosts
} from '#lib/server/blog.js';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => {
	return getPublishedPosts().map((post) => ({ slug: post.slug }));
};

export const load: PageServerLoad = ({ params }) => {
	const post = getPublishedPostBySlug(params.slug);

	if (!post) {
		error(404, {
			message: `Blog post "${params.slug}" not found.`
		});
	}

	return {
		post,
		relatedPosts: getRelatedPosts(post.slug, 2)
	};
};
