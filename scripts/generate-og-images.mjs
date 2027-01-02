import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import ts from 'typescript';
import { parse as parseYaml } from 'yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, '..');
const BLOG_DIR = join(ROOT_DIR, 'src/content/blog');
const OUTPUT_DIR = join(ROOT_DIR, 'static/og');
const LOGO_PATH = join(ROOT_DIR, 'static/komma-logo.png');

function loadTsModule(filePath) {
	const resolved = resolve(filePath);
	const source = readFileSync(resolved, 'utf8');
	const { outputText } = ts.transpileModule(source, {
		compilerOptions: {
			module: ts.ModuleKind.CommonJS,
			target: ts.ScriptTarget.ES2022
		},
		fileName: resolved
	});
	const mod = { exports: {} };
	const nodeRequire = createRequire(resolved);
	const localRequire = (specifier) => {
		if (specifier.startsWith('.')) {
			const target = resolve(dirname(resolved), specifier);
			if (target.endsWith('.ts')) {
				return loadTsModule(target);
			}
		}
		return nodeRequire(specifier);
	};
	const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', outputText);
	fn(mod.exports, localRequire, mod, resolved, dirname(resolved));
	return mod.exports;
}

const { COMPARISONS } = loadTsModule(join(ROOT_DIR, 'src/lib/server/comparisons.ts'));
const { USE_CASES } = loadTsModule(join(ROOT_DIR, 'src/lib/server/useCases.ts'));
const { CORE_PAGE_OG_CARDS } = loadTsModule(join(ROOT_DIR, 'src/lib/data/ogPages.ts'));

const WIDTH = 1200;
const HEIGHT = 630;
const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

const logoDataUri = `data:image/png;base64,${readFileSync(LOGO_PATH).toString('base64')}`;

function escapeSvg(value) {
	return String(value)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function wrapText(text, maxCharsPerLine, maxLines) {
	const words = String(text).trim().split(/\s+/);
	const lines = [];
	let current = '';
	let wordIndex = 0;

	while (wordIndex < words.length) {
		const word = words[wordIndex];
		const candidate = current ? `${current} ${word}` : word;
		if (candidate.length <= maxCharsPerLine) {
			current = candidate;
			wordIndex++;
		} else {
			if (current) {
				lines.push(current);
				current = '';
				if (lines.length === maxLines) {
					break;
				}
			} else {
				lines.push(word.slice(0, maxCharsPerLine));
				wordIndex++;
				if (lines.length === maxLines) {
					break;
				}
			}
		}
	}

	if (current && lines.length < maxLines) {
		lines.push(current);
	}

	if (wordIndex < words.length && lines.length > 0) {
		const lastIdx = lines.length - 1;
		let last = lines[lastIdx];
		if (last.length > maxCharsPerLine - 1) {
			last = last.slice(0, maxCharsPerLine - 1).trimEnd();
		}
		lines[lastIdx] = `${last.replace(/[.,;:\-]+$/, '')}…`;
	}

	return lines;
}

function formatFooterRoute(routePath) {
	const full = `komma.so${routePath}`;
	if (full.length <= 36) {
		return full;
	}
	const section = routePath.split('/').slice(0, 2).join('/');
	return `komma.so${section}`;
}

function renderCardSvg({ badge, title, subtitle, routePath, accentColor = '#9fd2ed' }) {
	const titleFontSize = title.length > 48 ? 46 : title.length > 32 ? 52 : 60;
	const maxTitleChars = titleFontSize >= 58 ? 28 : titleFontSize >= 50 ? 33 : 38;
	const titleLines = wrapText(title, maxTitleChars, 3);
	const titleLineHeight = Math.round(titleFontSize * 1.18);

	const titleStartY = 232;
	const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 24;
	const subtitleLines = wrapText(subtitle, 72, 2);
	const footerRoute = formatFooterRoute(routePath);

	const badgeText = badge.toUpperCase();
	const badgeWidth = Math.max(150, badgeText.length * 10.5 + 36);

	const titleTspans = titleLines
		.map(
			(line, idx) =>
				`<text x="96" y="${titleStartY + idx * titleLineHeight}" font-family="DejaVu Serif, Liberation Serif, Georgia, serif" font-size="${titleFontSize}" font-weight="400" fill="#141413" letter-spacing="-0.8">${escapeSvg(line)}</text>`
		)
		.join('\n\t');

	const subtitleTspans = subtitleLines
		.map(
			(line, idx) =>
				`<text x="96" y="${subtitleStartY + idx * 34}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="22" font-weight="400" fill="#5e5e58">${escapeSvg(line)}</text>`
		)
		.join('\n\t');

	return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
	<rect width="${WIDTH}" height="${HEIGHT}" fill="#fefdf9" />

	<!-- Top accent bar -->
	<rect x="0" y="0" width="${WIDTH}" height="8" fill="${accentColor}" />

	<!-- Architectural dashed rails matching site chrome -->
	<line x1="56" y1="8" x2="56" y2="${HEIGHT}" stroke="#171716" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="8 6" />
	<line x1="${WIDTH - 56}" y1="8" x2="${WIDTH - 56}" y2="${HEIGHT}" stroke="#171716" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="8 6" />

	<!-- Main editorial card surface -->
	<rect x="68" y="44" width="${WIDTH - 136}" height="${HEIGHT - 88}" rx="20" fill="#f6f6f3" stroke="#171716" stroke-opacity="0.09" stroke-width="1.5" />

	<!-- Soft accent corner highlight -->
	<rect x="96" y="84" width="44" height="44" rx="10" fill="#ffffff" stroke="#171716" stroke-opacity="0.08" stroke-width="1" />
	<image href="${logoDataUri}" x="102" y="90" width="32" height="32" />
	<text x="154" y="116" font-family="DejaVu Serif, Liberation Serif, Georgia, serif" font-size="28" font-weight="400" fill="#141413" letter-spacing="-0.5">komma</text>

	<!-- Category pill -->
	<rect x="${WIDTH - 96 - badgeWidth}" y="88" width="${badgeWidth}" height="34" rx="17" fill="${accentColor}" fill-opacity="0.34" stroke="#171716" stroke-opacity="0.12" stroke-width="1" />
	<text x="${WIDTH - 96 - badgeWidth / 2}" y="110" text-anchor="middle" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="13" font-weight="700" fill="#141413" letter-spacing="1.1">${escapeSvg(badgeText)}</text>

	<!-- Subtle header divider -->
	<line x1="96" y1="154" x2="${WIDTH - 96}" y2="154" stroke="#171716" stroke-opacity="0.08" stroke-width="1" />

	<!-- Title -->
	${titleTspans}

	<!-- Subtitle -->
	${subtitleTspans}

	<!-- Footer divider & metadata -->
	<line x1="96" y1="510" x2="${WIDTH - 96}" y2="510" stroke="#171716" stroke-opacity="0.08" stroke-width="1" />
	<text x="96" y="550" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="17" font-weight="600" fill="#141413">100% Local  ·  0 KB Cloud Upload  ·  $39 One-Time</text>
	<text x="${WIDTH - 96}" y="550" text-anchor="end" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="17" font-weight="400" fill="#6e6e68">${escapeSvg(footerRoute)}</text>
</svg>`;
}

function writePngFromSvg(svg, outPath) {
	mkdirSync(dirname(outPath), { recursive: true });
	const resvg = new Resvg(svg, {
		fitTo: { mode: 'width', value: WIDTH },
		font: {
			loadSystemFonts: true,
			defaultFontFamily: 'DejaVu Sans'
		}
	});
	const pngData = resvg.render();
	const pngBuffer = pngData.asPng();
	writeFileSync(outPath, pngBuffer);
	return pngBuffer.length;
}

function loadPublishedBlogPosts() {
	const files = readdirSync(BLOG_DIR).filter((file) => file.endsWith('.md'));
	const posts = [];

	for (const file of files) {
		const raw = readFileSync(join(BLOG_DIR, file), 'utf8');
		const match = raw.match(FRONTMATTER_REGEX);
		if (!match) continue;
		const data = parseYaml(match[1]);
		if (!data || data.draft === true) continue;
		posts.push({
			slug: data.slug,
			title: data.title,
			description: data.description,
			primaryTag: Array.isArray(data.tags) && data.tags.length > 0 ? data.tags[0] : 'Engineering'
		});
	}

	return posts;
}

function main() {
	const generated = [];

	// 1. Blog posts
	const blogPosts = loadPublishedBlogPosts();
	for (const post of blogPosts) {
		const svg = renderCardSvg({
			badge: `Blog · ${post.primaryTag}`,
			title: post.title,
			subtitle: post.description,
			routePath: `/blog/${post.slug}`,
			accentColor: '#9fd2ed'
		});
		const outPath = join(OUTPUT_DIR, 'blog', `${post.slug}.png`);
		const bytes = writePngFromSvg(svg, outPath);
		generated.push({ route: `/blog/${post.slug}`, outPath, bytes });
	}

	// 2. Comparisons
	for (const comparison of COMPARISONS) {
		const svg = renderCardSvg({
			badge: `Comparison · ${comparison.categoryLabel}`,
			title: comparison.headline,
			subtitle: comparison.cardSummary,
			routePath: `/vs/${comparison.slug}`,
			accentColor: '#9fd2ed'
		});
		const outPath = join(OUTPUT_DIR, 'vs', `${comparison.slug}.png`);
		const bytes = writePngFromSvg(svg, outPath);
		generated.push({ route: `/vs/${comparison.slug}`, outPath, bytes });
	}

	// 3. Use cases
	for (const useCase of USE_CASES) {
		const svg = renderCardSvg({
			badge: `Use Case · ${useCase.badge}`,
			title: useCase.headline,
			subtitle: useCase.cardSummary,
			routePath: `/use-cases/${useCase.slug}`,
			accentColor: '#9fd2ed'
		});
		const outPath = join(OUTPUT_DIR, 'use-cases', `${useCase.slug}.png`);
		const bytes = writePngFromSvg(svg, outPath);
		generated.push({ route: `/use-cases/${useCase.slug}`, outPath, bytes });
	}

	// 4. Core & hub pages
	for (const pageCard of CORE_PAGE_OG_CARDS) {
		const svg = renderCardSvg({
			badge: pageCard.badge,
			title: pageCard.title,
			subtitle: pageCard.subtitle,
			routePath: pageCard.pathname === '/' ? '' : pageCard.pathname,
			accentColor: '#9fd2ed'
		});
		const outPath = join(OUTPUT_DIR, 'pages', `${pageCard.slug}.png`);
		const bytes = writePngFromSvg(svg, outPath);
		generated.push({ route: pageCard.pathname, outPath, bytes });
	}

	const totalKb = (generated.reduce((sum, item) => sum + item.bytes, 0) / 1024).toFixed(1);
	console.log(`Generated ${generated.length} OG PNG cards (${totalKb} KB total) under static/og/`);
}

main();
