<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import DownloadButton from '#lib/components/DownloadButton.svelte';
	import PageFaq from '#lib/components/PageFaq.svelte';
	import { KOMMA_SPECS } from '#lib/data/kommaSpecs.js';
	import { buildPageStructuredData, type BreadcrumbItem } from '#lib/data/seo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let comparison = $derived(data.comparison);
	let relatedComparisons = $derived(data.relatedComparisons);
	let relatedUseCases = $derived(data.relatedUseCases);

	let breadcrumbs = $derived<BreadcrumbItem[]>([
		{ name: 'Home', href: '/' },
		{ name: 'Comparisons', href: '/vs' },
		{ name: comparison.headline, href: `/vs/${comparison.slug}` }
	]);

	let jsonLd = $derived(buildPageStructuredData(breadcrumbs, comparison.faqs));
</script>

<svelte:head>
	<title>{comparison.metaTitle}</title>
	<meta name="description" content={comparison.metaDescription} />
	<meta property="og:title" content={comparison.metaTitle} />
	<meta property="og:description" content={comparison.ogDescription} />
	<meta name="twitter:title" content={comparison.metaTitle} />
	<meta name="twitter:description" content={comparison.ogDescription} />
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<article class="vs-page">
	<div class="vs-container">
		<header class="vs-header">
			<Breadcrumbs items={breadcrumbs} />
			<div class="header-meta">
				<span class="category-pill">{comparison.categoryLabel}</span>
				<span class="verified-pill">Specs verified {comparison.verifiedAt}</span>
			</div>
			<h1 class="vs-title">{comparison.headline}</h1>
			<p class="vs-subtitle">{comparison.subtitle}</p>

			<div class="hero-actions">
				<DownloadButton href="/download" />
				<a href="/pricing" class="secondary-btn">Pricing ({KOMMA_SPECS.price})</a>
			</div>

			<ul class="quick-facts" aria-label="Verified Komma highlights">
				<li><strong>{KOMMA_SPECS.price}</strong> · no subscription</li>
				<li><strong>7-day free trial</strong> · no account or card</li>
				<li><strong>0 KB</strong> cloud upload</li>
				<li><strong>No bots</strong> · ~30 MB idle RAM</li>
			</ul>
		</header>

		<section class="matrix-section" aria-labelledby="comparison-matrix-heading">
			<div class="section-head">
				<h2 id="comparison-matrix-heading" class="section-title">
					Feature &amp; privacy comparison
				</h2>
				<p class="section-desc">
					Komma specifications are verified against our native Windows and macOS desktop release;
					{comparison.competitorName} details were last verified on {comparison.verifiedAt}.
				</p>
			</div>

			<div class="table-wrap">
				<table class="comparison-table">
					<thead>
						<tr>
							<th scope="col" class="col-feature">Feature</th>
							<th scope="col" class="col-komma">Komma</th>
							<th scope="col" class="col-competitor">{comparison.competitorName}</th>
						</tr>
					</thead>
					<tbody>
						{#each comparison.rows as row (row.feature)}
							<tr>
								<th scope="row" class="cell-feature">
									<span class="feature-name">{row.feature}</span>
									<span class="feature-date">Verified {row.verifiedAt}</span>
								</th>
								<td class="cell-komma">{row.komma}</td>
								<td class="cell-competitor">{row.competitor}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>

		<section class="differences-section" aria-labelledby="key-differences-heading">
			<h2 id="key-differences-heading" class="section-title">
				Why people switch from {comparison.competitorName} to Komma
			</h2>

			<div class="points-grid">
				{#each comparison.summaryPoints as point (point.title)}
					<div class="point-card">
						<h3 class="point-title">{point.title}</h3>
						<p class="point-desc">{point.description}</p>
					</div>
				{/each}
			</div>

			<div class="fit-note">
				<h3 class="fit-title">When {comparison.competitorName} might still fit</h3>
				<p class="fit-desc">{comparison.whenCompetitorFits}</p>
			</div>
		</section>

		<PageFaq
			heading="{comparison.headline} FAQs"
			idPrefix="vs-{comparison.slug}-faq"
			items={comparison.faqs}
		/>

		<CtaBanner
			title="Test Komma alongside {comparison.competitorName}"
			description="Start your 7-day free trial with no account or credit card. Then pay $39 once for up to 2 personal computers across Windows and macOS."
		/>

		<section class="related-section" aria-labelledby="related-heading">
			<h2 id="related-heading" class="section-title">Explore more</h2>

			<div class="related-columns">
				<div class="related-col">
					<h3 class="related-col-title">More comparisons</h3>
					<ul class="related-list">
						{#each relatedComparisons as item (item.slug)}
							<li>
								<a href="/vs/{item.slug}" class="related-link">
									<span class="related-link-title">{item.headline}</span>
									<span class="related-link-arrow" aria-hidden="true">&rarr;</span>
								</a>
							</li>
						{/each}
						<li>
							<a href="/vs" class="related-link related-all">
								<span class="related-link-title">View all comparisons</span>
								<span class="related-link-arrow" aria-hidden="true">&rarr;</span>
							</a>
						</li>
					</ul>
				</div>

				<div class="related-col">
					<h3 class="related-col-title">Related use cases</h3>
					<ul class="related-list">
						{#each relatedUseCases as item (item.slug)}
							<li>
								<a href="/use-cases/{item.slug}" class="related-link">
									<span class="related-link-title">Komma for {item.role}</span>
									<span class="related-link-arrow" aria-hidden="true">&rarr;</span>
								</a>
							</li>
						{/each}
						<li>
							<a href="/use-cases" class="related-link related-all">
								<span class="related-link-title">View all use cases</span>
								<span class="related-link-arrow" aria-hidden="true">&rarr;</span>
							</a>
						</li>
					</ul>
				</div>
			</div>
		</section>
	</div>
</article>

<style>
	.vs-page {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(40px, 7vh, 76px) clamp(16px, 3vw, 32px) clamp(48px, 7vh, 80px);
	}

	.vs-container {
		max-width: 860px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: clamp(40px, 6vh, 60px);
	}

	.header-meta {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
		margin-bottom: 12px;
	}

	.category-pill {
		display: inline-flex;
		align-items: center;
		padding: 3px 10px;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 500;
		background-color: var(--accent-soft);
		color: var(--text-primary);
	}

	.verified-pill {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.vs-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2rem, 4.2vw, 2.85rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.vs-subtitle {
		margin: 14px 0 0;
		font-family: var(--font-sans);
		font-size: clamp(0.9375rem, 0.88rem + 0.2vw, 1.03125rem);
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
		max-width: 66ch;
	}

	.hero-actions {
		margin-top: 22px;
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.secondary-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 36px;
		padding: 0 15px;
		border-radius: 12px;
		font-size: 0.9375rem;
		font-weight: 500;
		color: var(--text-primary);
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-default);
		transition: background-color 140ms ease;
	}

	.secondary-btn:hover {
		background-color: var(--bg-hover);
	}

	.quick-facts {
		margin: 22px 0 0;
		padding: 14px 0 0;
		list-style: none;
		border-top: 1px solid var(--border-subtle);
		display: flex;
		flex-wrap: wrap;
		gap: 10px 22px;
		font-size: 0.84375rem;
		color: var(--text-secondary);
	}

	.quick-facts strong {
		font-weight: 600;
		color: var(--text-primary);
	}

	.section-head {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin-bottom: 18px;
	}

	.section-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.375rem, 2.3vw, 1.7rem);
		font-weight: 400;
		line-height: 1.18;
		letter-spacing: -0.025em;
		color: var(--text-primary);
	}

	.section-desc {
		margin: 0;
		font-size: 0.90625rem;
		line-height: 1.55;
		color: var(--text-secondary);
		max-width: 66ch;
	}

	.table-wrap {
		width: 100%;
		overflow-x: auto;
		border: 1px solid var(--border-subtle);
		border-radius: 16px;
		background-color: var(--bg-elevated);
	}

	.comparison-table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
		min-width: 580px;
	}

	.comparison-table thead th {
		padding: 14px 18px;
		font-family: var(--font-serif);
		font-size: 0.9375rem;
		font-weight: 400;
		color: var(--text-primary);
		background-color: var(--bg-secondary);
		border-bottom: 1px solid var(--border-subtle);
	}

	.comparison-table thead th.col-komma {
		background-color: var(--accent-soft);
	}

	.comparison-table tbody tr {
		border-bottom: 1px solid var(--border-subtle);
	}

	.comparison-table tbody tr:last-child {
		border-bottom: none;
	}

	.comparison-table th,
	.comparison-table td {
		padding: 15px 18px;
		vertical-align: top;
		font-size: 0.875rem;
		line-height: 1.55;
	}

	.col-feature {
		width: 24%;
	}

	.col-komma,
	.col-competitor {
		width: 38%;
	}

	.cell-feature {
		font-weight: 500;
		color: var(--text-primary);
		display: flex;
		flex-direction: column;
		gap: 3px;
	}

	.feature-date {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.71875rem;
		font-weight: 400;
		color: var(--text-muted);
	}

	.cell-komma {
		color: var(--text-primary);
		background-color: color-mix(in srgb, var(--accent-soft) 32%, transparent);
	}

	.cell-competitor {
		color: var(--text-secondary);
	}

	.differences-section {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.points-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 14px;
	}

	.point-card {
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		border-radius: 16px;
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.point-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 1.0625rem;
		font-weight: 400;
		line-height: 1.3;
		letter-spacing: -0.015em;
		color: var(--text-primary);
	}

	.point-desc {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.58;
		color: var(--text-secondary);
	}

	.fit-note {
		background-color: var(--bg-elevated);
		border: 1px solid var(--border-subtle);
		border-radius: 14px;
		padding: 18px 20px;
	}

	.fit-title {
		margin: 0 0 6px;
		font-size: 0.90625rem;
		font-weight: 550;
		color: var(--text-primary);
	}

	.fit-desc {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.6;
		color: var(--text-secondary);
	}

	.related-section {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.related-columns {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 20px;
	}

	.related-col {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.related-col-title {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--text-muted);
	}

	.related-list {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--border-subtle);
	}

	.related-link {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 12px 0;
		border-bottom: 1px solid var(--border-subtle);
		font-size: 0.90625rem;
		color: var(--text-primary);
		transition: color 140ms ease;
	}

	.related-link:hover {
		color: var(--text-secondary);
	}

	.related-all {
		color: var(--text-muted);
	}

	.related-link-arrow {
		color: var(--text-muted);
		flex-shrink: 0;
	}

	@media (max-width: 768px) {
		.vs-page {
			padding: 32px 16px 48px;
		}

		.points-grid,
		.related-columns {
			grid-template-columns: 1fr;
		}
	}
</style>
