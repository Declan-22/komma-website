import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { parse as parseYaml } from 'yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = resolve(__dirname, '..');
export const STATIC_DIR = join(ROOT_DIR, 'static');
export const BLOG_DIR = join(ROOT_DIR, 'src/content/blog');
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
export const DEFAULT_SITE_ORIGIN = 'https://komma.so';

const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const INDEXNOW_KEY_PATTERN = /^[a-zA-Z0-9-]{8,128}$/;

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
		if (specifier.startsWith('#lib/')) {
			const target = resolve(ROOT_DIR, 'src/lib', specifier.slice('#lib/'.length));
			if (target.endsWith('.ts')) {
				return loadTsModule(target);
			}
			const tsTarget = target.replace(/\.js$/, '.ts');
			if (existsSync(tsTarget)) {
				return loadTsModule(tsTarget);
			}
		}
		if (specifier.startsWith('.')) {
			const target = resolve(dirname(resolved), specifier);
			if (target.endsWith('.ts')) {
				return loadTsModule(target);
			}
			const tsTarget = target.replace(/\.js$/, '.ts');
			if (existsSync(tsTarget)) {
				return loadTsModule(tsTarget);
			}
		}
		return nodeRequire(specifier);
	};
	const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', outputText);
	fn(mod.exports, localRequire, mod, resolved, dirname(resolved));
	return mod.exports;
}

export function loadPublishedBlogPosts(blogDir = BLOG_DIR) {
	return readdirSync(blogDir)
		.filter((file) => file.endsWith('.md'))
		.map((file) => {
			const raw = readFileSync(join(blogDir, file), 'utf8');
			const match = raw.match(FRONTMATTER_REGEX);
			if (!match) {
				throw new Error(`Missing frontmatter in ${file}`);
			}
			const fm = parseYaml(match[1]);
			return {
				slug: String(fm.slug),
				updatedAt: String(fm.updatedAt),
				draft: Boolean(fm.draft)
			};
		})
		.filter((post) => !post.draft);
}

export function extractSitemapUrls(sitemapXml) {
	const urls = [];
	const locRegex = /<loc>([^<]+)<\/loc>/g;
	let match;
	while ((match = locRegex.exec(sitemapXml)) !== null) {
		const url = match[1].trim();
		if (url) {
			urls.push(url);
		}
	}
	return urls;
}

export function collectSitemapUrls() {
	const { COMPARISONS } = loadTsModule(join(ROOT_DIR, 'src/lib/server/comparisons.ts'));
	const { USE_CASES } = loadTsModule(join(ROOT_DIR, 'src/lib/server/useCases.ts'));
	const { buildSitemapXml } = loadTsModule(join(ROOT_DIR, 'src/lib/server/sitemap.ts'));
	const { MODELS_ARTICLE_MODIFIED_AT } = loadTsModule(join(ROOT_DIR, 'src/lib/data/seo.ts'));
	const posts = loadPublishedBlogPosts();

	const xml = buildSitemapXml({
		posts,
		comparisons: COMPARISONS,
		useCases: USE_CASES,
		modelsModifiedAt: MODELS_ARTICLE_MODIFIED_AT
	});

	return extractSitemapUrls(xml);
}

export function findStaticIndexNowKeyFiles(staticDir = STATIC_DIR) {
	return readdirSync(staticDir)
		.filter((file) => file.endsWith('.txt') && file !== 'robots.txt')
		.filter((file) => {
			const stem = file.slice(0, -4);
			if (!INDEXNOW_KEY_PATTERN.test(stem)) {
				return false;
			}
			const content = readFileSync(join(staticDir, file), 'utf8').trim();
			return content === stem;
		});
}

export function validateIndexNowKey(rawKey, staticDir = STATIC_DIR) {
	const key = typeof rawKey === 'string' ? rawKey.trim() : '';
	if (!key) {
		throw new Error(
			'INDEXNOW_KEY environment variable is required. Set INDEXNOW_KEY to match static/<key>.txt.'
		);
	}
	if (!INDEXNOW_KEY_PATTERN.test(key)) {
		throw new Error(
			`INDEXNOW_KEY "${key}" is invalid: IndexNow keys must be 8-128 alphanumeric or hyphen characters.`
		);
	}
	const keyFilePath = join(staticDir, `${key}.txt`);
	if (!existsSync(keyFilePath)) {
		throw new Error(
			`Static IndexNow key file not found at static/${key}.txt. Ensure INDEXNOW_KEY matches the committed verification file.`
		);
	}
	const fileContent = readFileSync(keyFilePath, 'utf8').trim();
	if (fileContent !== key) {
		throw new Error(
			`Static IndexNow key file static/${key}.txt contents do not match INDEXNOW_KEY.`
		);
	}
	return key;
}

export function buildIndexNowPayload({
	key,
	urlList,
	siteOrigin = DEFAULT_SITE_ORIGIN
}) {
	const normalizedOrigin = siteOrigin.replace(/\/+$/, '');
	const host = new URL(normalizedOrigin).host;
	return {
		host,
		key,
		keyLocation: `${normalizedOrigin}/${key}.txt`,
		urlList: [...urlList]
	};
}

export async function run(argv = process.argv.slice(2), env = process.env) {
	const dryRun = argv.includes('--dry-run');
	const siteOrigin = (env.SITE_ORIGIN || DEFAULT_SITE_ORIGIN).trim().replace(/\/+$/, '');
	const key = validateIndexNowKey(env.INDEXNOW_KEY);
	const urlList = collectSitemapUrls();

	if (urlList.length === 0) {
		throw new Error('No sitemap URLs found to submit to IndexNow.');
	}

	const payload = buildIndexNowPayload({ key, urlList, siteOrigin });

	if (dryRun) {
		console.log(
			`[indexnow:dry-run] Validated key (${payload.keyLocation}) and prepared ${payload.urlList.length} URLs for ${INDEXNOW_ENDPOINT}`
		);
		console.log(JSON.stringify(payload, null, 2));
		return payload;
	}

	const response = await fetch(INDEXNOW_ENDPOINT, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json; charset=utf-8'
		},
		body: JSON.stringify(payload)
	});

	if (!response.ok) {
		const body = await response.text().catch(() => '');
		throw new Error(
			`IndexNow submission failed with HTTP ${response.status} ${response.statusText}${body ? `: ${body}` : ''}`
		);
	}

	console.log(
		`[indexnow] Submitted ${payload.urlList.length} URLs for ${payload.host} (HTTP ${response.status}).`
	);
	return payload;
}

const isMain =
	typeof process.argv[1] === 'string' &&
	import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isMain) {
	run().catch((error) => {
		console.error(`[indexnow] ${error instanceof Error ? error.message : String(error)}`);
		process.exitCode = 1;
	});
}
