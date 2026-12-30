<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import DownloadButton from '#lib/components/DownloadButton.svelte';
	import PageFaq from '#lib/components/PageFaq.svelte';
	import { KOMMA_SPECS } from '#lib/data/kommaSpecs.js';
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

	let jsonLd = $derived(buildPageStructuredData(breadcrumbs, useCase.faqs));
</script>

<svelte:head>
	<title>{useCase.metaTitle}</title>
	<meta name="description" content={useCase.metaDescription} />
	<meta property="og:title" content={useCase.metaTitle} />
	<meta property="og:description" content={useCase.ogDescription} />
	<meta name="twitter:title" content={useCase.metaTitle} />
	<meta name="twitter:description" content={useCase.ogDescription} />
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<article class="use-case-page">
	<div class="use-case-container">
		<header class="uc-header">
			<Breadcrumbs items={breadcrumbs} />
			<span class="role-badge">{useCase.badge}</span>
			<h1 class="uc-title">{useCase.headline}</h1>
			<p class="uc-subtitle">{useCase.subtitle}</p>

			<div class="hero-actions">
				<DownloadButton href="/download" />
				<a href="/pricing" class="secondary-btn">Pricing ({KOMMA_SPECS.price})</a>
			</div>

			<ul class="quick-facts" aria-label="Verified Komma facts">
				<li><strong>0 KB</strong> cloud upload</li>
				<li><strong>No bots</strong> · WASAPI &amp; Core Audio</li>
				<li><strong>~30 MB</strong> idle RAM</li>
				<li><strong>7-day free trial</strong> · {KOMMA_SPECS.price}</li>
			</ul>
		</header>

		<section class="section-block" aria-labelledby="privacy-heading">
			<div class="section-head">
				<h2 id="privacy-heading" class="section-title">Privacy &amp; local-first guarantees</h2>
				<p class="section-desc">
					Built natively in Rust + GPUI so audio, transcripts, and voiceprints stay strictly on your
					machine. Read our <a href="/security" class="inline-link">Security overview</a> for full
					architectural details.
				</p>
			</div>

			<div class="guarantees-grid">
				{#each useCase.privacyGuarantees as guarantee (guarantee.title)}
					<div class="guarantee-card">
						<h3 class="guarantee-title">{guarantee.title}</h3>
						<p class="guarantee-detail">{guarantee.detail}</p>
					</div>
				{/each}
			</div>
		</section>

		<section class="section-block" aria-labelledby="workflow-heading">
			<div class="section-head">
				<h2 id="workflow-heading" class="section-title">
					How {useCase.role.toLowerCase()} use Komma
				</h2>
				<p class="section-desc">
					Combine system-wide offline voice typing and bot-free meeting notes in a single desktop
					workflow.
				</p>
			</div>

			<ol class="workflow-list">
				{#each useCase.workflowSteps as item (item.step)}
					<li class="workflow-step">
						<span class="step-number" aria-hidden="true">{item.step}</span>
						<div class="step-body">
							<h3 class="step-title">{item.title}</h3>
							<p class="step-desc">{item.description}</p>
							<span class="step-feature">{item.kommaFeature}</span>
						</div>
					</li>
				{/each}
			</ol>
		</section>

		<section class="section-block" aria-labelledby="models-heading">
			<div class="section-head">
				<h2 id="models-heading" class="section-title">Recommended local models</h2>
				<p class="section-desc">
					Every model runs locally via Vulkan (Windows) or Metal (macOS) with CPU fallback, verifies
					with SHA-256, and unloads when idle. See all specs on the
					<a href="/models" class="inline-link">Models page</a>.
				</p>
			</div>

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

		<CtaBanner
			title="Start your 7-day free trial"
			description="Download Komma for Windows or macOS with no account and no credit card. One $39 license covers up to 2 personal computers."
		/>

		<section class="related-section" aria-labelledby="related-heading">
			<h2 id="related-heading" class="section-title">Explore more</h2>

			<div class="related-columns">
				<div class="related-col">
					<h3 class="related-col-title">Other professions</h3>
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

				<div class="related-col">
					<h3 class="related-col-title">Related comparisons</h3>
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
			</div>
		</section>
	</div>
</article>

<style>
	.use-case-page {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(40px, 7vh, 76px) clamp(16px, 3vw, 32px) clamp(48px, 7vh, 80px);
	}

	.use-case-container {
		max-width: 860px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: clamp(40px, 6vh, 60px);
	}

	.role-badge {
		display: inline-flex;
		align-items: center;
		padding: 3px 10px;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 500;
		background-color: var(--accent-soft);
		color: var(--text-primary);
		margin-bottom: 12px;
	}

	.uc-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2rem, 4.2vw, 2.85rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.uc-subtitle {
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

	.section-block {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.section-head {
		display: flex;
		flex-direction: column;
		gap: 6px;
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

	.guarantees-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 14px;
	}

	.guarantee-card {
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		border-radius: 16px;
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.guarantee-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 1.0625rem;
		font-weight: 400;
		line-height: 1.3;
		letter-spacing: -0.015em;
		color: var(--text-primary);
	}

	.guarantee-detail {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.58;
		color: var(--text-secondary);
	}

	.workflow-list {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--border-subtle);
	}

	.workflow-step {
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr);
		gap: 16px;
		padding: 22px 0;
		border-bottom: 1px solid var(--border-subtle);
		align-items: start;
	}

	.step-number {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.875rem;
		color: var(--text-muted);
		padding-top: 3px;
	}

	.step-body {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.step-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 1.125rem;
		font-weight: 400;
		line-height: 1.3;
		letter-spacing: -0.015em;
		color: var(--text-primary);
	}

	.step-desc {
		margin: 0;
		font-size: 0.90625rem;
		line-height: 1.6;
		color: var(--text-secondary);
		max-width: 64ch;
	}

	.step-feature {
		margin-top: 4px;
		align-self: flex-start;
		padding: 3px 10px;
		border-radius: 999px;
		font-size: 0.78125rem;
		font-weight: 500;
		color: var(--text-secondary);
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
	}

	.model-list {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--border-subtle);
	}

	.model-row {
		padding: 16px 0;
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
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.model-name {
		font-size: 0.9375rem;
		font-weight: 550;
		color: var(--text-primary);
	}

	.model-role {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--text-muted);
		padding: 2px 8px;
		border-radius: 999px;
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
	}

	.model-why {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--text-secondary);
	}

	.model-size {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8125rem;
		color: var(--text-muted);
		white-space: nowrap;
		flex-shrink: 0;
		padding-top: 2px;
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
		.use-case-page {
			padding: 32px 16px 48px;
		}

		.guarantees-grid,
		.related-columns {
			grid-template-columns: 1fr;
		}

		.workflow-step {
			grid-template-columns: 32px minmax(0, 1fr);
			gap: 12px;
		}
	}
</style>
