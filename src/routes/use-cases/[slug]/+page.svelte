<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import PageFaq from '#lib/components/PageFaq.svelte';
	import { buildPageStructuredData, type BreadcrumbItem } from '#lib/data/seo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let useCase = $derived(data.useCase);
	let relatedUseCases = $derived(data.relatedUseCases);
	let relatedComparisons = $derived(data.relatedComparisons);

	let breadcrumbs = $derived<BreadcrumbItem[]>([
		{ name: 'Home', href: '/' },
		{ name: 'Use Cases', href: '/use-cases' },
		{ name: useCase.role, href: `/use-cases/${useCase.slug}` }
	]);

	let ogImage = $derived(useCase.ogImage ?? 'https://komma.so/og-banner.png');
	let isGeneratedOgCard = $derived(ogImage.includes('/og/'));
	let ogImageWidth = $derived(isGeneratedOgCard ? '1200' : '1600');
	let ogImageHeight = $derived(isGeneratedOgCard ? '630' : '840');

	let jsonLd = $derived(
		buildPageStructuredData(breadcrumbs, useCase.faqs, {
			name: useCase.metaTitle,
			description: useCase.metaDescription,
			pathname: `/use-cases/${useCase.slug}`,
			pageType: 'WebPage',
			dateModified: useCase.verifiedAt,
			audience: {
				'@type': 'Audience',
				audienceType: useCase.role
			},
			primaryImageOfPage: ogImage,
			howTo:
				useCase.workflowSteps.length > 0
					? {
							name: `How ${useCase.role.toLowerCase()} use Komma`,
							description: useCase.subtitle,
							steps: useCase.workflowSteps.map((item) => ({
								name: item.title,
								text: item.description
							}))
						}
					: undefined
		})
	);
</script>

<svelte:head>
	<title>{useCase.metaTitle}</title>
	<meta name="description" content={useCase.metaDescription} />
	<meta property="og:title" content={useCase.metaTitle} />
	<meta property="og:description" content={useCase.ogDescription} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:secure_url" content={ogImage} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content={ogImageWidth} />
	<meta property="og:image:height" content={ogImageHeight} />
	<meta property="og:image:alt" content={useCase.headline} />
	<meta name="twitter:title" content={useCase.metaTitle} />
	<meta name="twitter:description" content={useCase.ogDescription} />
	<meta name="twitter:image" content={ogImage} />
	<meta name="twitter:image:alt" content={useCase.headline} />
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="doc-wrap">
	<article class="doc-sheet">
		<div class="doc-content">
			<header class="doc-header">
				<Breadcrumbs items={breadcrumbs} />
				<h1 class="doc-title">{useCase.headline}</h1>
				<p class="doc-intro">{useCase.subtitle}</p>
			</header>

			<div class="doc-body">
				<section class="doc-section" aria-labelledby="privacy-heading">
					<h2 id="privacy-heading" class="section-title">Privacy &amp; local-first guarantees</h2>
					<p class="section-desc">
						Built natively in Rust + GPUI so audio, transcripts, and voiceprints stay strictly on
						your machine. Read our <a href="/security" class="inline-link">Security overview</a> for
						full architectural details.
					</p>

					<div class="editorial-list">
						{#each useCase.privacyGuarantees as guarantee (guarantee.title)}
							<div class="editorial-block">
								<h3 class="sub-title">{guarantee.title}</h3>
								<p class="body-copy">{guarantee.detail}</p>
							</div>
						{/each}
					</div>
				</section>

				<section class="doc-section" aria-labelledby="workflow-heading">
					<h2 id="workflow-heading" class="section-title">
						How {useCase.role.toLowerCase()} use Komma
					</h2>
					<p class="section-desc">
						Combine system-wide offline voice typing and bot-free meeting notes in a single desktop
						workflow.
					</p>

					<ol class="workflow-list">
						{#each useCase.workflowSteps as item (item.step)}
							<li class="workflow-step">
								<span class="step-number" aria-hidden="true">{item.step}</span>
								<div class="step-body">
									<h3 class="sub-title">{item.title}</h3>
									<p class="body-copy">{item.description}</p>
									<span class="step-meta">{item.kommaFeature}</span>
								</div>
							</li>
						{/each}
					</ol>
				</section>

				<section class="doc-section" aria-labelledby="models-heading">
					<h2 id="models-heading" class="section-title">Recommended local models</h2>
					<p class="section-desc">
						Every model runs locally via Vulkan or Metal with CPU fallback, verifies with SHA-256,
						and unloads when idle. See all specs on the
						<a href="/models" class="inline-link">Models page</a>.
					</p>

					<ul class="model-list">
						{#each useCase.localModelNotes as model (model.name)}
							<li class="model-row">
								<div class="model-main">
									<div class="model-title-row">
										<span class="model-name">{model.name}</span>
										<span class="model-role">{model.role}</span>
									</div>
									<p class="model-why">{model.whyItFits}</p>
								</div>
								<span class="model-size">{model.size}</span>
							</li>
						{/each}
					</ul>
				</section>

				<PageFaq
					heading="{useCase.role} FAQs"
					idPrefix="uc-{useCase.slug}-faq"
					items={useCase.faqs}
				/>

				<section class="doc-section" aria-labelledby="related-heading">
					<h2 id="related-heading" class="section-title">Explore more</h2>

					<div class="related-grid">
						<div class="related-col">
							<h3 class="related-label">Other professions</h3>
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

						<div class="related-col">
							<h3 class="related-label">Related comparisons</h3>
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
		max-width: 680px;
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

	.editorial-list {
		margin-top: 4px;
		display: flex;
		flex-direction: column;
		gap: 20px;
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
	}

	.workflow-list {
		margin: 4px 0 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--border-subtle);
	}

	.workflow-step {
		display: grid;
		grid-template-columns: 36px minmax(0, 1fr);
		gap: 14px;
		padding: 18px 0;
		border-bottom: 1px solid var(--border-subtle);
		align-items: start;
	}

	.step-number {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8125rem;
		color: var(--text-muted);
		padding-top: 2px;
	}

	.step-body {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.step-meta {
		margin-top: 2px;
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--text-muted);
	}

	.model-list {
		margin: 4px 0 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--border-subtle);
	}

	.model-row {
		padding: 15px 0;
		border-bottom: 1px solid var(--border-subtle);
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
	}

	.model-main {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
		flex: 1;
	}

	.model-title-row {
		display: flex;
		align-items: baseline;
		gap: 10px;
		flex-wrap: wrap;
	}

	.model-name {
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--text-primary);
	}

	.model-role {
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.model-why {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-secondary);
	}

	.model-size {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8125rem;
		color: var(--text-muted);
		flex-shrink: 0;
		padding-top: 2px;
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

		.workflow-step {
			grid-template-columns: 28px minmax(0, 1fr);
			gap: 10px;
		}

		.related-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
