<script lang="ts">
	import { formatBlogDate } from '#lib/data/blogFormat.js';
	import { buildBlogPostStructuredData, type BreadcrumbItem } from '#lib/data/seo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let post = $derived(data.post);
	let relatedPosts = $derived(data.relatedPosts);

	let breadcrumbs = $derived<BreadcrumbItem[]>([
		{ name: 'Home', href: '/' },
		{ name: 'Blog', href: '/blog' },
		{ name: post.title, href: `/blog/${post.slug}` }
	]);

	let jsonLd = $derived(buildBlogPostStructuredData(post, breadcrumbs));
	let isGeneratedOgCard = $derived(post.ogImage.includes('/og/'));
	let ogImageWidth = $derived(isGeneratedOgCard ? '1200' : '1600');
	let ogImageHeight = $derived(isGeneratedOgCard ? '630' : '840');
</script>

<svelte:head>
	<title>{post.metaTitle ?? post.title} | Komma</title>
	<meta name="description" content={post.description} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={post.title} />
	<meta property="og:description" content={post.description} />
	<meta property="og:image" content={post.ogImage} />
	<meta property="og:image:secure_url" content={post.ogImage} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content={ogImageWidth} />
	<meta property="og:image:height" content={ogImageHeight} />
	<meta property="og:image:alt" content={post.title} />
	<meta property="article:published_time" content={post.publishedAt} />
	<meta property="article:modified_time" content={post.updatedAt} />
	<meta property="article:author" content="https://komma.so/blog" />
	{#each post.tags as tag (tag)}
		<meta property="article:tag" content={tag} />
	{/each}
	<meta name="twitter:title" content={post.title} />
	<meta name="twitter:description" content={post.description} />
	<meta name="twitter:image" content={post.ogImage} />
	<meta name="twitter:image:alt" content={post.title} />
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<article class="article-page">
	<div class="back-row">
		<a href="/blog" class="back-link">&larr; Back to Blog</a>
	</div>

	<header class="article-header">
		<h1 class="article-title">{post.title}</h1>
		<p class="article-subtitle">{post.description}</p>
		<div class="article-meta">
			<time datetime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
			<span aria-hidden="true">&middot;</span>
			<span>{post.readingTimeLabel}</span>
		</div>
	</header>

	<div class="prose">
		{@html post.html}
	</div>

	{#if relatedPosts.length > 0}
		<footer class="article-footer">
			<h2 class="related-heading">More from the blog</h2>
			<ul class="related-list">
				{#each relatedPosts as related (related.slug)}
					<li>
						<a href="/blog/{related.slug}" class="related-link">
							<span class="related-title">{related.title}</span>
							<span class="related-meta">{formatBlogDate(related.publishedAt)}</span>
						</a>
					</li>
				{/each}
			</ul>
		</footer>
	{/if}
</article>

<style>
	.article-page {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(28px, 4.5vh, 48px) clamp(16px, 3vw, 32px) clamp(64px, 10vh, 112px);
	}

	.back-row {
		margin-bottom: clamp(28px, 4.5vh, 48px);
	}

	.back-link {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-sans);
		font-size: 0.84375rem;
		font-weight: 450;
		color: var(--text-muted);
		transition: color 140ms ease;
	}

	.back-link:hover {
		color: var(--text-primary);
	}

	.article-header {
		max-width: 640px;
		margin: 0 auto clamp(36px, 5.5vh, 52px);
		text-align: center;
	}

	.article-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.85rem, 3.8vw, 2.55rem);
		font-weight: 400;
		line-height: 1.14;
		letter-spacing: -0.03em;
		color: var(--text-primary);
	}

	.article-subtitle {
		margin: 12px auto 0;
		max-width: 54ch;
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 450;
		line-height: 1.58;
		color: var(--text-muted);
	}

	.article-meta {
		margin-top: 12px;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 450;
		color: var(--text-faint);
	}

	.prose {
		max-width: 600px;
		margin: 0 auto;
		font-family: var(--font-sans);
		font-size: 0.96875rem;
		font-weight: 450;
		line-height: 1.74;
		color: var(--text-secondary);
	}

	.prose :global(h2) {
		margin: 38px 0 12px;
		scroll-margin-top: 88px;
		font-family: var(--font-sans);
		font-size: 1.25rem;
		font-weight: 650;
		line-height: 1.3;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.prose :global(h3) {
		margin: 26px 0 8px;
		scroll-margin-top: 88px;
		font-family: var(--font-sans);
		font-size: 1.03125rem;
		font-weight: 600;
		line-height: 1.35;
		letter-spacing: -0.015em;
		color: var(--text-primary);
	}

	.prose :global(p) {
		margin: 0 0 18px;
	}

	.prose :global(strong) {
		font-weight: 600;
		color: var(--text-primary);
	}

	.prose :global(a) {
		color: var(--text-primary);
		text-decoration: underline;
		text-decoration-color: var(--border-default);
		text-underline-offset: 3px;
		transition: text-decoration-color 140ms ease;
	}

	.prose :global(a:hover) {
		text-decoration-color: var(--text-primary);
	}

	.prose :global(ul),
	.prose :global(ol) {
		margin: 0 0 18px;
		padding-left: 20px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.prose :global(blockquote) {
		margin: 22px 0;
		padding: 2px 0 2px 16px;
		border-left: 2px solid var(--border-default);
		color: var(--text-secondary);
	}

	.prose :global(code) {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.85em;
		padding: 2px 5px;
		border-radius: 5px;
		background-color: var(--bg-secondary);
		color: var(--text-primary);
	}

	.prose :global(pre) {
		margin: 22px 0;
		padding: 16px 18px;
		border-radius: 12px;
		background-color: var(--bg-secondary);
		overflow-x: auto;
	}

	.prose :global(pre:focus-visible) {
		outline: 2px solid var(--text-primary);
		outline-offset: 2px;
	}

	.prose :global(pre code) {
		padding: 0;
		background: none;
		font-size: 0.84375rem;
		line-height: 1.55;
	}

	.prose :global(.table-scroll) {
		width: 100%;
		margin: 24px 0;
		overflow-x: auto;
	}

	.prose :global(table) {
		width: 100%;
		min-width: 480px;
		border-collapse: collapse;
		text-align: left;
		font-family: var(--font-sans);
	}

	.prose :global(thead th) {
		padding: 10px 14px 10px 0;
		font-size: 0.78125rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		color: var(--text-muted);
		border-bottom: 1px solid var(--border-default);
	}

	.prose :global(tbody tr) {
		border-bottom: 1px solid var(--border-subtle);
	}

	.prose :global(tbody td) {
		padding: 12px 14px 12px 0;
		vertical-align: top;
		font-size: 0.875rem;
		line-height: 1.55;
		color: var(--text-secondary);
	}

	.prose :global(tbody td:first-child) {
		font-weight: 550;
		color: var(--text-primary);
	}

	.article-footer {
		max-width: 600px;
		margin: 56px auto 0;
		padding-top: 24px;
		border-top: 1px solid var(--border-subtle);
	}

	.related-heading {
		margin: 0 0 14px;
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--text-muted);
	}

	.related-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.related-link {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		font-family: var(--font-sans);
	}

	.related-title {
		font-size: 0.90625rem;
		font-weight: 500;
		color: var(--text-primary);
	}

	.related-link:hover .related-title {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.related-meta {
		font-size: 0.8125rem;
		color: var(--text-faint);
		flex-shrink: 0;
	}

	@media (max-width: 768px) {
		.article-page {
			padding: 24px 16px 64px;
		}

		.related-link {
			flex-direction: column;
			gap: 2px;
		}
	}
</style>
