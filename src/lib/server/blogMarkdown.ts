import { Marked, Renderer, type Tokens } from 'marked';
import type { BlogTocItem } from '../data/blogFormat.ts';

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

function escapeHtmlAttr(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');
}

function buildCodeRegionLabel(lang?: string): string {
	const langToken = (lang ?? '').trim().split(/\s+/)[0] ?? '';
	if (!langToken) {
		return 'Code example';
	}

	const formattedLang = langToken.charAt(0).toUpperCase() + langToken.slice(1);
	return `${escapeHtmlAttr(formattedLang)} code example`;
}

export function compileMarkdown(markdownBody: string): { html: string; toc: BlogTocItem[] } {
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
			},
			code(this, token: Tokens.Code) {
				const defaultHtml = Renderer.prototype.code.call(this, token);
				const ariaLabel = buildCodeRegionLabel(token.lang);
				return defaultHtml.replace(
					/^<pre>/,
					`<pre tabindex="0" role="region" aria-label="${ariaLabel}">`
				);
			}
		}
	});

	const html = instance.parse(markdownBody, { async: false });
	return { html, toc };
}
