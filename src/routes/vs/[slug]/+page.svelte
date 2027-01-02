<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import PageFaq from '#lib/components/PageFaq.svelte';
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

	let ogImage = $derived(comparison.ogImage ?? 'https://komma.so/og-banner.png');
	let isGeneratedOgCard = $derived(ogImage.includes('/og/'));
	let ogImageWidth = $derived(isGeneratedOgCard ? '1200' : '1600');
	let ogImageHeight = $derived(isGeneratedOgCard ? '630' : '840');

	let jsonLd = $derived(
		buildPageStructuredData(breadcrumbs, comparison.faqs, {
			name: comparison.metaTitle,
			description: comparison.metaDescription,
			pathname: `/vs/${comparison.slug}`,
			pageType: 'WebPage',
			dateModified: comparison.verifiedAt,
			primaryImageOfPage: ogImage,
			mentions: comparison.competitorName
				? [
						{
							'@type': 'SoftwareApplication',
							name: comparison.competitorName,
							applicationCategory: 'ProductivityApplication'
						}
					]
				: undefined
		})
	);
</script>

<svelte:head>
	<title>{comparison.metaTitle}</title>
	<meta name="description" content={comparison.metaDescription} />
	<meta property="og:title" content={comparison.metaTitle} />
	<meta property="og:description" content={comparison.ogDescription} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:secure_url" content={ogImage} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content={ogImageWidth} />
	<meta property="og:image:height" content={ogImageHeight} />
	<meta property="og:image:alt" content={comparison.headline} />
	<meta name="twitter:title" content={comparison.metaTitle} />
	<meta name="twitter:description" content={comparison.ogDescription} />
	<meta name="twitter:image" content={ogImage} />
	<meta name="twitter:image:alt" content={comparison.headline} />
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="doc-wrap">
	<article class="doc-sheet">
		<div class="doc-content">
			<header class="doc-header">
				<Breadcrumbs items={breadcrumbs} />
				<h1 class="doc-title">{comparison.headline}</h1>
				<p class="doc-intro">{comparison.subtitle}</p>
			</header>

			<div class="doc-body">
				<section class="doc-section" aria-labelledby="comparison-matrix-heading">
					<h2 id="comparison-matrix-heading" class="section-title">
						Feature &amp; privacy comparison
					</h2>
					<p class="section-desc">
						Verified against Komma's native Windows, macOS, and Linux release. {comparison.competitorName}
						details last verified {comparison.verifiedAt}.
					</p>

					<div class="table-scroll">
						<table class="clean-table">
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
										<th scope="row" class="cell-feature">{row.feature}</th>
										<td class="cell-komma">{row.komma}</td>
										<td class="cell-competitor">{row.competitor}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</section>

				<section class="doc-section" aria-labelledby="key-differences-heading">
					<h2 id="key-differences-heading" class="section-title">
						Why people switch from {comparison.competitorName}
					</h2>

					<div class="editorial-list">
						{#each comparison.summaryPoints as point (point.title)}
							<div class="editorial-block">
								<h3 class="sub-title">{point.title}</h3>
								<p class="body-copy">{point.description}</p>
							</div>
						{/each}

						<div class="editorial-block">
							<h3 class="sub-title">When {comparison.competitorName} might still fit</h3>
							<p class="body-copy">{comparison.whenCompetitorFits}</p>
						</div>
					</div>
				</section>

				<PageFaq
					heading="{comparison.headline} FAQs"
					idPrefix="vs-{comparison.slug}-faq"
					items={comparison.faqs}
				/>

				<section class="doc-section" aria-labelledby="related-heading">
					<h2 id="related-heading" class="section-title">Explore more</h2>

					<div class="related-grid">
						<div class="related-col">
							<h3 class="related-label">More comparisons</h3>
							<ul class="related-list">
								{#each relatedComparisons as item (item.slug)}
									<li>
										<a href="/vs/{item.slug}" class="related-link">{item.headline}</a>
									</li>
								{/each}
								<li>
									<a href="/vs" class="related-link related-all">All comparisons &rarr;</a>
								</li>
							</ul>
						</div>

						<div class="related-col">
							<h3 class="related-label">Related use cases</h3>
							<ul class="related-list">
								{#each relatedUseCases as item (item.slug)}
									<li>
										<a href="/use-cases/{item.slug}" class="related-link">Komma for {item.role}</a>
									</li>
								{/each}
								<li>
									<a href="/use-cases" class="related-link related-all">All use cases &rarr;</a>
								</li>
							</ul>
						</div>
					</div>
				</section>
			</div>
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
		font-size: clamp(2.125rem, 4.4vw, 3rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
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

	.doc-body {
		margin-top: 40px;
		display: flex;
		flex-direction: column;
		gap: 42px;
	}

	.doc-section {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.section-title {
		margin: 0;
		font-family: var(--font-sans);
		font-size: clamp(1.25rem, 2.2vw, 1.5rem);
		font-weight: 700;
		letter-spacing: -0.025em;
		line-height: 1.25;
		color: var(--text-primary);
	}

	.section-desc {
		margin: 0 0 6px;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
	}

	/* Clean hairline typographic table (no outer box or column tinting) */
	.table-scroll {
		width: 100%;
		overflow-x: auto;
	}

	.clean-table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
		min-width: 540px;
		font-family: var(--font-sans);
	}

	.clean-table thead th {
		padding: 10px 16px 12px 0;
		font-size: 0.78125rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		color: var(--text-muted);
		border-bottom: 1px solid var(--border-default);
	}

	.clean-table thead th:last-child,
	.clean-table tbody td:last-child {
		padding-right: 0;
	}

	.clean-table tbody tr {
		border-bottom: 1px solid var(--border-subtle);
	}

	.clean-table tbody th,
	.clean-table tbody td {
		padding: 13px 16px 13px 0;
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
		font-weight: 600;
		color: var(--text-primary);
	}

	.cell-komma {
		font-weight: 450;
		color: var(--text-primary);
	}

	.cell-competitor {
		font-weight: 450;
		color: var(--text-secondary);
	}

	.editorial-list {
		margin-top: 4px;
		display: flex;
		flex-direction: column;
		gap: 22px;
	}

	.editorial-block {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.sub-title {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: -0.015em;
		line-height: 1.35;
		color: var(--text-primary);
	}

	.body-copy {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.62;
		color: var(--text-secondary);
		max-width: 64ch;
	}

	.related-grid {
		margin-top: 4px;
		padding-top: 20px;
		border-top: 1px solid var(--border-subtle);
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px 36px;
	}

	.related-label {
		margin: 0 0 10px;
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
		gap: 8px;
	}

	.related-link {
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		color: var(--text-secondary);
		transition: color 140ms ease;
	}

	.related-link:hover {
		color: var(--text-primary);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.related-all {
		color: var(--text-primary);
		font-weight: 500;
	}

	@media (max-width: 768px) {
		.doc-wrap {
			padding: 16px 12px 12px;
		}

		.doc-sheet {
			border-radius: 16px;
			padding: 28px 20px 40px;
		}

		.related-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
