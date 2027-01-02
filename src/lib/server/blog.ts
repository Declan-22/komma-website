import { readdirSync, readFileSync } from 'node:fs';
import { Marked, type Tokens } from 'marked';
import { parse as parseYaml } from 'yaml';
import {
	rankRelatedPosts,
	type BlogFrontmatter,
	type BlogPost,
	type BlogPostSummary,
	type BlogTocItem
} from '../data/blogFormat.ts';

export type { BlogFrontmatter, BlogPost, BlogPostSummary, BlogTocItem };

const SITE_ORIGIN = 'https://komma.so';
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-banner.png`;
const WORDS_PER_MINUTE = 220;
const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

function loadRawMarkdownFiles(): Record<string, string> {
	try {
		return import.meta.glob<string>('../../content/blog/*.md', {
			query: '?raw',
			import: 'default',
			eager: true
		});
	} catch {
		// Fallback for Node test runner where Vite's import.meta.glob transform does not run.
		const blogDir = new URL('../../content/blog/', import.meta.url);
		return Object.fromEntries(
			readdirSync(blogDir)
				.filter((file) => file.endsWith('.md'))
				.sort()
				.map((file) => [
					`../../content/blog/${file}`,
					readFileSync(new URL(file, blogDir), 'utf8')
				])
		);
	}
}

const rawMarkdownFiles = loadRawMarkdownFiles();

function normalizeDateString(value: unknown, fieldName: string, filePath: string): string {
	let raw: string;
	if (value instanceof Date && !Number.isNaN(value.getTime())) {
		raw = value.toISOString();
	} else if (typeof value === 'string' && value.trim().length > 0) {
		raw = value.trim();
	} else {
		throw new Error(`Blog post "${filePath}" is missing valid "${fieldName}" frontmatter.`);
	}

	const parsed = new Date(raw);
	if (Number.isNaN(parsed.getTime())) {
		throw new Error(
			`Blog post "${filePath}" has an unparseable "${fieldName}" date value: "${raw}".`
		);
	}

	return raw;
}

function assertNonEmptyString(value: unknown, fieldName: string, filePath: string): string {
	if (typeof value !== 'string' || value.trim().length === 0) {
		throw new Error(`Blog post "${filePath}" is missing required "${fieldName}" frontmatter.`);
	}
	return value.trim();
}

function normalizeOgImage(value: unknown, filePath: string): string {
	if (value === undefined || value === null || value === '') {
		return DEFAULT_OG_IMAGE;
	}
	if (typeof value !== 'string') {
		throw new Error(`Blog post "${filePath}" has an invalid "ogImage" frontmatter value.`);
	}
	const trimmed = value.trim();
	if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
		return trimmed;
	}
	if (trimmed.startsWith('/')) {
		return `${SITE_ORIGIN}${trimmed}`;
	}
	return `${SITE_ORIGIN}/${trimmed}`;
}

function parseFrontmatter(rawContent: string, filePath: string): {
	frontmatter: BlogFrontmatter;
	body: string;
} {
	const match = rawContent.match(FRONTMATTER_REGEX);
	if (!match) {
		throw new Error(`Blog post "${filePath}" is missing YAML frontmatter delimited by "---".`);
	}

	const [, yamlBlock, body] = match;
	const parsed = parseYaml(yamlBlock);
	if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
		throw new Error(`Blog post "${filePath}" has invalid YAML frontmatter.`);
	}

	const data = parsed as Record<string, unknown>;
	const title = assertNonEmptyString(data.title, 'title', filePath);
	const metaTitle =
		data.metaTitle === undefined || data.metaTitle === null || data.metaTitle === ''
			? undefined
			: assertNonEmptyString(data.metaTitle, 'metaTitle', filePath);
	const slug = assertNonEmptyString(data.slug, 'slug', filePath);
	const description = assertNonEmptyString(data.description, 'description', filePath);
	const publishedAt = normalizeDateString(data.publishedAt, 'publishedAt', filePath);
	const updatedAt = normalizeDateString(data.updatedAt, 'updatedAt', filePath);
	const author = assertNonEmptyString(data.author, 'author', filePath);

	if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
		throw new Error(
			`Blog post "${filePath}" has invalid slug "${slug}". Use lowercase kebab-case.`
		);
	}

	if (
		!Array.isArray(data.tags) ||
		data.tags.length === 0 ||
		!data.tags.every((tag) => typeof tag === 'string' && tag.trim().length > 0)
	) {
		throw new Error(
			`Blog post "${filePath}" must define "tags" as a non-empty array of strings.`
		);
	}

	if (typeof data.draft !== 'boolean') {
		throw new Error(`Blog post "${filePath}" must define "draft" as a boolean.`);
	}

	return {
		frontmatter: {
			title,
			...(metaTitle ? { metaTitle } : {}),
			slug,
			description,
			publishedAt,
			updatedAt,
			author,
			tags: data.tags.map((tag) => tag.trim()),
			draft: data.draft,
			ogImage: data.ogImage ? normalizeOgImage(data.ogImage, filePath) : undefined
		},
		body: body.trim()
	};
}

function stripHtmlTags(value: string): string {
	return value
		.replace(/<[^>]+>/g, '')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.trim();
}

function slugifyHeading(text: string, seen: Map<string, number>): string {
	const base =
		text
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.trim()
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-') || 'section';

	const count = seen.get(base) ?? 0;
	seen.set(base, count + 1);
	return count === 0 ? base : `${base}-${count + 1}`;
}

function estimateReadingTime(markdownBody: string): {
	minutes: number;
	label: string;
	wordCount: number;
} {
	const plainText = markdownBody
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/`[^`]*`/g, ' ')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.replace(/[#>*_~|-]+/g, ' ')
		.trim();

	const words = plainText ? plainText.split(/\s+/).length : 0;
	const minutes = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
	return {
		minutes,
		label: `${minutes} min read`,
		wordCount: words
	};
}

function compileMarkdown(markdownBody: string): { html: string; toc: BlogTocItem[] } {
	const toc: BlogTocItem[] = [];
	const seenSlugs = new Map<string, number>();

	const instance = new Marked({
		gfm: true,
		breaks: false
	});

	instance.use({
		renderer: {
			heading(this, { tokens, depth }: Tokens.Heading) {
				const innerHtml = this.parser.parseInline(tokens);
				const plainText = stripHtmlTags(innerHtml);
				const id = slugifyHeading(plainText, seenSlugs);

				if (depth === 2 || depth === 3) {
					toc.push({ id, text: plainText, depth });
				}

				return `<h${depth} id="${id}">${innerHtml}</h${depth}>\n`;
			},
			table(this, token: Tokens.Table) {
				let header = '';
				for (const cell of token.header) {
					const alignAttr = cell.align ? ` style="text-align:${cell.align}"` : '';
					header += `<th scope="col"${alignAttr}>${this.parser.parseInline(cell.tokens)}</th>`;
				}

				let body = '';
				for (const row of token.rows) {
					let cells = '';
					for (const cell of row) {
						const alignAttr = cell.align ? ` style="text-align:${cell.align}"` : '';
						cells += `<td${alignAttr}>${this.parser.parseInline(cell.tokens)}</td>`;
					}
					body += `<tr>${cells}</tr>`;
				}

				return `<div class="table-scroll"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>\n`;
			}
		}
	});

	const html = instance.parse(markdownBody, { async: false });
	return { html, toc };
}

function loadAllPosts(): BlogPost[] {
	const seenSlugs = new Set<string>();
	const posts: BlogPost[] = [];

	for (const [filePath, rawContent] of Object.entries(rawMarkdownFiles)) {
		const { frontmatter, body } = parseFrontmatter(rawContent, filePath);

		if (seenSlugs.has(frontmatter.slug)) {
			throw new Error(`Duplicate blog slug "${frontmatter.slug}" detected in "${filePath}".`);
		}
		seenSlugs.add(frontmatter.slug);

		const { html, toc } = compileMarkdown(body);
		const readingTime = estimateReadingTime(body);

		posts.push({
			title: frontmatter.title,
			...(frontmatter.metaTitle ? { metaTitle: frontmatter.metaTitle } : {}),
			slug: frontmatter.slug,
			description: frontmatter.description,
			publishedAt: frontmatter.publishedAt,
			updatedAt: frontmatter.updatedAt,
			author: frontmatter.author,
			tags: frontmatter.tags,
			draft: frontmatter.draft,
			ogImage: frontmatter.ogImage ?? DEFAULT_OG_IMAGE,
			readingTimeMinutes: readingTime.minutes,
			readingTimeLabel: readingTime.label,
			wordCount: readingTime.wordCount,
			markdown: body,
			html,
			toc
		});
	}

	return posts.sort(
		(a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
	);
}

const ALL_POSTS: BlogPost[] = loadAllPosts();

export function toPostSummary(post: BlogPost): BlogPostSummary {
	return {
		title: post.title,
		...(post.metaTitle ? { metaTitle: post.metaTitle } : {}),
		slug: post.slug,
		description: post.description,
		publishedAt: post.publishedAt,
		updatedAt: post.updatedAt,
		author: post.author,
		tags: post.tags,
		draft: post.draft,
		ogImage: post.ogImage,
		readingTimeMinutes: post.readingTimeMinutes,
		readingTimeLabel: post.readingTimeLabel,
		wordCount: post.wordCount
	};
}

export function getPublishedPosts(): BlogPost[] {
	return ALL_POSTS.filter((post) => !post.draft);
}

export function getPublishedPostSummaries(): BlogPostSummary[] {
	return getPublishedPosts().map(toPostSummary);
}

export function getPublishedPostBySlug(slug: string): BlogPost | undefined {
	return ALL_POSTS.find((post) => !post.draft && post.slug === slug);
}

export function getRelatedPosts(currentSlug: string, limit = 2): BlogPostSummary[] {
	return rankRelatedPosts(getPublishedPosts(), currentSlug, limit).map(toPostSummary);
}
