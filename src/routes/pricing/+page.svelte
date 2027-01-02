<script lang="ts">
	import PricingSection from '#lib/components/PricingSection.svelte';
	import { PLATFORM_MANIFEST } from '#lib/data/kommaSpecs.ts';
	import {
		SITE_ORIGIN,
		SOFTWARE_ID,
		buildBreadcrumbList,
		buildFaqPage,
		buildOgImageObject,
		buildWebPage,
		normalizeSiteUrl,
		serializeJsonLd
	} from '#lib/seo/structuredData.js';

	interface PricingFaqItem {
		id: string;
		question: string;
		answer: string;
	}

	const PRICING_FAQS: PricingFaqItem[] = [
		{
			id: 'free-trial',
			question: 'How does the 7-day free trial work?',
			answer:
				'Download Komma and use every feature free for 7 days with no account and no credit card. When the trial ends, you can purchase a license key or paste one you already bought into app settings.'
		},
		{
			id: 'no-subscription',
			question: 'Is Komma a subscription?',
			answer:
				'No. Komma is a $39 one-time purchase. Because speech recognition, speaker diarization, and note enhancement run locally on your own hardware, there are no monthly cloud fees or per-minute limits.'
		},
		{
			id: 'license-delivery',
			question: 'How do I receive and activate my license key?',
			answer:
				'Checkout is processed securely through Polar, and your license key is emailed to you immediately after purchase. Enter your key once in Komma settings to activate, then use the app completely offline.'
		},
		{
			id: 'device-limit',
			question: 'How many computers does one license cover?',
			answer: `${PLATFORM_MANIFEST.devicesSentence} If you switch to a new machine, you can deactivate an older computer and move your license over.`
		},
		{
			id: 'updates',
			question: 'What happens after 1 year of updates?',
			answer:
				'You keep using the version of Komma you have forever, and all of your local transcripts and meeting notes stay on your machine. Renewing for another year of updates is completely optional.'
		},
		{
			id: 'invoices-refunds',
			question: 'Do I get an invoice or receipt for reimbursement?',
			answer:
				'Yes. Polar automatically emails a full receipt and tax invoice right after checkout, which you can use for company expense reimbursement.'
		}
	];

	const pricingUrl = normalizeSiteUrl('/pricing');
	const jsonLd = serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [
			buildWebPage({
				name: 'Pricing | Komma',
				description: `Komma is a $39 one-time purchase for ${PLATFORM_MANIFEST.summary}. One-time license for up to 2 personal computers, with 1 year of updates and a 7-day free trial.`,
				pathname: '/pricing',
				about: { '@id': SOFTWARE_ID },
				breadcrumb: { '@id': `${pricingUrl}#breadcrumb` },
				primaryImageOfPage: buildOgImageObject(`${SITE_ORIGIN}/og/pages/pricing.png`)
			}),
			buildBreadcrumbList(
				[
					{ name: 'Home', href: '/' },
					{ name: 'Pricing', href: '/pricing' }
				],
				'/pricing'
			),
			buildFaqPage(PRICING_FAQS, '/pricing')
		]
	});

	let openMap = $state<Record<string, boolean>>({
		'free-trial': true
	});

	function toggle(id: string) {
		openMap = {
			...openMap,
			[id]: !openMap[id]
		};
	}
</script>

<svelte:head>
	<title>Pricing: $39 One-Time Offline License | Komma</title>
	<meta
		name="description"
		content="Komma is a $39 one-time purchase for Windows, macOS, and Linux with offline voice typing, bot-free local meeting notes, 2 devices, and a 7-day free trial."
	/>
	<meta property="og:title" content="Pricing: $39 One-Time Offline License | Komma" />
	<meta
		property="og:description"
		content="$39 one-time purchase for Windows, macOS, and Linux. Up to 2 personal computers, 1 year of updates, and a 7-day free trial."
	/>
	<meta name="twitter:title" content="Pricing: $39 One-Time Offline License | Komma" />
	<meta
		name="twitter:description"
		content="$39 one-time purchase for Windows, macOS, and Linux. Up to 2 personal computers, 1 year of updates, and a 7-day free trial."
	/>
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="pricing-page">
	<PricingSection standalone={true} />

	<section class="pricing-faq" aria-labelledby="pricing-faq-heading">
		<div class="faq-inner">
			<h2 id="pricing-faq-heading" class="faq-heading">Licensing &amp; billing questions</h2>

			<div class="faq-list">
				{#each PRICING_FAQS as item (item.id)}
					<div class={['faq-item', { open: !!openMap[item.id] }]}>
						<button
							type="button"
							class="faq-trigger"
							aria-expanded={!!openMap[item.id]}
							aria-controls="pricing-faq-panel-{item.id}"
							onclick={() => toggle(item.id)}
						>
							<span class="faq-question">{item.question}</span>
							<span class={['faq-chevron', { open: !!openMap[item.id] }]} aria-hidden="true">
								<svg width="16" height="16" viewBox="0 0 20 20" fill="none">
									<path
										d="M5.5 7.75L10 12.25L14.5 7.75"
										stroke="currentColor"
										stroke-width="1.5"
										stroke-linecap="round"
										stroke-linejoin="round"
									/>
								</svg>
							</span>
						</button>

						<div id="pricing-faq-panel-{item.id}" class={['faq-panel', { open: !!openMap[item.id] }]}>
							<div class="faq-panel-inner">
								<p class="faq-answer">{item.answer}</p>
							</div>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>
</div>

<style>
	.pricing-page {
		width: 100%;
	}

	.pricing-faq {
		width: 100%;
		padding: clamp(24px, 4vh, 48px) 0 clamp(44px, 6vh, 72px);
	}

	.faq-inner {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: 0 clamp(16px, 3vw, 32px);
	}

	.faq-heading {
		margin: 0 auto clamp(28px, 4.5vh, 44px);
		max-width: 720px;
		font-family: var(--font-serif);
		font-size: clamp(1.5rem, 3vw, 2.05rem);
		font-weight: 400;
		line-height: 1.15;
		letter-spacing: -0.025em;
		color: var(--text-primary);
		text-align: center;
	}

	.faq-list {
		max-width: 720px;
		margin: 0 auto;
		border-top: 1px solid var(--border-subtle);
	}

	.faq-item {
		border-bottom: 1px solid var(--border-subtle);
	}

	.faq-trigger {
		width: 100%;
		padding: 20px 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		text-align: left;
		color: var(--text-primary);
		cursor: pointer;
	}

	.faq-question {
		font-family: var(--font-serif);
		font-size: clamp(1rem, 1.5vw, 1.125rem);
		font-weight: 400;
		line-height: 1.35;
		letter-spacing: -0.015em;
		color: var(--text-primary);
	}

	.faq-chevron {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		color: var(--text-secondary);
		transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.faq-chevron.open {
		transform: rotate(180deg);
	}

	.faq-panel {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.faq-panel.open {
		grid-template-rows: 1fr;
	}

	.faq-panel-inner {
		overflow: hidden;
	}

	.faq-answer {
		margin: 0;
		padding: 0 28px 22px 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.65;
		color: var(--text-secondary);
	}

	@media (max-width: 768px) {
		.faq-inner {
			padding: 0 12px;
		}

		.faq-answer {
			padding-right: 0;
		}
	}
</style>
