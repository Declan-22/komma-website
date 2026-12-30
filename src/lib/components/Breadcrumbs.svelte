<script lang="ts">
	import type { BreadcrumbItem } from '#lib/data/seo.js';

	interface Props {
		items: BreadcrumbItem[];
	}

	let { items }: Props = $props();
</script>

<nav class="breadcrumbs" aria-label="Breadcrumb">
	<ol class="breadcrumb-list">
		{#each items as item, index (item.href)}
			<li class="breadcrumb-item">
				{#if index < items.length - 1}
					<a href={item.href} class="breadcrumb-link">{item.name}</a>
					<span class="breadcrumb-sep" aria-hidden="true">/</span>
				{:else}
					<span class="breadcrumb-current" aria-current="page">{item.name}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>

<style>
	.breadcrumbs {
		margin-bottom: 18px;
	}

	.breadcrumb-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 450;
		color: var(--text-muted);
	}

	.breadcrumb-item {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.breadcrumb-link {
		color: var(--text-muted);
		transition: color 140ms ease;
	}

	.breadcrumb-link:hover {
		color: var(--text-primary);
	}

	.breadcrumb-sep {
		color: var(--text-faint);
		user-select: none;
	}

	.breadcrumb-current {
		color: var(--text-secondary);
	}
</style>
