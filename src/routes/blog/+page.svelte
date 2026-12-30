<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import { formatBlogDate } from '#lib/data/blog.js';
	import { buildBlogIndexStructuredData, type BreadcrumbItem } from '#lib/data/seo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const breadcrumbs: BreadcrumbItem[] = [
		{ name: 'Home', href: '/' },
		{ name: 'Blog', href: '/blog' }
	];

	let jsonLd = $derived(buildBlogIndexStructuredData(breadcrumbs, data.posts));
</script>

<svelte:head>
	<title>Blog | Komma Engineering &amp; Local AI Essays</title>
	<meta
		name="description"
		content="Engineering essays, local AI model guides, and architecture deep dives from the Komma team."
	/>
	<meta property="og:title" content="Blog | Komma Engineering & Local AI Essays" />
	<meta
		property="og:description"
		content="Engineering essays, local AI model guides, and architecture deep dives from the Komma team."
	/>
	<meta name="twitter:title" content="Blog | Komma Engineering & Local AI Essays" />
	<meta
		name="twitter:description"
		content="Engineering essays, local AI model guides, and architecture deep dives from the Komma team."
	/>
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="doc-wrap">
	<article class="doc-sheet">
		<div class="doc-content">
			<header class="doc-header">
				<Breadcrumbs items={breadcrumbs} />
				<div class="header-row">
					<h1 class="doc-title">Blog</h1>
					<a href="/rss.xml" class="rss-link" aria-label="Subscribe via RSS feed">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="14"
							height="14"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="M4 11a9 9 0 0 1 9 9" />
							<path d="M4 4a16 16 0 0 1 16 16" />
							<circle cx="5" cy="19" r="1" />
						</svg>
						<span>RSS</span>
					</a>
				</div>
				<p class="doc-intro">
					Engineering essays, local model evaluations, and architecture notes on building offline
					voice typing and bot-free local AI meeting notes in native Rust and GPUI.
				</p>
			</header>

			<section class="posts-section" aria-label="Published articles">
				<ul class="post-list">
					{#each data.posts as post (post.slug)}
						<li class="post-item">
							<a href="/blog/{post.slug}" class="post-link">
								<div class="post-meta">
									<time datetime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
									<span class="meta-dot" aria-hidden="true">&middot;</span>
									<span>{post.readingTimeLabel}</span>
								</div>

								<div class="post-headline-row">
									<h2 class="post-title">{post.title}</h2>
									<span class="post-arrow" aria-hidden="true">&rarr;</span>
								</div>

								<p class="post-summary">{post.description}</p>

								<ul class="tag-list" aria-label="Topics">
									{#each post.tags as tag (tag)}
										<li class="tag-pill">{tag}</li>
									{/each}
								</ul>
							</a>
						</li>
					{/each}
				</ul>
			</section>

			<p class="cross-note">
				Want to inspect the local models directly? Visit
				<a href="/models" class="inline-link">Models</a> or
				<a href="/download" class="inline-link">Download Komma</a> for a 7-day free trial on
				Windows and macOS.
			</p>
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
		max-width: 720px;
	}

	.header-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
	}

	.doc-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2.125rem, 4.4vw, 3rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.rss-link {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 6px 12px;
		border-radius: 999px;
		border: 1px solid var(--border-default);
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--text-secondary);
		background-color: var(--bg-primary);
		transition:
			color 140ms ease,
			border-color 140ms ease,
			background-color 140ms ease;
	}

	.rss-link:hover {
		color: var(--text-primary);
		border-color: var(--text-muted);
		background-color: var(--bg-hover);
	}

	.doc-intro {
		margin: 14px 0 0;
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 450;
		line-height: 1.62;
		color: var(--text-secondary);
		max-width: 62ch;
	}

	.posts-section {
		margin-top: 36px;
	}

	.post-list {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--border-subtle);
	}

	.post-item {
		border-bottom: 1px solid var(--border-subtle);
	}

	.post-link {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 24px 0;
	}

	.post-link:hover .post-title {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.post-link:hover .post-arrow {
		transform: translateX(3px);
		color: var(--text-primary);
	}

	.post-meta {
		display: flex;
		align-items: center;
		gap: 8px;
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 450;
		color: var(--text-muted);
	}

	.meta-dot {
		color: var(--text-faint);
	}

	.post-headline-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
	}

	.post-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.1875rem, 2.2vw, 1.4375rem);
		font-weight: 400;
		line-height: 1.28;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.post-arrow {
		font-family: var(--font-sans);
		font-size: 1rem;
		color: var(--text-muted);
		flex-shrink: 0;
		transition:
			transform 150ms ease,
			color 150ms ease;
	}

	.post-summary {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
		max-width: 64ch;
	}

	.tag-list {
		margin: 4px 0 0;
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

	.cross-note {
		margin: 32px 0 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.62;
		color: var(--text-secondary);
	}

	.inline-link {
		color: var(--text-primary);
		text-decoration: underline;
		text-decoration-color: var(--border-default);
		text-underline-offset: 3px;
		transition: text-decoration-color 140ms ease;
	}

	.inline-link:hover {
		text-decoration-color: var(--text-primary);
	}

	@media (max-width: 768px) {
		.doc-wrap {
			padding: 16px 12px 12px;
		}

		.doc-sheet {
			border-radius: 16px;
			padding: 28px 20px 40px;
		}

		.post-link {
			padding: 20px 0;
		}
	}
</style>
