import type { BlogPost } from '../data/blogFormat.ts';

const SITE_ORIGIN = 'https://komma.so';

export function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export function wrapCdata(value: string): string {
	return `<![CDATA[${value.replaceAll(']]>', ']]]]><![CDATA[>')}]]>`;
}

const ROOT_RELATIVE_ATTR_REGEX = /(\s)(href|src)(\s*=\s*)(["'])\/(?!\/)/gi;

export function absolutizeRootRelativeUrls(html: string, origin = SITE_ORIGIN): string {
	const normalizedOrigin = origin.replace(/\/+$/, '');
	return html.replace(ROOT_RELATIVE_ATTR_REGEX, `$1$2$3$4${normalizedOrigin}/`);
}

export function buildRssFeedXml(posts: BlogPost[]): string {
	const latestUpdatedAt = posts.reduce<number | null>((latest, post) => {
		const timestamp = new Date(post.updatedAt).getTime();
		if (Number.isNaN(timestamp)) {
			return latest;
		}
		return latest === null || timestamp > latest ? timestamp : latest;
	}, null);

	const lastBuildDate =
		latestUpdatedAt !== null ? new Date(latestUpdatedAt).toUTCString() : new Date().toUTCString();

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
				`\t\t\t<dc:creator>${escapeXml(post.author)}</dc:creator>`,
				`\t\t\t<description>${escapeXml(post.description)}</description>`,
				`\t\t\t<content:encoded>${wrapCdata(absolutizeRootRelativeUrls(post.html))}</content:encoded>`,
				categories,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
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
}
