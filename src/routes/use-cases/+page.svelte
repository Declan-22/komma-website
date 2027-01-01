<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import PageFaq from '#lib/components/PageFaq.svelte';
	import { buildPageStructuredData, type BreadcrumbItem } from '#lib/data/seo.js';
	import { buildItemList } from '#lib/seo/structuredData.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const breadcrumbs: BreadcrumbItem[] = [
		{ name: 'Home', href: '/' },
		{ name: 'Use Cases', href: '/use-cases' }
	];

	function formatList(items: string[]): string {
		if (items.length <= 1) return items[0] ?? '';
		if (items.length === 2) return `${items[0]} and ${items[1]}`;
		return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
	}

	let roleList = $derived(data.useCases.map((u) => u.role));

	let hubDescription = $derived(
		`See how ${formatList(roleList)} use Komma for 100% local voice typing and bot-free AI meeting notes with 0 KB cloud upload on Windows, macOS, and Linux.`
	);

	let jsonLd = $derived(
		buildPageStructuredData(breadcrumbs, data.faqs, {
			name: 'Use Cases | Offline Voice Typing & Local Meeting Notes by Role | Komma',
			description: hubDescription,
			pathname: '/use-cases',
			pageType: 'CollectionPage',
			mainEntity: buildItemList(
				data.useCases.map((item) => ({
					name: item.role,
					href: `/use-cases/${item.slug}`
				}))
			)
		})
	);
</script>

<svelte:head>
	<title>Use Cases | Offline Voice Typing &amp; Local Meeting Notes by Role | Komma</title>
	<meta name="description" content={hubDescription} />
	<meta
		property="og:title"
		content="Use Cases | Offline Voice Typing & Local Meeting Notes by Role | Komma"
	/>
	<meta
		property="og:description"
		content="Role-specific workflows for private offline voice typing and bot-free local AI meeting notes on Windows, macOS, and Linux."
	/>
	<meta
		name="twitter:title"
		content="Use Cases | Offline Voice Typing & Local Meeting Notes by Role | Komma"
	/>
	<meta
		name="twitter:description"
		content="Role-specific workflows for private offline voice typing and bot-free local AI meeting notes on Windows, macOS, and Linux."
	/>
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="doc-wrap">
	<article class="doc-sheet">
		<div class="doc-content">
			<header class="doc-header">
				<Breadcrumbs items={breadcrumbs} />
				<h1 class="doc-title">Built for private, high-stakes work</h1>
				<p class="doc-intro">
					Explore how practitioners use Komma's 100% local voice typing, bot-free meeting capture,
					and on-device speaker diarization without uploading a single byte of audio to the cloud.
				</p>
			</header>

			<div class="doc-body">
				<section class="doc-section" aria-labelledby="roles-heading">
					<h2 id="roles-heading" class="section-title">Workflows by profession</h2>
					<p class="section-desc">
						Every workflow runs natively on Windows 10/11, macOS 13+ (Apple Silicon), and Linux with
						a 7-day free trial and no account required.
					</p>

					<ul class="index-list">
						{#each data.useCases as item (item.slug)}
							<li class="index-item">
								<a href="/use-cases/{item.slug}" class="index-link">
									<div class="index-main">
										<span class="index-title">{item.role}</span>
										<span class="index-summary">{item.cardSummary}</span>
									</div>
									<span class="index-arrow" aria-hidden="true">&rarr;</span>
								</a>
							</li>
						{/each}
					</ul>
				</section>

				<p class="cross-note">
					Switching from a cloud dictation tool or bot-based meeting recorder? Read our
					<a href="/vs" class="inline-link">side-by-side comparisons</a> or review our
					<a href="/security" class="inline-link">Security overview</a>.
				</p>

				<PageFaq
					heading="Workflow & privacy questions"
					idPrefix="use-cases-hub-faq"
					items={data.faqs}
				/>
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
