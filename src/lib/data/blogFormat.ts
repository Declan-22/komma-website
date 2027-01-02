export interface BlogFrontmatter {
	title: string;
	metaTitle?: string;
	slug: string;
	description: string;
	publishedAt: string;
	updatedAt: string;
	author: string;
	tags: string[];
	draft: boolean;
	ogImage?: string;
}

export interface BlogTocItem {
	id: string;
	text: string;
	depth: 2 | 3;
}

export interface BlogPostSummary {
	title: string;
	metaTitle?: string;
	slug: string;
	description: string;
	publishedAt: string;
	updatedAt: string;
	author: string;
	tags: string[];
	draft: boolean;
	ogImage: string;
	readingTimeMinutes: number;
	readingTimeLabel: string;
	wordCount?: number;
}

export interface BlogPost extends BlogPostSummary {
	markdown: string;
	html: string;
	toc: BlogTocItem[];
}

export function formatBlogDate(isoDate: string): string {
	const parsed = new Date(isoDate);
	return new Intl.DateTimeFormat('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		timeZone: 'UTC'
	}).format(parsed);
}

export function rankRelatedPosts<T extends Pick<BlogPostSummary, 'slug' | 'tags' | 'publishedAt'>>(
	posts: readonly T[],
	currentSlug: string,
	limit = 2
): T[] {
	if (limit <= 0) return [];

	const currentPost = posts.find((post) => post.slug === currentSlug);
	const currentTags = new Set(
		(currentPost?.tags ?? []).map((tag) => tag.trim().toLowerCase()).filter(Boolean)
	);

	return posts
		.filter((post) => post.slug !== currentSlug)
		.map((post) => {
			const candidateTags = new Set(
				post.tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean)
			);
			let sharedTagCount = 0;
			for (const tag of candidateTags) {
				if (currentTags.has(tag)) {
					sharedTagCount++;
				}
			}
			return {
				post,
				sharedTagCount,
				publishedTime: new Date(post.publishedAt).getTime()
			};
		})
		.sort((a, b) => {
			if (b.sharedTagCount !== a.sharedTagCount) {
				return b.sharedTagCount - a.sharedTagCount;
			}
			return b.publishedTime - a.publishedTime;
		})
		.slice(0, limit)
		.map((entry) => entry.post);
}
