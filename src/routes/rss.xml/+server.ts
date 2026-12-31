import { getPublishedPosts } from '#lib/server/blog.js';
import type { RequestHandler } from './$types';

export const prerender = true;

const SITE_ORIGIN = 'https://komma.so';

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export const GET: RequestHandler = () => {
	const posts = getPublishedPosts();
	const lastBuildDate =
		posts.length > 0
			? new Date(posts[0].updatedAt).toUTCString()
			: new Date().toUTCString();

	const itemsXml = posts
		.map((post) => {
			const url = `${SITE_ORIGIN}/blog/${post.slug}`;
			const pubDate = new Date(post.publishedAt).toUTCString();
			const categories = post.tags
				.map((tag) => `\t\t\t<category>${escapeXml(tag)}</category>`)
				.join('\n');

			return [
				'\t\t<item>',
				`\t\t\t<title>${escapeXml(post.title)}</title>`,
				`\t\t\t<link>${escapeXml(url)}</link>`,
				`\t\t\t<guid isPermaLink="true">${escapeXml(url)}</guid>`,
				`\t\t\t<pubDate>${escapeXml(pubDate)}</pubDate>`,
				`\t\t\t<description>${escapeXml(post.description)}</description>`,
				categories,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Komma Blog</title>
		<link>${SITE_ORIGIN}/blog</link>
		<description>Engineering essays, local AI architecture notes, and release updates from the Komma team.</description>
		<language>en-us</language>
		<lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
		<atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
	</channel>
</rss>
`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
