<script lang="ts">
	import kommaGraphic from '#lib/assets/kommagraphic.png';
	import mockupBg from '#lib/assets/mockup-bg.jpeg';
	import DownloadButton from '#lib/components/DownloadButton.svelte';
	import KommaMockup from '#lib/components/KommaMockup.svelte';
	import ModesSection from '#lib/components/ModesSection.svelte';
	import PricingSection from '#lib/components/PricingSection.svelte';
	import FaqSection from '#lib/components/FaqSection.svelte';

	const homeStructuredData = JSON.stringify({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'SoftwareApplication',
				name: 'Komma',
				applicationCategory: 'ProductivityApplication',
				operatingSystem: 'Windows 10, Windows 11, macOS 13+',
				url: 'https://komma.so',
				downloadUrl: 'https://komma.so/download',
				description:
					'Offline dictation and local AI meeting notes for Windows and macOS. Dictate into any app, separate speakers locally, and synthesize rough notes with verbatim citations with 0 KB uploaded to the cloud.',
				offers: {
					'@type': 'Offer',
					price: '39',
					priceCurrency: 'USD',
					availability: 'https://schema.org/InStock',
					url: 'https://komma.so/pricing'
				}
			},
			{
				'@type': 'FAQPage',
				mainEntity: [
					{
						'@type': 'Question',
						name: 'What is Komma?',
						acceptedAnswer: {
							'@type': 'Answer',
							text: 'Komma is an offline-first desktop app for Windows and macOS that combines system-wide voice typing with local meeting notes. Hold a shortcut to dictate directly into any app, or record conversations and let Komma separate speakers and synthesize your rough notes with verbatim citations.'
						}
					},
					{
						'@type': 'Question',
						name: 'Does Komma really work completely offline?',
						acceptedAnswer: {
							'@type': 'Answer',
							text: 'Yes. Speech recognition, speaker diarization, and note enhancement all run locally on your machine using on-device models with zero internet connection and 0 KB uploaded to the cloud.'
						}
					},
					{
						'@type': 'Question',
						name: 'Does a bot join my calls or meetings?',
						acceptedAnswer: {
							'@type': 'Answer',
							text: 'Never. Komma captures your microphone and system audio natively through your operating system alongside Zoom, Google Meet, Microsoft Teams, Discord, lectures, and in-person conversations without placing a bot in your call.'
						}
					},
					{
						'@type': 'Question',
						name: 'How much memory and hardware does Komma need?',
						acceptedAnswer: {
							'@type': 'Answer',
							text: 'Komma is built natively in Rust with GPUI instead of Electron. It sits around 30 MB of RAM at idle and stays under 200 MB while transcribing or enhancing with GPU acceleration.'
						}
					},
					{
						'@type': 'Question',
						name: 'Where are my audio, transcripts, and notes stored?',
						acceptedAnswer: {
							'@type': 'Answer',
							text: 'Everything stays strictly on your computer inside your local application data directory. You can export or permanently delete any item at any time.'
						}
					},
					{
						'@type': 'Question',
						name: 'Which operating systems does Komma support?',
						acceptedAnswer: {
							'@type': 'Answer',
							text: 'Komma runs natively on Windows 10 and 11 as well as macOS (Apple Silicon and Intel).'
						}
					}
				]
			}
		]
	});
</script>

<svelte:head>
	<title>Komma | Offline Voice Typing &amp; Local AI Meeting Notes</title>
	<meta
		name="description"
		content="Speak to type. Record to remember. Komma is an offline-first Windows and macOS desktop app for system-wide voice typing, local meeting notes, live speaker diarization, and calendar sync. $39 one-time with a 7-day free trial."
	/>
	<meta property="og:title" content="Komma | Offline Voice Typing & Local AI Meeting Notes" />
	<meta
		property="og:description"
		content="Dictate directly into any app or record conversations locally with zero cloud uploads and no meeting bots. $39 one-time for Windows and macOS."
	/>
	<meta name="twitter:title" content="Komma | Offline Voice Typing & Local AI Meeting Notes" />
	<meta
		name="twitter:description"
		content="Dictate directly into any app or record conversations locally with zero cloud uploads and no meeting bots. $39 one-time for Windows and macOS."
	/>
	<svelte:element this={'script'} type="application/ld+json">{homeStructuredData}</svelte:element>
</svelte:head>

<section class="hero" aria-labelledby="hero-headline">
	<h1 id="hero-headline" class="headline">
		<span class="headline-line">
			<span>Speak</span>
			<img src={kommaGraphic} alt="" aria-hidden="true" class="inline-graphic" />
			<span>to type.</span>
		</span>
		<span class="headline-line">
			<span>Record to</span>
			<em class="serif-italic">remember.</em>
		</span>
	</h1>

	<div class="hero-intro">
		<p class="intro-title">Offline dictation and meeting notes</p>
		<p class="intro-desc">
			Dictate directly into any app or record a conversation locally. Komma transcribes, separates
			speakers, and synthesizes your rough notes into structured writing without ever sending audio
			to the cloud.
		</p>
	</div>

	<div class="hero-bottom">
		<div class="hero-cta">
			<DownloadButton />
			<a href="#pricing" class="pricing-btn">Pricing</a>
		</div>

		<ul class="hero-stats" aria-label="Komma key metrics">
			<li class="hero-stat">
				<span class="stat-icon" aria-hidden="true">
					<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
						<path d="M0 0h24v24H0z" fill="none" />
						<g fill="none" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M11.492 19h-4" />
							<path d="M9.992 19v-4" />
							<path stroke-linecap="round" stroke-linejoin="round" d="M19.492 12h-2l.25 1h1.5z" />
							<path
								d="M14.992 15c0-1.414 0-2.121.44-2.56c.439-.44 1.146-.44 2.56-.44h1c1.414 0 2.121 0 2.56.44c.44.439.44 1.146.44 2.56v4c0 1.414 0 2.121-.44 2.56c-.439.44-1.146.44-2.56.44h-1c-1.414 0-2.121 0-2.56-.44c-.44-.439-.44-1.146-.44-2.56z"
							/>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M11.492 15h-3.8c-2.687 0-4.03 0-4.865-.816s-.835-2.129-.835-4.755V7.57c0-2.626 0-3.94.835-4.755S5.005 2 7.692 2h7.6c2.687 0 4.03 0 4.865.816s.835 2.129.835 4.755V8.5"
							/>
						</g>
					</svg>
				</span>
				<span class="stat-value">100%</span>
				<span class="stat-label">On-Device</span>
			</li>

			<li class="hero-stat">
				<span class="stat-icon" aria-hidden="true">
					<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
						<path d="M0 0h24v24H0z" fill="none" />
						<path
							fill="none"
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M17.478 10.5h.022a4.5 4.5 0 0 1 3.843 6.843M17.478 10.5q.021-.247.022-.5a5.5 5.5 0 0 0-8.259-4.759m8.237 5.26a5.5 5.5 0 0 1-.719 2.258M6.52 9.523A5 5 0 0 0 7 19.5h10.5a4.5 4.5 0 0 0 1.677-.323M6.52 9.523Q6.757 9.5 7 9.5c1.126 0 2.165.372 3 1m-3.48-.977c.071-.827.325-1.6.721-2.282M2 2l20 20"
						/>
					</svg>
				</span>
				<span class="stat-value">0 KB</span>
				<span class="stat-label">Cloud Upload</span>
			</li>

			<li class="hero-stat">
				<span class="stat-icon" aria-hidden="true">
					<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
						<path d="M0 0h24v24H0z" fill="none" />
						<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2">
							<path
								d="M14.5 7h-5c-3.287 0-4.931 0-6.038.908a4 4 0 0 0-.554.554C2 9.57 2 11.212 2 14.5s0 4.931.908 6.038a4 4 0 0 0 .554.554C4.57 22 6.212 22 9.5 22h5c3.288 0 4.931 0 6.038-.908q.304-.25.554-.554C22 19.43 22 17.788 22 14.5c0-3.287 0-4.931-.908-6.038a4 4 0 0 0-.554-.554C19.43 7 17.788 7 14.5 7Z"
							/>
							<path
								stroke-linejoin="round"
								d="M12 7V5a1 1 0 0 1 1-1a1 1 0 0 0 1-1V2M7 12h1m3.5 0h1m3.5 0h1M7 17h10"
							/>
						</g>
					</svg>
				</span>
				<span class="stat-value">3×</span>
				<span class="stat-label">Faster Typing</span>
			</li>
		</ul>
	</div>
</section>

<section class="mockup-band" aria-label="Komma application preview">
	<div class="band-dash top" aria-hidden="true"></div>
	<div class="mockup-band-inner">
		<img src={mockupBg} alt="" aria-hidden="true" class="mockup-bg-img" />
		<div class="mockup-stage">
			<KommaMockup />
		</div>
	</div>
</section>

<div class="hatch-divider" aria-hidden="true"></div>

<ModesSection />

<div class="hatch-divider" aria-hidden="true"></div>

<PricingSection />

<div class="hatch-divider" aria-hidden="true"></div>

<FaqSection />

<div class="hatch-divider" aria-hidden="true"></div>

<style>
	.hero {
		max-width: min(840px, var(--rail-width));
		margin: 0 auto;
		padding: clamp(56px, 9vh, 104px) 24px clamp(44px, 6.5vh, 68px);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		text-align: left;
	}

	.headline {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2.55rem, 7.2vw, 4.125rem);
		font-weight: 400;
		line-height: 0.98;
		letter-spacing: -0.04em;
		word-spacing: -0.08em;
		color: var(--text-primary);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0;
	}

	.headline-line {
		display: inline-flex;
		align-items: center;
		justify-content: flex-start;
		flex-wrap: wrap;
		gap: 0.08em;
	}

	.inline-graphic {
		height: 1.68em;
		width: auto;
		display: inline-block;
		vertical-align: middle;
		margin: -0.44em -0.2em -0.26em;
		transform: translateY(calc(-0.1em - 5px));
		user-select: none;
		pointer-events: none;
	}

	.serif-italic {
		font-style: italic;
		font-weight: 400;
		padding-right: 0.02em;
	}

	.hero-intro {
		margin-top: clamp(52px, 8.5vh, 88px);
		max-width: 470px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.intro-title,
	.intro-desc {
		margin: 0;
		font-family: var(--font-sans);
		font-size: clamp(0.8125rem, 0.72rem + 0.32vw, 0.9375rem);
		font-weight: 450;
		line-height: 1.52;
	}

	.intro-title {
		color: var(--text-primary);
	}

	.intro-desc {
		color: var(--text-secondary);
	}

	.hero-bottom {
		width: 100%;
		margin-top: 14px;
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 28px;
	}

	.hero-cta {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
		flex-shrink: 0;
	}

	.pricing-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 36px;
		padding: 0 15px;
		border-radius: 12px;
		font-size: 0.9375rem;
		font-weight: 500;
		background-color: var(--bg-hover);
		color: var(--text-primary);
		border: none;
		transition: background-color 140ms ease;
	}

	.pricing-btn:hover {
		background-color: var(--bg-active);
	}

	.pricing-btn:active {
		opacity: 0.88;
	}

	.hero-stats {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		align-items: flex-start;
		gap: clamp(22px, 3vw, 36px);
	}

	.hero-stat {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		text-align: left;
	}

	.stat-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 18px;
		color: var(--text-secondary);
		margin-bottom: 6px;
		line-height: 1;
	}

	.stat-value,
	.stat-label {
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
		line-height: 1.38;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.stat-value {
	    font-size: 0.7875rem;
		font-weight: 500;
		color: var(--text-primary);
		font-variant-numeric: tabular-nums;
	}

	.stat-label {
	    font-size: 0.6875rem;
		font-weight: 400;
		color: var(--text-muted);
	}

	/* Full-width architectural band with diagonal hatched outer margins */
	.mockup-band {
		position: relative;
		width: 100%;
		padding: 3px 0 0;
	}

	.band-dash {
		position: absolute;
		left: 0;
		right: 0;
		height: 1px;
		pointer-events: none;
		z-index: 6;
		background-image: repeating-linear-gradient(
			to right,
			var(--rail-color) 0 8px,
			transparent 8px 14px
		);
	}

	.band-dash.top {
		top: 0;
	}

	.mockup-band::before,
	.mockup-band::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: max(0px, calc((100% - var(--rail-width)) / 2));
		pointer-events: none;
		background-image: repeating-linear-gradient(
			-45deg,
			transparent 0 7px,
			var(--hatch-color) 7px 8px
		);
	}

	.mockup-band::before {
		left: 0;
	}

	.mockup-band::after {
		right: 0;
	}

	.mockup-band-inner {
		position: relative;
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: 0;
		overflow: hidden;
	}

	.mockup-bg-img {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 1px;
		right: 1px;
		width: calc(100% - 2px);
		height: 100%;
		object-fit: cover;
		object-position: left top;
		pointer-events: none;
		user-select: none;
		z-index: 0;
	}

	.mockup-stage {
		position: relative;
		z-index: 1;
		padding: 28px 32px 0;
	}

	.hatch-divider {
		width: 100%;
		height: 18px;
		border-top: 1px solid var(--border-subtle);
		border-bottom: 1px solid var(--border-subtle);
		background-image: repeating-linear-gradient(
			45deg,
			var(--hatch-color) 0 1px,
			transparent 1px 8px
		);
	}

	@media (max-width: 768px) {
		.hero {
			padding: 48px 16px 36px;
		}

		.hero-intro {
			margin-top: 40px;
		}

		.hero-bottom {
			flex-direction: column;
			align-items: flex-start;
			gap: 28px;
		}

		.hero-stats {
			flex-wrap: wrap;
			gap: 20px 28px;
		}

		.mockup-stage {
			padding: 14px 10px 0;
		}
	}
</style>
