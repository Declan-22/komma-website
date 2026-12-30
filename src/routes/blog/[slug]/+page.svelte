<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import { formatBlogDate } from '#lib/data/blog.js';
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

	let showUpdatedDate = $derived(post.updatedAt !== post.publishedAt);
	let jsonLd = $derived(buildBlogPostStructuredData(post, breadcrumbs));
</script>

<svelte:head>
	<title>{post.title} | Komma Blog</title>
	<meta name="description" content={post.description} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={post.title} />
	<meta property="og:description" content={post.description} />
	<meta property="og:image" content={post.ogImage} />
	<meta property="og:image:secure_url" content={post.ogImage} />
	<meta property="og:image:alt" content={post.title} />
	<meta property="article:published_time" content={post.publishedAt} />
	<meta property="article:modified_time" content={post.updatedAt} />
	<meta property="article:author" content={post.author} />
	{#each post.tags as tag (tag)}
		<meta property="article:tag" content={tag} />
	{/each}
	<meta name="twitter:title" content={post.title} />
	<meta name="twitter:description" content={post.description} />
	<meta name="twitter:image" content={post.ogImage} />
	<meta name="twitter:image:alt" content={post.title} />
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="doc-wrap">
	<article class="doc-sheet">
		<div class="doc-content">
			<header class="doc-header">
				<Breadcrumbs items={breadcrumbs} />
				<h1 class="doc-title">{post.title}</h1>
				<p class="doc-intro">{post.description}</p>

				<div class="article-meta">
					<span>By {post.author}</span>
					<span class="meta-dot" aria-hidden="true">&middot;</span>
					<time datetime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
					{#if showUpdatedDate}
						<span class="meta-dot" aria-hidden="true">&middot;</span>
						<span>
							Updated <time datetime={post.updatedAt}>{formatBlogDate(post.updatedAt)}</time>
						</span>
					{/if}
					<span class="meta-dot" aria-hidden="true">&middot;</span>
					<span>{post.readingTimeLabel}</span>
				</div>

				<ul class="tag-list" aria-label="Topics">
					{#each post.tags as tag (tag)}
						<li class="tag-pill">{tag}</li>
					{/each}
				</ul>
			</header>

			{#if post.toc.length > 0}
				<nav class="toc" aria-label="Table of contents">
					<h2 class="toc-title">On this page</h2>
					<ol class="toc-list">
						{#each post.toc as heading (heading.id)}
							<li class={['toc-item', { 'toc-sub': heading.depth === 3 }]}>
								<a href="#{heading.id}" class="toc-link">{heading.text}</a>
							</li>
						{/each}
					</ol>
				</nav>
			{/if}

			<div class="prose">
				{@html post.html}
			</div>

			<section class="article-footer" aria-labelledby="explore-more-heading">
				<h2 id="explore-more-heading" class="footer-heading">Continue exploring Komma</h2>
				<div class="cta-row">
					<a href="/download" class="cta-primary">Download Komma (7-day free trial)</a>
					<a href="/models" class="cta-secondary">Explore local models</a>
					<a href="/blog" class="cta-secondary">All articles</a>
				</div>

				{#if relatedPosts.length > 0}
					<div class="related-block">
						<h3 class="related-label">More from the blog</h3>
						<ul class="related-list">
							{#each relatedPosts as related (related.slug)}
								<li>
									<a href="/blog/{related.slug}" class="related-link">
										<span class="related-title">{related.title}</span>
										<span class="related-meta">
											{formatBlogDate(related.publishedAt)} &middot; {related.readingTimeLabel}
										</span>
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			</section>
		</div>
	</article>
</div>

<style>
	.doc-wrap {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(24px, 3.5vw, 40px) clamp(16px, 3vw, 32px) clamp(12px, 2vw, 24px);
	}

	.doc-sheet {
		background-color: var(--bg-secondary);
		border-radius: 20px;
		padding: clamp(32px, 5vw, 56px) clamp(24px, 5vw, 56px) clamp(44px, 6vw, 72px);
	}

	.doc-content {
		max-width: 740px;
	}

	.doc-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.9rem, 4vw, 2.75rem);
		font-weight: 400;
		line-height: 1.12;
		letter-spacing: -0.03em;
		color: var(--text-primary);
	}

	.doc-intro {
		margin: 16px 0 0;
		font-family: var(--font-sans);
		font-size: 0.96875rem;
		font-weight: 450;
		line-height: 1.62;
		color: var(--text-secondary);
		max-width: 64ch;
	}

	.article-meta {
		margin-top: 18px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		font-family: var(--font-sans);
		font-size: 0.84375rem;
		font-weight: 450;
		color: var(--text-muted);
	}

	.meta-dot {
		color: var(--text-faint);
	}

	.tag-list {
		margin: 14px 0 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.tag-pill {
		padding: 3px 9px;
		border-radius: 999px;
		border: 1px solid var(--border-subtle);
		background-color: var(--bg-primary);
		font-family: var(--font-sans);
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--text-muted);
	}

	.toc {
		margin-top: 28px;
		padding: 18px 20px;
		border-radius: 14px;
		border: 1px solid var(--border-subtle);
		background-color: var(--bg-primary);
	}

	.toc-title {
		margin: 0 0 10px;
		font-family: var(--font-sans);
		font-size: 0.78125rem;
		font-weight: 600;
		letter-spacing: 0.03em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.toc-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.toc-sub {
		padding-left: 14px;
	}

	.toc-link {
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 450;
		line-height: 1.45;
		color: var(--text-secondary);
		transition: color 140ms ease;
	}

	.toc-link:hover {
		color: var(--text-primary);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.prose {
		margin-top: 34px;
		font-family: var(--font-sans);
		font-size: 0.96875rem;
		font-weight: 450;
		line-height: 1.72;
		color: var(--text-secondary);
	}

	.prose :global(h2) {
		margin: 38px 0 14px;
		scroll-margin-top: 88px;
		font-family: var(--font-serif);
		font-size: clamp(1.3125rem, 2.4vw, 1.5625rem);
		font-weight: 400;
		line-height: 1.25;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.prose :global(h3) {
		margin: 26px 0 10px;
		scroll-margin-top: 88px;
		font-family: var(--font-sans);
		font-size: 1.0625rem;
		font-weight: 600;
		line-height: 1.35;
		letter-spacing: -0.015em;
		color: var(--text-primary);
	}

	.prose :global(p) {
		margin: 0 0 16px;
		max-width: 66ch;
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
		padding-left: 22px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		max-width: 66ch;
	}

	.prose :global(li) {
		padding-left: 2px;
	}

	.prose :global(blockquote) {
		margin: 22px 0;
		padding: 4px 0 4px 16px;
		border-left: 2px solid var(--border-default);
		color: var(--text-secondary);
	}

	.prose :global(code) {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.85em;
		padding: 2px 5px;
		border-radius: 5px;
		background-color: var(--bg-primary);
		color: var(--text-primary);
	}

	.prose :global(pre) {
		margin: 20px 0;
		padding: 16px 18px;
		border-radius: 12px;
		border: 1px solid var(--border-subtle);
		background-color: var(--bg-primary);
		overflow-x: auto;
	}

	.prose :global(pre code) {
		padding: 0;
		background: none;
		font-size: 0.84375rem;
		line-height: 1.55;
	}

	.prose :global(.table-scroll) {
		width: 100%;
		margin: 22px 0;
		overflow-x: auto;
	}

	.prose :global(table) {
		width: 100%;
		min-width: 520px;
		border-collapse: collapse;
		text-align: left;
		font-family: var(--font-sans);
	}

	.prose :global(thead th) {
		padding: 10px 16px 12px 0;
		font-size: 0.78125rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		color: var(--text-muted);
		border-bottom: 1px solid var(--border-default);
	}

	.prose :global(thead th:last-child),
	.prose :global(tbody td:last-child) {
		padding-right: 0;
	}

	.prose :global(tbody tr) {
		border-bottom: 1px solid var(--border-subtle);
	}

	.prose :global(tbody td) {
		padding: 13px 16px 13px 0;
		vertical-align: top;
		font-size: 0.875rem;
		line-height: 1.55;
		color: var(--text-secondary);
	}

	.article-footer {
		margin-top: 44px;
		padding-top: 28px;
		border-top: 1px solid var(--border-subtle);
		display: flex;
		flex-direction: column;
		gap: 22px;
	}

	.footer-heading {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 1.25rem;
		font-weight: 400;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.cta-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}

	.cta-primary,
	.cta-secondary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 9px 15px;
		border-radius: 12px;
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 500;
		transition:
			background-color 140ms ease,
			border-color 140ms ease,
			color 140ms ease;
	}

	.cta-primary {
		background-color: var(--accent);
		color: var(--accent-text);
	}

	.cta-primary:hover {
		background-color: var(--accent-hover);
	}

	.cta-secondary {
		border: 1px solid var(--border-default);
		background-color: var(--bg-primary);
		color: var(--text-primary);
	}

	.cta-secondary:hover {
		background-color: var(--bg-hover);
	}

	.related-block {
		padding-top: 18px;
		border-top: 1px solid var(--border-subtle);
	}

	.related-label {
		margin: 0 0 12px;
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
		flex-direction: column;
		gap: 3px;
	}

	.related-title {
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 550;
		color: var(--text-primary);
	}

	.related-link:hover .related-title {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.related-meta {
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	@media (max-width: 768px) {
		.doc-wrap {
			padding: 16px 12px 12px;
		}

		.doc-sheet {
			border-radius: 16px;
			padding: 28px 20px 40px;
		}
	}
</style>
