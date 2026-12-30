<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import DownloadButton from '#lib/components/DownloadButton.svelte';
	import PageFaq from '#lib/components/PageFaq.svelte';
	import { KOMMA_SPECS } from '#lib/data/kommaSpecs.js';
	import { buildPageStructuredData, type BreadcrumbItem } from '#lib/data/seo.js';
	import { USE_CASES, USE_CASES_HUB_FAQS } from '#lib/data/useCases.js';

	const breadcrumbs: BreadcrumbItem[] = [
		{ name: 'Home', href: '/' },
		{ name: 'Use Cases', href: '/use-cases' }
	];

	const jsonLd = buildPageStructuredData(breadcrumbs, USE_CASES_HUB_FAQS);
</script>

<svelte:head>
	<title>Use Cases | Offline Voice Typing &amp; Local Meeting Notes by Role | Komma</title>
	<meta
		name="description"
		content="See how lawyers, doctors, software engineers, journalists, and researchers use Komma for 100% local voice typing and bot-free AI meeting notes with 0 KB cloud upload."
	/>
	<meta
		property="og:title"
		content="Use Cases | Offline Voice Typing & Local Meeting Notes by Role | Komma"
	/>
	<meta
		property="og:description"
		content="Role-specific workflows for private offline voice typing and bot-free local AI meeting notes on Windows and macOS."
	/>
	<meta
		name="twitter:title"
		content="Use Cases | Offline Voice Typing & Local Meeting Notes by Role | Komma"
	/>
	<meta
		name="twitter:description"
		content="Role-specific workflows for private offline voice typing and bot-free local AI meeting notes on Windows and macOS."
	/>
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<article class="hub-page">
	<div class="hub-container">
		<header class="hub-header">
			<Breadcrumbs items={breadcrumbs} />
			<h1 class="hub-title">Built for private, high-stakes work</h1>
			<p class="hub-subtitle">
				Explore how practitioners use Komma’s 100% local voice typing, bot-free meeting capture, and
				on-device speaker diarization without uploading a single byte of audio to the cloud.
			</p>

			<div class="hero-actions">
				<DownloadButton href="/download" />
				<a href="/pricing" class="secondary-btn">Pricing ({KOMMA_SPECS.price})</a>
			</div>
		</header>

		<section class="roles-section" aria-labelledby="roles-heading">
			<div class="section-head">
				<h2 id="roles-heading" class="section-title">Workflows by profession</h2>
				<p class="section-desc">
					Every workflow runs natively on Windows 10/11 and macOS 13+ with a 7-day free trial and no
					account required.
				</p>
			</div>

			<div class="card-grid">
				{#each USE_CASES as item (item.slug)}
					<a href="/use-cases/{item.slug}" class="role-card">
						<span class="role-badge">{item.badge}</span>
						<h3 class="role-title">{item.role}</h3>
						<p class="role-summary">{item.cardSummary}</p>
						<span class="role-cta">Explore workflow &rarr;</span>
					</a>
				{/each}
			</div>
		</section>

		<section class="cross-hub" aria-label="Compare Komma against alternatives">
			<p class="cross-hub-text">
				Switching from a cloud dictation tool or bot-based meeting recorder? Read our
				<a href="/vs" class="inline-link">side-by-side comparisons</a> against Otter.ai, Fireflies.ai,
				Granola, Wispr Flow, and Superwhisper, or review our
				<a href="/security" class="inline-link">Security overview</a>.
			</p>
		</section>

		<PageFaq
			heading="Workflow & privacy questions"
			idPrefix="use-cases-hub-faq"
			items={USE_CASES_HUB_FAQS}
		/>

		<CtaBanner />
	</div>
</article>

<style>
	.hub-page {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(40px, 7vh, 76px) clamp(16px, 3vw, 32px) clamp(48px, 7vh, 80px);
	}

	.hub-container {
		max-width: 860px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: clamp(40px, 6vh, 64px);
	}

	.hub-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2rem, 4.2vw, 2.85rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.hub-subtitle {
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

	.roles-section {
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
		font-size: clamp(1.3125rem, 2.2vw, 1.625rem);
		font-weight: 400;
		letter-spacing: -0.025em;
		color: var(--text-primary);
	}

	.section-desc {
		margin: 0;
		font-size: 0.90625rem;
		color: var(--text-secondary);
		line-height: 1.55;
		max-width: 64ch;
	}

	.card-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px;
	}

	.role-card {
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		border-radius: 16px;
		padding: 22px 24px;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
		transition:
			background-color 140ms ease,
			border-color 140ms ease;
	}

	.role-card:hover {
		background-color: var(--bg-hover);
		border-color: var(--border-default);
	}

	.role-badge {
		display: inline-flex;
		align-items: center;
		padding: 3px 9px;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 500;
		background-color: var(--accent-soft);
		color: var(--text-primary);
	}

	.role-title {
		margin: 2px 0 0;
		font-family: var(--font-serif);
		font-size: 1.25rem;
		font-weight: 400;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.role-summary {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.55;
		color: var(--text-secondary);
		flex: 1;
	}

	.role-cta {
		margin-top: 6px;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--text-primary);
	}

	.cross-hub {
		padding: 18px 20px;
		border-radius: 14px;
		border: 1px solid var(--border-subtle);
		background-color: var(--bg-elevated);
	}

	.cross-hub-text {
		margin: 0;
		font-size: 0.90625rem;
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

	@media (max-width: 768px) {
		.hub-page {
			padding: 32px 16px 48px;
		}

		.card-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
