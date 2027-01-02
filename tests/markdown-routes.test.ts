import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { parse as parseYaml } from 'yaml';
import { handle } from '../src/hooks.server.ts';
import type { BlogPost } from '../src/lib/data/blogFormat.ts';
import { buildLlmsFullMarkdown } from '../src/lib/data/llmsFull.ts';
import { buildLlmsTxtMarkdown, LLMS_DISCOVERY_LINK_HEADER } from '../src/lib/data/llmsTxt.ts';
import {
	buildCanonicalLinkHeader,
	buildDiscoveryLinkHeader,
	getPageMarkdownAlternateUrl,
	parseNegotiatedContentPath,
	prefersMarkdownAcceptHeader
} from '../src/lib/data/markdownDiscovery.ts';
import {
	escapeMarkdownTableCell,
	normalizeMarkdownHeadingLevels,
	renderBlogPostMarkdown,
	renderComparisonMarkdown,
	renderUseCaseMarkdown
} from '../src/lib/data/markdownRenderers.ts';
import {
	CLOUDFLARE_WORKER_ENTRY_REL_PATH,
	patchCloudflareWorkerScript
} from '../src/lib/server/cloudflareWorkerPatch.ts';
import { COMPARISONS } from '../src/lib/server/comparisons.ts';
import { USE_CASES } from '../src/lib/server/useCases.ts';
import { GET as getUseCaseMarkdown } from '../src/routes/use-cases/[slug].md/+server.ts';
import { GET as getComparisonMarkdown } from '../src/routes/vs/[slug].md/+server.ts';

const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const RAW_HTML_TAG_REGEX = /<[a-z][^>]*>/i;

function loadPublishedBlogPostsFromDisk(): BlogPost[] {
	const blogDir = new URL('../src/content/blog/', import.meta.url);
	const files = readdirSync(blogDir).filter((file) => file.endsWith('.md'));

	return files
		.map((file): BlogPost => {
			const raw = readFileSync(new URL(file, blogDir), 'utf8');
			const match = raw.match(FRONTMATTER_REGEX);
			assert.ok(match, `Missing frontmatter in ${file}`);
			const fm = parseYaml(match[1]) as Record<string, unknown>;
			return {
				title: String(fm.title),
				slug: String(fm.slug),
				description: String(fm.description),
				publishedAt: String(fm.publishedAt),
				updatedAt: String(fm.updatedAt),
				author: String(fm.author),
				tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
				draft: Boolean(fm.draft),
				ogImage: fm.ogImage ? String(fm.ogImage) : 'https://komma.so/og-banner.png',
				readingTimeMinutes: 5,
				readingTimeLabel: '5 min read',
				markdown: match[2].trim(),
				html: '',
				toc: []
			};
		})
		.filter((post) => !post.draft)
		.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

async function runThroughHook(
	urlString: string,
	resolver: () => Promise<Response> | Response,
	options?: { method?: string; routeId?: string | null; accept?: string; headers?: Record<string, string> }
): Promise<Response> {
	const headers = new Headers(options?.headers);
	if (options?.accept !== undefined) {
		headers.set('Accept', options.accept);
	}
	const request = new Request(urlString, { method: options?.method ?? 'GET', headers });
	const url = new URL(urlString);
	const event = {
		request,
		url,
		...(options?.routeId !== undefined ? { route: { id: options.routeId } } : {}),
		getClientAddress: () => '127.0.0.1'
	} as unknown as Parameters<typeof handle>[0]['event'];

	return handle({
		event,
		resolve: async () => resolver()
	});
}

test('prefersMarkdownAcceptHeader evaluates RFC 9110 quality weights and never triggers on wildcards or ties', () => {
	// Explicit text/markdown preferred over text/html
	assert.equal(prefersMarkdownAcceptHeader('text/markdown'), true);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown; charset=utf-8'), true);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown;q=1.0, text/html;q=0.8'), true);
	assert.equal(prefersMarkdownAcceptHeader('text/html;q=0.5, text/markdown;q=0.9'), true);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown, */*;q=0.8'), true);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown;q=0.9, text/*;q=0.5'), true);
	assert.equal(prefersMarkdownAcceptHeader('TEXT/MARKDOWN;Q=0.9, TEXT/HTML;Q=0.8'), true);

	// Standard browser Accept headers and wildcards must always receive HTML
	assert.equal(
		prefersMarkdownAcceptHeader('text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'),
		false
	);
	assert.equal(prefersMarkdownAcceptHeader('*/*'), false);
	assert.equal(prefersMarkdownAcceptHeader('text/*'), false);
	assert.equal(prefersMarkdownAcceptHeader(''), false);
	assert.equal(prefersMarkdownAcceptHeader(null), false);
	assert.equal(prefersMarkdownAcceptHeader(undefined), false);

	// Equal priority (ties) and lower priority must receive HTML
	assert.equal(prefersMarkdownAcceptHeader('text/html, text/markdown'), false);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown, text/html'), false);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown;q=0.9, text/html;q=0.9'), false);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown;q=0.5, text/html;q=0.9'), false);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown;q=0.5, */*;q=0.8'), false);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown;q=0'), false);
	assert.equal(prefersMarkdownAcceptHeader('text/markdown;q=invalid'), false);
});

test('normalizeMarkdownHeadingLevels shifts headings cleanly and preserves comments inside fenced code blocks', () => {
	const input = [
		'## Section One',
		'',
		'```bash',
		'# shell comment that must not be shifted',
		'echo "hello"',
		'```',
		'',
		'### Subsection',
		'',
		'~~~~~python',
		'# python comment',
		'~~~~~',
		'',
		'##### Deep Heading'
	].join('\n');

	const shifted = normalizeMarkdownHeadingLevels(input, 2);
	assert.equal(shifted.includes('#### Section One'), true);
	assert.equal(shifted.includes('# shell comment that must not be shifted'), true);
	assert.equal(shifted.includes('### shell comment'), false);
	assert.equal(shifted.includes('##### Subsection'), true);
	assert.equal(shifted.includes('# python comment'), true);
	assert.equal(shifted.includes('###### Deep Heading'), true);
});

test('getPageMarkdownAlternateUrl and buildDiscoveryLinkHeader emit per-page .md URLs only for content detail pages', () => {
	assert.equal(
		getPageMarkdownAlternateUrl('/blog/rust-gpui-30mb-idle-memory-architecture', '/blog/[slug]'),
		'https://komma.so/blog/rust-gpui-30mb-idle-memory-architecture.md'
	);
	assert.equal(
		getPageMarkdownAlternateUrl('/vs/otter-ai', '/vs/[slug]'),
		'https://komma.so/vs/otter-ai.md'
	);
	assert.equal(
		getPageMarkdownAlternateUrl('/use-cases/lawyers/', '/use-cases/[slug]'),
		'https://komma.so/use-cases/lawyers.md'
	);

	// Non-detail or non-content routes return null
	for (const path of ['/', '/blog', '/vs', '/use-cases', '/pricing', '/success', '/api/trial', '/vs/otter-ai.md', '/blog/post.md']) {
		assert.equal(getPageMarkdownAlternateUrl(path), null, `Expected null for ${path}`);
	}

	assert.equal(
		buildDiscoveryLinkHeader('/vs/otter-ai', '/vs/[slug]'),
		`<https://komma.so/vs/otter-ai.md>; rel="alternate"; type="text/markdown", ${LLMS_DISCOVERY_LINK_HEADER}`
	);
	assert.equal(buildDiscoveryLinkHeader('/pricing', '/pricing'), LLMS_DISCOVERY_LINK_HEADER);

	assert.deepEqual(parseNegotiatedContentPath('/vs/otter-ai'), {
		kind: 'vs',
		slug: 'otter-ai',
		canonicalPath: '/vs/otter-ai'
	});
	assert.deepEqual(parseNegotiatedContentPath('/blog/some-post'), {
		kind: 'blog',
		slug: 'some-post',
		canonicalPath: '/blog/some-post'
	});
	assert.equal(parseNegotiatedContentPath('/vs/otter-ai.md'), null);
	assert.equal(parseNegotiatedContentPath('/blog/some-post.md'), null);
	assert.equal(parseNegotiatedContentPath('/blog/some-post/__data.json'), null);
});

test('/vs/[slug].md and /use-cases/[slug].md endpoints return 200 with canonical Link header for all slugs and 404 for unknown slugs', async () => {
	assert.equal(COMPARISONS.length, 23);
	let totalComparisonRows = 0;
	let totalComparisonFaqs = 0;

	for (const comparison of COMPARISONS) {
		const response = await getComparisonMarkdown({
			params: { slug: comparison.slug }
		} as Parameters<typeof getComparisonMarkdown>[0]);

		assert.equal(response.status, 200, `Expected 200 for /vs/${comparison.slug}.md`);
		assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
		assert.equal(
			response.headers.get('link'),
			buildCanonicalLinkHeader(`/vs/${comparison.slug}`)
		);

		const body = await response.text();
		assert.equal(RAW_HTML_TAG_REGEX.test(body), false, `Found raw HTML in /vs/${comparison.slug}.md`);
		assert.equal(body.startsWith(`# ${comparison.headline}\n`), true);

		for (const row of comparison.rows) {
			totalComparisonRows++;
			assert.equal(
				body.includes(escapeMarkdownTableCell(row.feature)),
				true,
				`Missing row "${row.feature}" in /vs/${comparison.slug}.md`
			);
			assert.equal(
				body.includes(escapeMarkdownTableCell(row.competitor)),
				true,
				`Missing competitor cell for "${row.feature}" in /vs/${comparison.slug}.md`
			);
		}

		for (const faq of comparison.faqs) {
			totalComparisonFaqs++;
			assert.equal(body.includes(faq.question), true, `Missing FAQ question in /vs/${comparison.slug}.md`);
			assert.equal(body.includes(faq.answer), true, `Missing FAQ answer in /vs/${comparison.slug}.md`);
		}
	}

	assert.equal(totalComparisonRows, 180);
	assert.equal(totalComparisonFaqs, 70);

	const missingComparison = await getComparisonMarkdown({
		params: { slug: 'non-existent-competitor' }
	} as Parameters<typeof getComparisonMarkdown>[0]);
	assert.equal(missingComparison.status, 404);

	assert.equal(USE_CASES.length, 15);
	let totalUseCaseItems = 0;

	for (const useCase of USE_CASES) {
		const response = await getUseCaseMarkdown({
			params: { slug: useCase.slug }
		} as Parameters<typeof getUseCaseMarkdown>[0]);

		assert.equal(response.status, 200, `Expected 200 for /use-cases/${useCase.slug}.md`);
		assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
		assert.equal(
			response.headers.get('link'),
			buildCanonicalLinkHeader(`/use-cases/${useCase.slug}`)
		);

		const body = await response.text();
		assert.equal(RAW_HTML_TAG_REGEX.test(body), false, `Found raw HTML in /use-cases/${useCase.slug}.md`);
		assert.equal(body.startsWith(`# Komma for ${useCase.role}\n`), true);

		for (const guarantee of useCase.privacyGuarantees) {
			totalUseCaseItems++;
			assert.equal(body.includes(guarantee.title), true);
			assert.equal(body.includes(guarantee.detail), true);
		}
		for (const step of useCase.workflowSteps) {
			totalUseCaseItems++;
			assert.equal(body.includes(step.title), true);
			assert.equal(body.includes(step.description), true);
			assert.equal(body.includes(step.kommaFeature), true);
		}
		for (const model of useCase.localModelNotes) {
			totalUseCaseItems++;
			assert.equal(body.includes(model.name), true);
			assert.equal(body.includes(model.whyItFits), true);
		}
		for (const faq of useCase.faqs) {
			totalUseCaseItems++;
			assert.equal(body.includes(faq.question), true);
			assert.equal(body.includes(faq.answer), true);
		}
	}

	assert.equal(totalUseCaseItems, 180);

	const missingUseCase = await getUseCaseMarkdown({
		params: { slug: 'non-existent-role' }
	} as Parameters<typeof getUseCaseMarkdown>[0]);
	assert.equal(missingUseCase.status, 404);
});

test('/blog/[slug].md endpoint wires getPublishedPostBySlug (excluding drafts) and renderBlogPostMarkdown produces HTML-free Markdown for all 12 posts', () => {
	const blogMdEndpoint = readFileSync(
		new URL('../src/routes/blog/[slug].md/+server.ts', import.meta.url),
		'utf8'
	);
	assert.equal(blogMdEndpoint.includes('getPublishedPostBySlug'), true);
	assert.equal(blogMdEndpoint.includes('renderBlogPostMarkdown'), true);
	assert.equal(blogMdEndpoint.includes('buildPageMarkdownHeaders'), true);
	assert.equal(blogMdEndpoint.includes('status: 404'), true);

	const posts = loadPublishedBlogPostsFromDisk();
	assert.equal(posts.length, 12);

	for (const post of posts) {
		const rendered = renderBlogPostMarkdown(post);
		assert.equal(RAW_HTML_TAG_REGEX.test(rendered), false, `Found raw HTML in blog ${post.slug}`);
		assert.equal(rendered.startsWith(`# ${post.title}\n`), true);
		assert.equal(rendered.includes(`https://komma.so/blog/${post.slug}`), true);
		assert.equal(rendered.includes(post.markdown), true);
	}
});

test('hooks.server.ts negotiates Markdown on GET/HEAD for /vs/[slug] and /use-cases/[slug] with Vary: Accept and preserves HTML for browsers', async () => {
	// GET with Accept: text/markdown on /vs/otter-ai
	let resolverCalled = false;
	const vsMarkdownResponse = await runThroughHook(
		'https://komma.so/vs/otter-ai',
		() => {
			resolverCalled = true;
			return new Response('<html></html>', {
				status: 200,
				headers: { 'Content-Type': 'text/html; charset=utf-8' }
			});
		},
		{ routeId: '/vs/[slug]', accept: 'text/markdown' }
	);
	assert.equal(resolverCalled, false, 'Negotiated Markdown response should bypass HTML resolve');
	assert.equal(vsMarkdownResponse.status, 200);
	assert.equal(vsMarkdownResponse.headers.get('content-type'), 'text/markdown; charset=utf-8');
	assert.equal(vsMarkdownResponse.headers.get('vary'), 'Accept');
	assert.equal(
		vsMarkdownResponse.headers.get('link'),
		'<https://komma.so/vs/otter-ai>; rel="canonical"'
	);
	const vsMarkdownBody = await vsMarkdownResponse.text();
	assert.equal(vsMarkdownBody.startsWith('# Komma vs Otter.ai\n'), true);
	assert.equal(RAW_HTML_TAG_REGEX.test(vsMarkdownBody), false);

	// HEAD with Accept: text/markdown on /use-cases/lawyers
	const headResponse = await runThroughHook(
		'https://komma.so/use-cases/lawyers',
		() => new Response('<html></html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
		{ method: 'HEAD', routeId: '/use-cases/[slug]', accept: 'text/markdown;q=0.9, text/html;q=0.5' }
	);
	assert.equal(headResponse.status, 200);
	assert.equal(headResponse.headers.get('content-type'), 'text/markdown; charset=utf-8');
	assert.equal(headResponse.headers.get('vary'), 'Accept');
	assert.equal(
		headResponse.headers.get('link'),
		'<https://komma.so/use-cases/lawyers>; rel="canonical"'
	);
	assert.equal(await headResponse.text(), '');

	// Browser Accept header receives HTML with Vary: Accept and per-page + site-wide Link header
	const browserResponse = await runThroughHook(
		'https://komma.so/vs/otter-ai',
		() =>
			new Response('<!doctype html><html><body>HTML</body></html>', {
				status: 200,
				headers: { 'Content-Type': 'text/html; charset=utf-8' }
			}),
		{
			routeId: '/vs/[slug]',
			accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
		}
	);
	assert.equal(browserResponse.status, 200);
	assert.equal(browserResponse.headers.get('content-type'), 'text/html; charset=utf-8');
	assert.equal(browserResponse.headers.get('vary'), 'Accept');
	assert.equal(
		browserResponse.headers.get('link'),
		`<https://komma.so/vs/otter-ai.md>; rel="alternate"; type="text/markdown", ${LLMS_DISCOVERY_LINK_HEADER}`
	);
	assert.equal((await browserResponse.text()).includes('<body>HTML</body>'), true);

	// Unknown slug with Accept: text/markdown falls through to 404 without Markdown or Link headers
	const unknownResponse = await runThroughHook(
		'https://komma.so/vs/does-not-exist',
		() => new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } }),
		{ routeId: '/vs/[slug]', accept: 'text/markdown' }
	);
	assert.equal(unknownResponse.status, 404);
	assert.equal(unknownResponse.headers.get('link'), null);

	// /success and /api/* never negotiate Markdown even with Accept: text/markdown
	const successResponse = await runThroughHook(
		'https://komma.so/success',
		() => new Response('<html>Success</html>', { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }),
		{ routeId: '/success', accept: 'text/markdown' }
	);
	assert.equal(successResponse.headers.get('content-type'), 'text/html; charset=utf-8');
	assert.equal(successResponse.headers.get('link'), null);
});

test('hooks.server.ts negotiates Markdown on GET/HEAD for /blog/[slug] and preserves HTML for browsers and 404 for unknown slugs', async () => {
	const posts = loadPublishedBlogPostsFromDisk();
	const targetPost = posts[0];
	assert.ok(targetPost, 'Expected at least one published blog post');

	let resolverCalled = false;
	const mdResponse = await runThroughHook(
		`https://komma.so/blog/${targetPost.slug}`,
		() => {
			resolverCalled = true;
			return new Response('<html></html>', {
				status: 200,
				headers: { 'Content-Type': 'text/html; charset=utf-8' }
			});
		},
		{ routeId: '/blog/[slug]', accept: 'text/markdown' }
	);
	assert.equal(resolverCalled, false, 'Negotiated blog Markdown should bypass HTML resolve');
	assert.equal(mdResponse.status, 200);
	assert.equal(mdResponse.headers.get('content-type'), 'text/markdown; charset=utf-8');
	assert.equal(mdResponse.headers.get('vary'), 'Accept');
	assert.equal(
		mdResponse.headers.get('link'),
		`<https://komma.so/blog/${targetPost.slug}>; rel="canonical"`
	);
	const mdBody = await mdResponse.text();
	assert.equal(mdBody.startsWith(`# ${targetPost.title}\n`), true);
	assert.equal(RAW_HTML_TAG_REGEX.test(mdBody), false);

	const headResponse = await runThroughHook(
		`https://komma.so/blog/${targetPost.slug}`,
		() => new Response('<html></html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
		{ method: 'HEAD', routeId: '/blog/[slug]', accept: 'text/markdown;q=0.9, text/html;q=0.5' }
	);
	assert.equal(headResponse.status, 200);
	assert.equal(headResponse.headers.get('content-type'), 'text/markdown; charset=utf-8');
	assert.equal(headResponse.headers.get('vary'), 'Accept');
	assert.equal(
		headResponse.headers.get('link'),
		`<https://komma.so/blog/${targetPost.slug}>; rel="canonical"`
	);
	assert.equal(await headResponse.text(), '');

	const browserResponse = await runThroughHook(
		`https://komma.so/blog/${targetPost.slug}`,
		() =>
			new Response('<!doctype html><html><body>Blog HTML</body></html>', {
				status: 200,
				headers: {
					'Content-Type': 'text/html; charset=utf-8',
					Link: LLMS_DISCOVERY_LINK_HEADER
				}
			}),
		{
			routeId: '/blog/[slug]',
			accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
		}
	);
	assert.equal(browserResponse.status, 200);
	assert.equal(browserResponse.headers.get('vary'), 'Accept');
	assert.equal(
		browserResponse.headers.get('link'),
		`<https://komma.so/blog/${targetPost.slug}.md>; rel="alternate"; type="text/markdown", ${LLMS_DISCOVERY_LINK_HEADER}`
	);

	const unknownBlogResponse = await runThroughHook(
		'https://komma.so/blog/non-existent-blog-post',
		() => new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } }),
		{ routeId: '/blog/[slug]', accept: 'text/markdown' }
	);
	assert.equal(unknownBlogResponse.status, 404);
	assert.equal(unknownBlogResponse.headers.get('link'), null);
});

test('patchCloudflareWorkerScript intercepts negotiated detail paths before prerendered ASSETS short-circuit and enriches browser HTML responses', async () => {
	const adapterWorkerTemplate = readFileSync(
		new URL('../node_modules/@sveltejs/adapter-cloudflare/files/worker.js', import.meta.url),
		'utf8'
	);

	const sampleWorker = adapterWorkerTemplate
		.replace("import { server } from 'SERVER';", '')
		.replace("import { env } from 'cloudflare:workers';", '')
		.replace('BASE_PATH', '""')
		.replaceAll('APP_PATH', '"_app"')
		.replace('MANIFEST_ASSETS', 'new Set(["favicon.ico"])')
		.replace(
			'PRERENDERED',
			'new Set(["/vs/otter-ai", "/vs/otter-ai/__data.json", "/use-cases/lawyers", "/blog/rust-gpui-30mb-idle-memory-architecture", "/pricing"])'
		)
		.replaceAll('ASSETS_BINDING', 'ASSETS');

	const patched = patchCloudflareWorkerScript(sampleWorker);
	assert.equal(patchCloudflareWorkerScript(patched), patched, 'Worker patch must be idempotent');

	let serverRespondCalls = 0;
	let assetsFetchCalls = 0;

	const mockServer = {
		init: async () => {},
		respond: async (req: Request) => {
			serverRespondCalls++;
			const pathname = new URL(req.url).pathname;
			return new Response(req.method === 'HEAD' ? null : `# Markdown for ${pathname}\n`, {
				status: 200,
				headers: {
					'Content-Type': 'text/markdown; charset=utf-8',
					Vary: 'Accept',
					Link: `<https://komma.so${pathname}>; rel="canonical"`
				}
			});
		}
	};

	const mockEnv = {
		ASSETS: {
			fetch: async (req: Request) => {
				assetsFetchCalls++;
				const pathname = new URL(req.url).pathname;
				if (pathname.endsWith('__data.json')) {
					return new Response('{"type":"data"}', {
						status: 200,
						headers: { 'Content-Type': 'application/json' }
					});
				}
				// Simulate immutable headers returned by Cloudflare ASSETS with _headers Vary: Accept
				const res = new Response(`<!doctype html><html><body>${pathname}</body></html>`, {
					status: 200,
					headers: {
						'Content-Type': 'text/html; charset=utf-8',
						Vary: 'Accept'
					}
				});
				Object.defineProperty(res, 'headers', {
					value: new Proxy(res.headers, {
						get(target, prop, receiver) {
							if (prop === 'set' || prop === 'append' || prop === 'delete') {
								return () => {
									throw new TypeError("Can't modify immutable headers.");
								};
							}
							const value = Reflect.get(target, prop, receiver);
							return typeof value === 'function' ? value.bind(target) : value;
						}
					})
				});
				return res;
			}
		}
	};

	const executableBody = patched.replace('export default {', 'return {');
	const workerFactory = new Function('server', 'env', executableBody);
	const worker = workerFactory(mockServer, mockEnv) as {
		fetch: (req: Request, env: typeof mockEnv) => Promise<Response>;
	};

	// 1. Markdown-preferring requests on prerendered /vs, /use-cases, and /blog bypass ASSETS and call server.respond
	for (const path of [
		'/vs/otter-ai',
		'/use-cases/lawyers',
		'/blog/rust-gpui-30mb-idle-memory-architecture'
	]) {
		serverRespondCalls = 0;
		assetsFetchCalls = 0;
		const res = await worker.fetch(
			new Request(`https://komma.so${path}`, { headers: { Accept: 'text/markdown' } }),
			mockEnv
		);
		assert.equal(serverRespondCalls, 1, `Expected server.respond for Markdown GET ${path}`);
		assert.equal(assetsFetchCalls, 0, `Expected zero ASSETS.fetch for Markdown GET ${path}`);
		assert.equal(res.status, 200);
		assert.equal(res.headers.get('content-type'), 'text/markdown; charset=utf-8');
		assert.equal(res.headers.get('vary'), 'Accept');
		assert.equal(res.headers.get('link'), `<https://komma.so${path}>; rel="canonical"`);
	}

	// 2. Browser HTML requests on prerendered detail routes serve static ASSETS HTML with Vary: Accept and per-page Link header
	for (const path of [
		'/vs/otter-ai',
		'/use-cases/lawyers',
		'/blog/rust-gpui-30mb-idle-memory-architecture'
	]) {
		serverRespondCalls = 0;
		assetsFetchCalls = 0;
		const res = await worker.fetch(
			new Request(`https://komma.so${path}`, {
				headers: { Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' }
			}),
			mockEnv
		);
		assert.equal(assetsFetchCalls, 1, `Expected ASSETS.fetch for browser HTML GET ${path}`);
		assert.equal(serverRespondCalls, 0, `Expected zero SSR server.respond for browser HTML GET ${path}`);
		assert.equal(res.status, 200);
		assert.equal(res.headers.get('content-type'), 'text/html; charset=utf-8');
		assert.equal(res.headers.get('vary'), 'Accept');
		assert.equal(
			res.headers.get('link'),
			`<https://komma.so${path}.md>; rel="alternate"; type="text/markdown", ${LLMS_DISCOVERY_LINK_HEADER}`
		);
	}

	// 3. SvelteKit __data.json under a negotiated path still serves directly from ASSETS
	serverRespondCalls = 0;
	assetsFetchCalls = 0;
	const dataRes = await worker.fetch(
		new Request('https://komma.so/vs/otter-ai/__data.json', {
			headers: { Accept: 'text/markdown' }
		}),
		mockEnv
	);
	assert.equal(assetsFetchCalls, 1);
	assert.equal(serverRespondCalls, 0);
	assert.equal(dataRes.headers.get('content-type'), 'application/json');

	// 4. Built Cloudflare Worker output (when present) contains patched negotiation and runWorkerFirst config
	const builtWorkerUrl = new URL(`../${CLOUDFLARE_WORKER_ENTRY_REL_PATH}`, import.meta.url);
	const builtConfigUrl = new URL(
		'../.cloudflare/output/v1/workers/default/worker.config.json',
		import.meta.url
	);
	if (existsSync(builtWorkerUrl) && existsSync(builtConfigUrl)) {
		const builtWorker = readFileSync(builtWorkerUrl, 'utf8');
		assert.equal(builtWorker.includes('parseNegotiatedDetailPath'), true);
		assert.equal(builtWorker.includes('applyNegotiatedHtmlHeaders'), true);
		assert.ok(
			builtWorker.indexOf('prefersMarkdownAcceptHeader(req.headers.get(\'accept\'))') <
				builtWorker.indexOf('prerendered.has(pathname)'),
			'Markdown negotiation check must run before prerendered.has(pathname) short-circuit'
		);

		const builtConfig = JSON.parse(readFileSync(builtConfigUrl, 'utf8')) as {
			assets?: { runWorkerFirst?: string[] | boolean };
		};
		assert.deepEqual(builtConfig.assets?.runWorkerFirst, ['/vs/*', '/use-cases/*', '/blog/*']);
	}
});

test('buildLlmsTxtMarkdown documents per-page .md URL convention for comparisons, use cases, and blog posts', () => {
	const llmsTxt = buildLlmsTxtMarkdown({
		comparisons: COMPARISONS,
		useCases: USE_CASES,
		blogPosts: loadPublishedBlogPostsFromDisk()
	});

	assert.equal(llmsTxt.includes('https://komma.so/vs/{slug}.md'), true);
	assert.equal(llmsTxt.includes('https://komma.so/use-cases/{slug}.md'), true);
	assert.equal(llmsTxt.includes('https://komma.so/blog/{slug}.md'), true);
	assert.equal(llmsTxt.includes('Accept: text/markdown'), true);
	assert.equal(RAW_HTML_TAG_REGEX.test(llmsTxt), false);
});

test('buildLlmsFullMarkdown renders all 9 full blog posts, 124 comparison rows, 49 comparison FAQs, and 108 use-case items with zero HTML', () => {
	const posts = loadPublishedBlogPostsFromDisk();
	const fullMarkdown = buildLlmsFullMarkdown({
		comparisons: COMPARISONS,
		useCases: USE_CASES,
		blogPosts: posts
	});

	assert.equal(RAW_HTML_TAG_REGEX.test(fullMarkdown), false, 'Expected zero raw HTML tags in /llms-full.txt');

	for (const comparison of COMPARISONS) {
		for (const row of comparison.rows) {
			assert.equal(
				fullMarkdown.includes(escapeMarkdownTableCell(row.feature)),
				true,
				`Missing comparison row "${row.feature}" for ${comparison.slug}`
			);
			assert.equal(
				fullMarkdown.includes(escapeMarkdownTableCell(row.competitor)),
				true,
				`Missing comparison competitor value for "${row.feature}" in ${comparison.slug}`
			);
		}
		for (const faq of comparison.faqs) {
			assert.equal(fullMarkdown.includes(faq.question), true, `Missing comparison FAQ question for ${comparison.slug}`);
			assert.equal(fullMarkdown.includes(faq.answer), true, `Missing comparison FAQ answer for ${comparison.slug}`);
		}
	}

	for (const useCase of USE_CASES) {
		for (const guarantee of useCase.privacyGuarantees) {
			assert.equal(fullMarkdown.includes(guarantee.title), true);
			assert.equal(fullMarkdown.includes(guarantee.detail), true);
		}
		for (const step of useCase.workflowSteps) {
			assert.equal(fullMarkdown.includes(step.title), true);
			assert.equal(fullMarkdown.includes(step.description), true);
		}
		for (const model of useCase.localModelNotes) {
			assert.equal(fullMarkdown.includes(model.whyItFits), true);
		}
		for (const faq of useCase.faqs) {
			assert.equal(fullMarkdown.includes(faq.question), true);
			assert.equal(fullMarkdown.includes(faq.answer), true);
		}
	}

	for (const post of posts) {
		const normalizedBody = normalizeMarkdownHeadingLevels(post.markdown, 2);
		assert.equal(
			fullMarkdown.includes(normalizedBody),
			true,
			`Missing full normalized Markdown body for blog post ${post.slug}`
		);
	}
});

test('+layout.svelte emits page-specific Markdown alternate link inside emitIndexableHeadMetadata', () => {
	const layout = readFileSync(new URL('../src/routes/+layout.svelte', import.meta.url), 'utf8');
	assert.equal(layout.includes('getPageMarkdownAlternateUrl'), true);
	assert.equal(layout.includes('href={pageMarkdownUrl}'), true);
	const headStart = layout.indexOf('{#if emitIndexableHeadMetadata}');
	const pageLinkIdx = layout.indexOf('href={pageMarkdownUrl}');
	const rssIdx = layout.indexOf('href="https://komma.so/rss.xml"');
	assert.ok(headStart !== -1 && pageLinkIdx > headStart && pageLinkIdx < rssIdx);
});
