<script lang="ts">
	import { buildBlogIndexStructuredData, type BreadcrumbItem } from '#lib/data/seo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $state('');
	let activeCategory = $state('All');

	const breadcrumbs: BreadcrumbItem[] = [
		{ name: 'Home', href: '/' },
		{ name: 'Blog', href: '/blog' }
	];

	let categories = $derived.by(() => {
		const counts = new Map<string, number>();
		for (const post of data.posts) {
			const primary = post.tags[0];
			if (primary) {
				counts.set(primary, (counts.get(primary) ?? 0) + 1);
			}
		}
		const sorted = Array.from(counts.entries())
			.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
			.map(([name, count]) => ({ name, count }));

		return [{ name: 'All', count: data.posts.length }, ...sorted];
	});

	let filteredPosts = $derived.by(() => {
		const q = query.trim().toLowerCase();
		return data.posts.filter((post) => {
			const matchesCategory = activeCategory === 'All' || post.tags[0] === activeCategory;
			if (!matchesCategory) return false;
			if (!q) return true;
			return (
				post.title.toLowerCase().includes(q) ||
				post.description.toLowerCase().includes(q) ||
				post.tags.some((t) => t.toLowerCase().includes(q))
			);
		});
	});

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

<section class="blog-page">
	<header class="blog-header">
		<h1 class="blog-title">Blog</h1>
		<p class="blog-subtitle">Latest from the Komma team</p>
	</header>

	<div class="blog-layout">
		<aside class="blog-sidebar" aria-label="Filter articles">
			<div class="search-wrap">
				<svg
					class="search-icon"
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
					<circle cx="11" cy="11" r="8" />
					<path d="m21 21-4.3-4.3" />
				</svg>
				<input
					type="text"
					bind:value={query}
					placeholder="Search"
					aria-label="Search blog posts"
					class="search-input"
				/>
			</div>

			<ul class="category-list">
				{#each categories as cat (cat.name)}
					<li class={{ 'category-sub': cat.name !== 'All' }}>
						<button
							type="button"
							class={['category-btn', { active: activeCategory === cat.name }]}
							onclick={() => (activeCategory = cat.name)}
						>
							<span>{cat.name}</span>
							<span class="category-count">[{cat.count}]</span>
						</button>
					</li>
				{/each}
			</ul>
		</aside>

		<div class="posts-col">
			{#if filteredPosts.length === 0}
				<p class="empty-state">No articles match your search.</p>
			{:else}
				<ul class="post-list">
					{#each filteredPosts as post (post.slug)}
						<li>
							<a href="/blog/{post.slug}" class="post-card">
								<div class="post-card-body">
									<div class="post-title-row">
										<h2 class="post-title">{post.title}</h2>
										<span class="post-arrow" aria-hidden="true">&rarr;</span>
									</div>
									<p class="post-desc">{post.description}</p>
								</div>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</section>

<style>
	.blog-page {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(44px, 7vh, 76px) clamp(16px, 3vw, 32px) clamp(64px, 10vh, 112px);
	}

	.blog-header {
		margin-bottom: clamp(32px, 5vh, 48px);
	}

	.blog-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2rem, 4vw, 2.75rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.blog-subtitle {
		margin: 8px 0 0;
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 450;
		color: var(--text-muted);
	}

	.blog-layout {
		display: grid;
		grid-template-columns: 220px minmax(0, 1fr);
		gap: clamp(28px, 5vw, 56px);
		align-items: start;
	}

	.blog-sidebar {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	.search-wrap {
		position: relative;
		display: flex;
		align-items: center;
	}

	.search-icon {
		position: absolute;
		left: 11px;
		color: var(--text-muted);
		pointer-events: none;
	}

	.search-input {
		width: 100%;
		height: 36px;
		padding: 0 12px 0 32px;
		border-radius: 10px;
		border: none;
		background-color: var(--bg-secondary);
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 450;
		color: var(--text-primary);
		outline: none;
		transition: background-color 140ms ease;
	}

	.search-input::placeholder {
		color: var(--text-muted);
	}

	.search-input:focus {
		background-color: var(--bg-hover);
	}

	.category-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.category-sub {
		padding-left: 6px;
	}

	.category-btn {
		display: inline-flex;
		align-items: baseline;
		gap: 7px;
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 450;
		color: var(--text-muted);
		text-align: left;
		transition: color 140ms ease;
	}

	.category-btn:hover {
		color: var(--text-primary);
	}

	.category-btn.active {
		font-weight: 600;
		color: var(--text-primary);
	}

	.category-count {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.78125rem;
		font-weight: 400;
		color: var(--text-faint);
	}

	.category-btn.active .category-count {
		color: var(--text-muted);
	}

	.posts-col {
		min-width: 0;
	}

	.post-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.post-card {
		display: flex;
		align-items: center;
		gap: 24px;
		padding: 18px 22px;
		border-radius: 16px;
		background-color: transparent;
		transition: background-color 150ms ease;
	}

	.post-card:hover {
		background-color: var(--bg-secondary);
	}

	.post-card:hover .post-arrow {
		opacity: 1;
		transform: translateX(0);
	}

	.post-card-body {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
		flex: 1;
	}

	.post-title-row {
		display: inline-flex;
		align-items: baseline;
		gap: 7px;
		flex-wrap: wrap;
	}

	.post-title {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.96875rem;
		font-weight: 600;
		line-height: 1.35;
		letter-spacing: -0.015em;
		color: var(--text-primary);
	}

	.post-arrow {
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		color: var(--text-primary);
		opacity: 0;
		transform: translateX(-4px);
		transition:
			opacity 150ms ease,
			transform 150ms ease;
	}

	.post-desc {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 450;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.empty-state {
		margin: 0;
		padding: 20px 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		color: var(--text-muted);
	}

	@media (max-width: 768px) {
		.blog-page {
			padding: 32px 16px 64px;
		}

		.blog-layout {
			grid-template-columns: 1fr;
			gap: 24px;
		}

		.category-list {
			flex-direction: row;
			flex-wrap: wrap;
			gap: 10px 16px;
		}

		.category-sub {
			padding-left: 0;
		}

		.post-card {
			padding: 18px 20px;
		}
	}
</style>
