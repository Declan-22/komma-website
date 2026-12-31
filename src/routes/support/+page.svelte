<script lang="ts">
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import PageFaq from '#lib/components/PageFaq.svelte';
	import type { BreadcrumbItem } from '#lib/data/seo.js';
	import { SUPPORT_FAQS, SUPPORT_TOPICS } from '#lib/data/support.js';
	import { buildSupportStructuredData } from '#lib/seo/structuredData.js';

	const breadcrumbs: BreadcrumbItem[] = [
		{ name: 'Home', href: '/' },
		{ name: 'Support', href: '/support' }
	];

	let openTopics = $state<Record<string, boolean>>({
		[SUPPORT_TOPICS[0].id]: true
	});

	function isTopicOpen(id: string): boolean {
		return Boolean(openTopics[id]);
	}

	function toggleTopic(id: string) {
		openTopics = {
			...openTopics,
			[id]: !isTopicOpen(id)
		};
	}

	function openTopicAndJump(id: string) {
		openTopics = {
			...openTopics,
			[id]: true
		};
	}

	const jsonLd = buildSupportStructuredData({
		name: 'Support | Komma',
		description:
			'Self-serve setup and troubleshooting guides for Komma on Windows and macOS: WASAPI loopback, Core Audio permissions, GPU acceleration, offline model verification, and Polar license activation.',
		pathname: '/support',
		email: 'support@komma.so',
		faqs: SUPPORT_FAQS
	});
</script>

<svelte:head>
	<title>Support | Komma</title>
	<meta
		name="description"
		content="Self-serve setup and troubleshooting guides for Komma on Windows and macOS: WASAPI loopback, Core Audio permissions, GPU acceleration, offline model verification, and Polar license activation."
	/>
	<meta property="og:title" content="Support | Komma" />
	<meta
		property="og:description"
		content="Troubleshoot Windows WASAPI loopback, macOS Core Audio permissions, Vulkan/Metal GPU acceleration, SHA-256 offline models, and Polar license activation."
	/>
	<meta name="twitter:title" content="Support | Komma" />
	<meta
		name="twitter:description"
		content="Troubleshoot Windows WASAPI loopback, macOS Core Audio permissions, Vulkan/Metal GPU acceleration, SHA-256 offline models, and Polar license activation."
	/>
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="doc-wrap">
	<article class="doc-sheet">
		<div class="doc-content">
			<header class="doc-header">
				<Breadcrumbs items={breadcrumbs} />
				<h1 class="doc-title">Support</h1>
				<p class="doc-intro">
					Step-by-step setup and troubleshooting guides for Komma on Windows 10/11 and macOS 13+.
					Expand a topic below to resolve audio capture, GPU acceleration, offline model, or Polar
					licensing issues directly.
				</p>

				<nav class="topic-nav" aria-label="Support topics">
					{#each SUPPORT_TOPICS as topic (topic.id)}
						<a
							href="#{topic.id}"
							class="topic-pill"
							onclick={() => openTopicAndJump(topic.id)}
						>
							{topic.title}
						</a>
					{/each}
					<a href="#contact-support" class="topic-pill topic-pill-accent">Contact support</a>
				</nav>
			</header>

			<div class="doc-body">
				<section class="doc-section" aria-labelledby="guides-heading">
					<h2 id="guides-heading" class="section-title">Setup &amp; troubleshooting guides</h2>
					<p class="section-desc">
						Select a guide to view verification steps for your operating system and local setup.
					</p>

					<div class="guides-list">
						{#each SUPPORT_TOPICS as topic (topic.id)}
							<section id={topic.id} class={['guide-card', { open: isTopicOpen(topic.id) }]}>
								<h3 class="guide-heading">
									<button
										type="button"
										class="guide-trigger"
										aria-expanded={isTopicOpen(topic.id)}
										aria-controls="guide-panel-{topic.id}"
										onclick={() => toggleTopic(topic.id)}
									>
										<span class="guide-meta">
											<span class="guide-badge">{topic.platform}</span>
											<span class="guide-title">{topic.title}</span>
											<span class="guide-summary">{topic.summary}</span>
										</span>
										<span class={['guide-chevron', { open: isTopicOpen(topic.id) }]} aria-hidden="true">
											<svg width="18" height="18" viewBox="0 0 20 20" fill="none">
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
								</h3>

								<div
									id="guide-panel-{topic.id}"
									class={['guide-panel', { open: isTopicOpen(topic.id) }]}
								>
									<div class="guide-panel-inner">
										<ol class="step-list">
											{#each topic.steps as step, index (step.title)}
												<li class="step-item">
													<span class="step-num" aria-hidden="true">{index + 1}</span>
													<div class="step-copy">
														<p class="step-title">{step.title}</p>
														<p class="step-detail">{step.detail}</p>
													</div>
												</li>
											{/each}
										</ol>
										<p class="guide-tip">
											<strong>Note:</strong>
											{topic.tip}
										</p>
									</div>
								</div>
							</section>
						{/each}
					</div>
				</section>

				<PageFaq heading="Frequently asked questions" idPrefix="support-faq" items={SUPPORT_FAQS} />

				<section id="contact-support" class="contact-card" aria-labelledby="contact-heading">
					<h2 id="contact-heading" class="contact-title">Still need help?</h2>
					<p class="contact-desc">
						If the guides above did not resolve your issue, email us directly with your OS version,
						Komma app version, and a brief note on what happened.
					</p>
					<div class="contact-actions">
						<a href="mailto:support@komma.so" class="contact-primary">Email support@komma.so</a>
						<a
							href="https://discord.gg/4KpVJ7TFXc"
							target="_blank"
							rel="noopener noreferrer"
							class="contact-secondary"
						>
							Join Discord community
						</a>
					</div>
					<p class="contact-links">
						Looking for specifications? Inspect our
						<a href="/models" class="inline-link">local AI models</a>,
						<a href="/security" class="inline-link">security architecture</a>, or
						<a href="/download" class="inline-link">latest downloads</a>.
					</p>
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
		max-width: 720px;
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

	.topic-nav {
		margin-top: 22px;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.topic-pill {
		display: inline-flex;
		align-items: center;
		padding: 6px 12px;
		border-radius: 999px;
		border: 1px solid var(--border-subtle);
		background-color: var(--bg-elevated);
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--text-secondary);
		transition:
			border-color 140ms ease,
			color 140ms ease,
			background-color 140ms ease;
	}

	.topic-pill:hover {
		border-color: var(--border-default);
		color: var(--text-primary);
		background-color: var(--bg-hover);
	}

	.topic-pill-accent {
		border-color: transparent;
		background-color: var(--accent-soft);
		color: var(--text-primary);
	}

	.doc-body {
		margin-top: 38px;
		display: flex;
		flex-direction: column;
		gap: 42px;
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

	.guides-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.guide-card {
		scroll-margin-top: 88px;
		border: 1px solid var(--border-subtle);
		border-radius: 14px;
		background-color: var(--bg-elevated);
		transition: border-color 160ms ease;
	}

	.guide-card.open {
		border-color: var(--border-default);
	}

	.guide-heading {
		margin: 0;
	}

	.guide-trigger {
		width: 100%;
		padding: 18px 20px;
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		text-align: left;
	}

	.guide-meta {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
		min-width: 0;
	}

	.guide-badge {
		display: inline-flex;
		align-items: center;
		padding: 2px 8px;
		border-radius: 999px;
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		font-family: var(--font-sans);
		font-size: 0.75rem;
		font-weight: 550;
		color: var(--text-muted);
	}

	.guide-title {
		font-family: var(--font-sans);
		font-size: 1rem;
		font-weight: 650;
		line-height: 1.35;
		letter-spacing: -0.015em;
		color: var(--text-primary);
	}

	.guide-summary {
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-secondary);
	}

	.guide-chevron {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		margin-top: 2px;
		color: var(--text-muted);
		transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.guide-chevron.open {
		transform: rotate(180deg);
	}

	.guide-panel {
		display: grid;
		grid-template-rows: 0fr;
		opacity: 0;
		transition:
			grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1),
			opacity 160ms ease;
	}

	.guide-panel.open {
		grid-template-rows: 1fr;
		opacity: 1;
	}

	.guide-panel-inner {
		overflow: hidden;
		padding: 0 20px;
	}

	.guide-panel.open .guide-panel-inner {
		padding: 0 20px 20px;
	}

	.step-list {
		margin: 0;
		padding: 16px 0 0;
		border-top: 1px solid var(--border-subtle);
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.step-item {
		display: flex;
		align-items: flex-start;
		gap: 12px;
	}

	.step-num {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 22px;
		margin-top: 1px;
		border-radius: 999px;
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		font-family: var(--font-sans);
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--text-primary);
		flex-shrink: 0;
	}

	.step-copy {
		display: flex;
		flex-direction: column;
		gap: 3px;
		min-width: 0;
	}

	.step-title {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 600;
		line-height: 1.4;
		color: var(--text-primary);
	}

	.step-detail {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 450;
		line-height: 1.58;
		color: var(--text-secondary);
	}

	.guide-tip {
		margin: 16px 0 0;
		padding: 12px 14px;
		border-radius: 10px;
		background-color: var(--bg-secondary);
		font-family: var(--font-sans);
		font-size: 0.84375rem;
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-secondary);
	}

	.guide-tip strong {
		color: var(--text-primary);
		font-weight: 600;
	}

	.contact-card {
		scroll-margin-top: 88px;
		padding: 24px;
		border-radius: 16px;
		border: 1px solid var(--border-subtle);
		background-color: var(--bg-elevated);
	}

	.contact-title {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 1.125rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.contact-desc {
		margin: 8px 0 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
	}

	.contact-actions {
		margin-top: 18px;
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.contact-primary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 10px 16px;
		border-radius: 10px;
		background-color: var(--accent);
		color: var(--accent-text);
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 600;
		transition: background-color 140ms ease;
	}

	.contact-primary:hover {
		background-color: var(--accent-hover);
	}

	.contact-secondary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 10px 16px;
		border-radius: 10px;
		border: 1px solid var(--border-default);
		background-color: transparent;
		color: var(--text-primary);
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 550;
		transition: background-color 140ms ease;
	}

	.contact-secondary:hover {
		background-color: var(--bg-hover);
	}

	.contact-links {
		margin: 16px 0 0;
		font-family: var(--font-sans);
		font-size: 0.84375rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-muted);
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

		.guide-trigger {
			padding: 16px;
		}

		.guide-panel-inner {
			padding: 0 16px;
		}

		.guide-panel.open .guide-panel-inner {
			padding: 0 16px 16px;
		}

		.contact-card {
			padding: 20px;
		}
	}
</style>
