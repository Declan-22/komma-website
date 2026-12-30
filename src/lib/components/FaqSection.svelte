<script lang="ts">
	import kommaFaqGraphic from '#lib/assets/kommagraphicfaq.png';

	interface FaqItem {
		id: string;
		question: string;
		answer: string;
		links?: boolean;
	}

	const FAQ_ITEMS: FaqItem[] = [
		{
			id: 'what-is-komma',
			question: 'What is Komma?',
			answer:
				'Komma is an offline-first desktop app for Windows and macOS that combines system-wide voice typing with local meeting notes. Hold a shortcut to dictate directly into any app, or record conversations and let Komma separate speakers and synthesize your rough notes with verbatim citations.'
		},
		{
			id: 'offline',
			question: 'Does Komma really work completely offline?',
			answer:
				'Yes. Speech recognition, speaker diarization, and note enhancement all run locally on your machine using on-device models. Once your chosen models are downloaded, Komma works with zero internet connection and 0 KB uploaded to the cloud.'
		},
		{
			id: 'no-bots',
			question: 'Does a bot join my calls or meetings?',
			answer:
				'Never. Komma captures your microphone and system audio natively through your operating system, so it works quietly alongside Zoom, Google Meet, Microsoft Teams, Discord, lectures, and in-person conversations without placing a bot in your call.'
		},
		{
			id: 'performance',
			question: 'How much memory and hardware does Komma need?',
			answer:
				'Komma is built natively in Rust with GPUI instead of Electron. It sits around 30 MB of RAM at idle and stays under 200 MB while transcribing or enhancing, loading local models into memory only when needed.'
		},
		{
			id: 'storage',
			question: 'Where are my audio, transcripts, and notes stored?',
			answer:
				'Everything stays strictly on your computer inside your local application data directory. We never see your recordings, speaker voiceprints, or notes, and you can export or permanently delete any item at any time.',
			links: true
		},
		{
			id: 'platforms',
			question: 'Which operating systems does Komma support?',
			answer:
				'Komma runs natively on Windows 10 and 11 as well as macOS (Apple Silicon and Intel). Your voice typing shortcut works system-wide across every desktop app, or copies straight to your clipboard when no text field is focused.'
		}
	];

	let openMap = $state<Record<string, boolean>>({
		'what-is-komma': true
	});

	function toggle(id: string) {
		openMap = {
			...openMap,
			[id]: !openMap[id]
		};
	}
</script>

<section id="faq" class="faq-section" aria-labelledby="faq-heading">
	<div class="faq-inner">
		<div class="faq-header-wrap">
			<h2 id="faq-heading" class="faq-heading">
				<span>Frequently asked questions</span>
				<img src={kommaFaqGraphic} alt="" aria-hidden="true" class="faq-inline-graphic" />
			</h2>
		</div>

		<div class="faq-list">
			{#each FAQ_ITEMS as item (item.id)}
				<div class={['faq-item', { open: !!openMap[item.id] }]}>
					<button
						type="button"
						class="faq-trigger"
						aria-expanded={!!openMap[item.id]}
						aria-controls="faq-panel-{item.id}"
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

					<div id="faq-panel-{item.id}" class={['faq-panel', { open: !!openMap[item.id] }]}>
						<div class="faq-panel-inner">
							<p class="faq-answer">
								{item.answer}
								{#if item.links}
									See our <a href="/privacy" class="faq-link">Privacy Policy</a> and
									<a href="/security" class="faq-link">Security</a> pages for full details.
								{/if}
							</p>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.faq-section {
		position: relative;
		width: 100%;
		padding: clamp(56px, 8vh, 96px) 0 clamp(44px, 6vh, 72px);
	}

	.faq-inner {
		max-width: min(740px, var(--rail-width));
		margin: 0 auto;
		padding: 0 24px;
	}

	.faq-header-wrap {
		display: flex;
		justify-content: center;
		margin: 0 0 clamp(32px, 5vh, 48px);
	}

	.faq-heading {
		margin: 0;
		text-align: center;
		font-family: var(--font-serif);
		font-size: clamp(1.85rem, 3.6vw, 2.5rem);
		font-weight: 400;
		line-height: 1.12;
		letter-spacing: -0.03em;
		color: var(--text-primary);
		display: inline-flex;
		align-items: flex-end;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0.08em;
	}

	.faq-inline-graphic {
		height: clamp(4.8rem, 9.8vw, 6.85rem);
		width: auto;
		display: inline-block;
		margin: -1.6rem -0.5rem -0.45rem -0.15rem;
		transform: translateY(calc(-0.08em + 1px));
		user-select: none;
		pointer-events: none;
	}

	.faq-list {
		border-top: 1px solid var(--border-subtle);
	}

	.faq-item {
		border-bottom: 1px solid var(--border-subtle);
	}

	.faq-trigger {
		width: 100%;
		padding: 22px 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		text-align: left;
		color: var(--text-primary);
	}

	.faq-question {
		font-family: var(--font-serif);
		font-size: clamp(1.0625rem, 1.5vw, 1.25rem);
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
		transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.faq-chevron.open {
		transform: rotate(180deg);
	}

	.faq-panel {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows 240ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.faq-panel.open {
		grid-template-rows: 1fr;
	}

	.faq-panel-inner {
		overflow: hidden;
	}

	.faq-answer {
		margin: 0;
		padding-bottom: 24px;
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 450;
		line-height: 1.65;
		color: var(--text-secondary);
		max-width: 64ch;
	}

	.faq-link {
		color: var(--text-secondary);
		text-decoration: underline;
		text-decoration-color: var(--border-default);
		text-underline-offset: 3px;
		transition:
			color 140ms ease,
			text-decoration-color 140ms ease;
	}

	.faq-link:hover {
		color: var(--text-primary);
		text-decoration-color: var(--text-primary);
	}

	@media (max-width: 768px) {
		.faq-inner {
			padding: 0 16px;
		}

		.faq-trigger {
			padding: 18px 0;
		}

		.faq-answer {
			font-size: 0.875rem;
			padding-bottom: 20px;
		}
	}
</style>
