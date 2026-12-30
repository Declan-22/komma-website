<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import DownloadButton from '#lib/components/DownloadButton.svelte';
	import PageFaq from '#lib/components/PageFaq.svelte';
	import { COMPARISONS, VS_HUB_FAQS } from '#lib/data/comparisons.js';
	import { KOMMA_SPECS } from '#lib/data/kommaSpecs.js';
	import { buildPageStructuredData, type BreadcrumbItem } from '#lib/data/seo.js';

	const breadcrumbs: BreadcrumbItem[] = [
		{ name: 'Home', href: '/' },
		{ name: 'Comparisons', href: '/vs' }
	];

	const meetingNoteComparisons = COMPARISONS.filter((c) => c.category === 'meeting-notes');
	const dictationComparisons = COMPARISONS.filter((c) => c.category === 'dictation');

	const jsonLd = buildPageStructuredData(breadcrumbs, VS_HUB_FAQS);
</script>

<svelte:head>
	<title>Comparisons | Komma vs Cloud Dictation &amp; Meeting Note Tools</title>
	<meta
		name="description"
		content="Compare Komma’s $39 one-time offline desktop app for Windows and macOS against Otter.ai, Fireflies.ai, Granola, Wispr Flow, and Superwhisper. 0 KB cloud upload and zero meeting bots."
	/>
	<meta property="og:title" content="Comparisons | Komma vs Cloud Dictation & Meeting Note Tools" />
	<meta
		property="og:description"
		content="Side-by-side comparisons of Komma against cloud dictation apps and bot-based meeting recorders. $39 one-time, 0 KB cloud upload, Windows & macOS."
	/>
	<meta name="twitter:title" content="Comparisons | Komma vs Cloud Dictation & Meeting Note Tools" />
	<meta
		name="twitter:description"
		content="Side-by-side comparisons of Komma against cloud dictation apps and bot-based meeting recorders. $39 one-time, 0 KB cloud upload, Windows & macOS."
	/>
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<article class="hub-page">
	<div class="hub-container">
		<header class="hub-header">
			<Breadcrumbs items={breadcrumbs} />
			<h1 class="hub-title">How Komma compares</h1>
			<p class="hub-subtitle">
				Verified side-by-side comparisons against cloud subscription dictation apps and bot-based
				meeting recorders. Every Komma spec below runs 100% locally on Windows and macOS.
			</p>

			<div class="hero-actions">
				<DownloadButton href="/download" />
				<a href="/pricing" class="secondary-btn">Pricing ({KOMMA_SPECS.price})</a>
			</div>

			<ul class="spec-strip" aria-label="Komma verified baseline specifications">
				<li class="spec-pill">
					<span class="spec-value">{KOMMA_SPECS.price}</span>
					<span class="spec-label">Up to 2 personal computers</span>
				</li>
				<li class="spec-pill">
					<span class="spec-value">0 KB</span>
					<span class="spec-label">Cloud audio upload</span>
				</li>
				<li class="spec-pill">
					<span class="spec-value">No bots</span>
					<span class="spec-label">WASAPI &amp; Core Audio</span>
				</li>
				<li class="spec-pill">
					<span class="spec-value">~30 MB</span>
					<span class="spec-label">Idle RAM (Rust + GPUI)</span>
				</li>
			</ul>
		</header>

		<section class="category-section" aria-labelledby="meeting-notes-heading">
			<div class="section-head">
				<h2 id="meeting-notes-heading" class="section-title">Meeting note alternatives</h2>
				<p class="section-desc">
					Bot-free local recording, live speaker diarization, and cited rough-note synthesis without
					monthly cloud seats.
				</p>
			</div>

			<div class="card-grid">
				{#each meetingNoteComparisons as item (item.slug)}
					<a href="/vs/{item.slug}" class="hub-card">
						<div class="card-meta">
							<span class="card-badge">{item.categoryLabel}</span>
							<span class="card-date">Verified {item.verifiedAt}</span>
						</div>
						<h3 class="card-title">{item.headline}</h3>
						<p class="card-summary">{item.cardSummary}</p>
						<span class="card-cta">Read comparison &rarr;</span>
					</a>
				{/each}
			</div>
		</section>

		<section class="category-section" aria-labelledby="dictation-heading">
			<div class="section-head">
				<h2 id="dictation-heading" class="section-title">Voice dictation alternatives</h2>
				<p class="section-desc">
					System-wide offline voice typing into any Windows or macOS app—paired with full local
					meeting notes in one lightweight app.
				</p>
			</div>

			<div class="card-grid">
				{#each dictationComparisons as item (item.slug)}
					<a href="/vs/{item.slug}" class="hub-card">
						<div class="card-meta">
							<span class="card-badge">{item.categoryLabel}</span>
							<span class="card-date">Verified {item.verifiedAt}</span>
						</div>
						<h3 class="card-title">{item.headline}</h3>
						<p class="card-summary">{item.cardSummary}</p>
						<span class="card-cta">Read comparison &rarr;</span>
					</a>
				{/each}
			</div>
		</section>

		<section class="cross-hub" aria-label="Explore role-based use cases">
			<p class="cross-hub-text">
				Evaluating Komma for a specific profession? Explore our
				<a href="/use-cases" class="inline-link">role-based use cases</a> for lawyers, clinicians,
				engineers, journalists, and researchers, or inspect our
				<a href="/models" class="inline-link">local AI models</a>.
			</p>
		</section>

		<PageFaq
			heading="Comparison questions"
			idPrefix="vs-hub-faq"
			items={VS_HUB_FAQS}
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

	.spec-strip {
		margin: 28px 0 0;
		padding: 0;
		list-style: none;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 10px;
	}

	.spec-pill {
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		border-radius: 14px;
		padding: 14px 16px;
		display: flex;
		flex-direction: column;
		gap: 3px;
	}

	.spec-value {
		font-family: var(--font-serif);
		font-size: 1.0625rem;
		font-weight: 400;
		color: var(--text-primary);
		letter-spacing: -0.02em;
	}

	.spec-label {
		font-size: 0.8125rem;
		color: var(--text-muted);
		line-height: 1.35;
	}

	.category-section {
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

	.hub-card {
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		border-radius: 16px;
		padding: 22px 24px;
		display: flex;
		flex-direction: column;
		gap: 10px;
		transition:
			background-color 140ms ease,
			border-color 140ms ease;
	}

	.hub-card:hover {
		background-color: var(--bg-hover);
		border-color: var(--border-default);
	}

	.card-meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
	}

	.card-badge {
		display: inline-flex;
		align-items: center;
		padding: 3px 9px;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 500;
		background-color: var(--accent-soft);
		color: var(--text-primary);
	}

	.card-date {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.card-title {
		margin: 2px 0 0;
		font-family: var(--font-serif);
		font-size: 1.25rem;
		font-weight: 400;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.card-summary {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.55;
		color: var(--text-secondary);
		flex: 1;
	}

	.card-cta {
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

		.spec-strip {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.card-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
