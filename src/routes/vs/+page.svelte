<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import PageFaq from '#lib/components/PageFaq.svelte';
	import { buildPageStructuredData, type BreadcrumbItem } from '#lib/data/seo.js';
	import { buildItemList } from '#lib/seo/structuredData.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const breadcrumbs: BreadcrumbItem[] = [
		{ name: 'Home', href: '/' },
		{ name: 'Comparisons', href: '/vs' }
	];

	let meetingNoteComparisons = $derived(
		data.comparisons.filter((c) => c.category === 'meeting-notes')
	);
	let dictationComparisons = $derived(data.comparisons.filter((c) => c.category === 'dictation'));

	function formatList(items: string[]): string {
		if (items.length <= 1) return items[0] ?? '';
		if (items.length === 2) return `${items[0]} and ${items[1]}`;
		return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
	}

	let competitorNames = $derived(
		data.comparisons.map((c) => c.headline.replace(/^Komma vs\s+/i, '').trim())
	);

	let hubDescription = $derived(
		`Compare Komma's $39 one-time offline desktop app for Windows, macOS, and Linux against ${formatList(competitorNames)}. 0 KB cloud upload and zero meeting bots.`
	);

	let jsonLd = $derived(
		buildPageStructuredData(breadcrumbs, data.faqs, {
			name: 'Comparisons | Komma vs Cloud Dictation & Meeting Note Tools',
			description: hubDescription,
			pathname: '/vs',
			pageType: 'CollectionPage',
			mainEntity: buildItemList(
				data.comparisons.map((item) => ({
					name: item.headline,
					href: `/vs/${item.slug}`
				}))
			)
		})
	);
</script>

<svelte:head>
	<title>Comparisons | Komma vs Cloud Dictation &amp; Meeting Note Tools</title>
	<meta name="description" content={hubDescription} />
	<meta property="og:title" content="Comparisons | Komma vs Cloud Dictation & Meeting Note Tools" />
	<meta
		property="og:description"
		content="Side-by-side comparisons of Komma against cloud dictation apps and bot-based meeting recorders. $39 one-time, 0 KB cloud upload, Windows, macOS & Linux."
	/>
	<meta name="twitter:title" content="Comparisons | Komma vs Cloud Dictation & Meeting Note Tools" />
	<meta
		name="twitter:description"
		content="Side-by-side comparisons of Komma against cloud dictation apps and bot-based meeting recorders. $39 one-time, 0 KB cloud upload, Windows, macOS & Linux."
	/>
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="doc-wrap">
	<article class="doc-sheet">
		<div class="doc-content">
			<header class="doc-header">
				<Breadcrumbs items={breadcrumbs} />
				<h1 class="doc-title">How Komma compares</h1>
				<p class="doc-intro">
					Verified side-by-side comparisons against cloud subscription dictation apps and bot-based
					meeting recorders. Every Komma spec below runs 100% locally on Windows, macOS, and Linux.
				</p>
			</header>

			<div class="doc-body">
				<section class="doc-section" aria-labelledby="meeting-notes-heading">
					<h2 id="meeting-notes-heading" class="section-title">Meeting note alternatives</h2>
					<p class="section-desc">
						Bot-free local recording, live speaker diarization, and cited rough-note synthesis
						without monthly cloud seats.
					</p>

					<ul class="index-list">
						{#each meetingNoteComparisons as item (item.slug)}
							<li class="index-item">
								<a href="/vs/{item.slug}" class="index-link">
									<div class="index-main">
										<span class="index-title">{item.headline}</span>
										<span class="index-summary">{item.cardSummary}</span>
									</div>
									<span class="index-arrow" aria-hidden="true">&rarr;</span>
								</a>
							</li>
						{/each}
					</ul>
				</section>

				<section class="doc-section" aria-labelledby="dictation-heading">
					<h2 id="dictation-heading" class="section-title">Voice dictation alternatives</h2>
					<p class="section-desc">
						System-wide offline voice typing into any Windows, macOS, or Linux app, paired with full
						local meeting notes in one lightweight desktop app.
					</p>

					<ul class="index-list">
						{#each dictationComparisons as item (item.slug)}
							<li class="index-item">
								<a href="/vs/{item.slug}" class="index-link">
									<div class="index-main">
										<span class="index-title">{item.headline}</span>
										<span class="index-summary">{item.cardSummary}</span>
									</div>
									<span class="index-arrow" aria-hidden="true">&rarr;</span>
								</a>
							</li>
						{/each}
					</ul>
				</section>

				<p class="cross-note">
					Evaluating Komma for a specific profession? See our
					<a href="/use-cases" class="inline-link">role-based use cases</a> or inspect our
					<a href="/models" class="inline-link">local AI models</a>.
				</p>

				<PageFaq heading="Comparison questions" idPrefix="vs-hub-faq" items={data.faqs} />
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
		margin-top: 38px;
		display: flex;
		flex-direction: column;
		gap: 38px;
	}

	.doc-section {
		display: flex;
		flex-direction: column;
		gap: 10px;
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
		margin: 0 0 8px;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
	}

	.index-list {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--border-subtle);
	}

	.index-item {
		border-bottom: 1px solid var(--border-subtle);
	}

	.index-link {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		padding: 16px 0;
		transition: opacity 140ms ease;
	}

	.index-link:hover .index-title {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.index-link:hover .index-arrow {
		transform: translateX(3px);
		color: var(--text-primary);
	}

	.index-main {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}

	.index-title {
		font-family: var(--font-sans);
		font-size: 0.96875rem;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: var(--text-primary);
	}

	.index-summary {
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-secondary);
	}

	.index-arrow {
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		color: var(--text-muted);
		flex-shrink: 0;
		transition:
			transform 150ms ease,
			color 150ms ease;
	}

	.cross-note {
		margin: 0;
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
	}
</style>
