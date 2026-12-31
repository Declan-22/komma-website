export interface BlogFrontmatter {
	title: string;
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
}

export interface BlogPost extends BlogPostSummary {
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
