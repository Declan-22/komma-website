<script lang="ts">
	import kommaModelsGraphic from '#lib/assets/kommagraphicmodels.png';
	import {
		ORGANIZATION_ID,
		SITE_ORIGIN,
		WEBSITE_ID,
		buildBreadcrumbList,
		buildSoftwareApplication,
		serializeJsonLd
	} from '#lib/seo/structuredData.js';

	type ModelLogo = 'parakeet' | 'cohere' | 'pyannote' | 'komma';

	interface ModelSpec {
		id: string;
		name: string;
		desc: string;
		size: string;
		logo: ModelLogo;
	}

	interface ModelGroup {
		id: string;
		title: string;
		models: ModelSpec[];
	}

	const MODEL_GROUPS: ModelGroup[] = [
		{
			id: 'transcription',
			title: 'Transcription',
			models: [
				{
					id: 'parakeet-tdt-0.6b-v3',
					name: 'Parakeet TDT 0.6B v3',
					desc: 'Fast multilingual speech recognition.',
					size: '710 MB',
					logo: 'parakeet'
				},
				{
					id: 'cohere-transcribe-2.0-nano-q8',
					name: 'Cohere Transcribe 2.0 Nano',
					desc: 'High-accuracy 14-language transcription.',
					size: '504 MB',
					logo: 'cohere'
				},
				{
					id: 'cohere-transcribe-2.0-nano-q4',
					name: 'Cohere Transcribe 2.0 Nano Lite',
					desc: 'Lighter build for lower RAM usage.',
					size: '367 MB',
					logo: 'cohere'
				}
			]
		},
		{
			id: 'diarization',
			title: 'Speaker Diarization',
			models: [
				{
					id: 'wespeaker-resnet34-lm',
					name: 'PyAnnote + WeSpeaker',
					desc: 'Separates speakers and recognizes saved voices.',
					size: '32 MB',
					logo: 'pyannote'
				}
			]
		},
		{
			id: 'enhancement',
			title: 'Note Enhancement',
			models: [
				{
					id: 'komma-brief-1.7b-q8',
					name: 'Komma Brief 1.7B',
					desc: 'Fine-tuned for long meeting notes.',
					size: '1.85 GB',
					logo: 'komma'
				},
				{
					id: 'komma-jot-0.6b-q4',
					name: 'Komma Jot 0.6B',
					desc: 'Fastest local note enhancement.',
					size: '400 MB',
					logo: 'komma'
				}
			]
		}
	];

	const jsonLd = serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'TechArticle',
				headline: 'Komma Local AI Models',
				description:
					'On-device speech recognition, speaker diarization, and note enhancement models supported by Komma on Windows and macOS.',
				url: `${SITE_ORIGIN}/models`,
				isPartOf: { '@id': WEBSITE_ID },
				publisher: { '@id': ORGANIZATION_ID },
				about: buildSoftwareApplication()
			},
			buildBreadcrumbList([
				{ name: 'Home', href: '/' },
				{ name: 'Models', href: '/models' }
			])
		]
	});
</script>

<svelte:head>
	<title>Models | Komma</title>
	<meta
		name="description"
		content="Explore the local on-device models inside Komma: Parakeet TDT 0.6B v3, Cohere Transcribe 2.0 Nano, PyAnnote + WeSpeaker diarization, and fine-tuned Komma Brief and Jot note models."
	/>
	<meta property="og:title" content="Models | Komma" />
	<meta
		property="og:description"
		content="On-device transcription, speaker diarization, and fine-tuned meeting note models running locally via Vulkan and Metal."
	/>
	<meta name="twitter:title" content="Models | Komma" />
	<meta
		name="twitter:description"
		content="On-device transcription, speaker diarization, and fine-tuned meeting note models running locally via Vulkan and Metal."
	/>
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<article class="models-page">
	<header class="models-header">
		<h1 class="models-title">
			<span>Models</span>
			<img src={kommaModelsGraphic} alt="" aria-hidden="true" class="models-inline-graphic" />
		</h1>
		<p class="models-subtitle">
			Every model runs locally via Vulkan or Metal, verifies with SHA-256, and unloads when idle.
		</p>
	</header>

	<div class="groups-stack">
		{#each MODEL_GROUPS as group (group.id)}
			<section class="model-group" aria-labelledby="group-{group.id}">
				<h2 id="group-{group.id}" class="group-title">{group.title}</h2>

				<ul class="model-list">
					{#each group.models as model (model.id)}
						<li class="model-row">
							<div class="model-left">
								<span class="model-logo" aria-hidden="true">
									{#if model.logo === 'parakeet'}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 16 16">
											<path d="M0 0h16v16H0z" fill="none" />
											<path fill="currentColor" d="M1.635 7.146S3.08 5.012 5.97 4.791v-.774C2.77 4.273 0 6.983 0 6.983s1.57 4.536 5.97 4.952v-.824c-3.23-.406-4.335-3.965-4.335-3.965M5.97 9.475v.753c-2.44-.435-3.118-2.972-3.118-2.972S4.023 5.958 5.97 5.747v.828h-.004c-1.021-.123-1.82.83-1.82.83s.448 1.607 1.824 2.07M6 2l-.03 2.017A7 7 0 0 1 6.252 4c3.637-.123 6.007 2.983 6.007 2.983s-2.722 3.31-5.557 3.31q-.39-.002-.732-.065v.883q.292.039.61.04c2.638 0 4.546-1.348 6.394-2.943c.307.246 1.561.842 1.819 1.104c-1.757 1.47-5.852 2.657-8.173 2.657a7 7 0 0 1-.65-.034V14H16l.03-12zm-.03 3.747v-.956a6 6 0 0 1 .282-.015c2.616-.082 4.332 2.248 4.332 2.248S8.73 9.598 6.743 9.598c-.286 0-.542-.046-.773-.123v-2.9c1.018.123 1.223.572 1.835 1.593L9.167 7.02s-.994-1.304-2.67-1.304a5 5 0 0 0-.527.031" />
										</svg>
									{:else if model.logo === 'cohere'}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
											<path d="M0 0h24v24H0z" fill="none" />
											<path fill="currentColor" d="M8.27 1.58 L17.67 1.58 C23.5 1.58 23.93 8.49 18.97 10.43 L10.11 13.67 C5.2 15.51 1.31 12.92 1.31 8.6 C1.31 4.39 4.49 1.58 8.27 1.58 Z M1.79 19.34 A3.19 3.19 0 1 0 8.17 19.34 A3.19 3.19 0 1 0 1.79 19.34 Z M13.78 14.65 L16.91 13.46 C20.37 12.27 22.8 14.81 22.8 18.05 C22.8 20.8 20.59 22.64 17.94 22.64 L14.86 22.64 C10.11 22.64 9.57 16.27 13.78 14.65 Z" />
										</svg>
									{:else if model.logo === 'pyannote'}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 20 20">
											<path d="M0 0h20v20H0z" fill="none" />
											<g fill="currentColor">
												<path d="M3.505 2.365A41 41 0 0 1 9 2q2.796.002 5.495.365c1.247.167 2.18 1.108 2.435 2.268a5 5 0 0 0-.577-.069a43 43 0 0 0-4.706 0C9.229 4.696 7.5 6.727 7.5 8.998v2.24c0 1.413.67 2.735 1.76 3.562l-2.98 2.98A.75.75 0 0 1 5 17.25v-3.443q-.752-.072-1.495-.172C2.033 13.438 1 12.162 1 10.72V5.28c0-1.441 1.033-2.717 2.505-2.914" />
												<path d="M14 6q-1.144 0-2.271.062C10.157 6.148 9 7.472 9 8.998v2.24c0 1.519 1.147 2.839 2.71 2.935q.321.02.642.034c.2.009.385.09.518.224l2.35 2.35a.75.75 0 0 0 1.28-.531v-2.07c1.453-.195 2.5-1.463 2.5-2.915V8.998c0-1.526-1.157-2.85-2.729-2.936A42 42 0 0 0 14 6" />
											</g>
										</svg>
									{:else}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
											<path d="M0 0h24v24H0z" fill="none" />
											<path fill="currentColor" d="M6.727 24c0-.555-.044-1.02.02-1.469c.027-.191.25-.396.433-.511c.887-.563 1.85-1.013 2.677-1.659c2.676-2.092 4.262-4.846 4.349-8.424c.024-1.015-.35-1.27-1.202-.873c-2.463 1.142-5.112.472-6.525-1.65c-1.541-2.316-1.324-5.4.523-7.422C9.36-.59 13.242-.668 15.919 1.8c1.603 1.478 2.365 3.386 2.555 5.557c.637 7.271-3.01 13.265-9.649 15.898c-.657.26-1.33.475-2.098.746" />
										</svg>
									{/if}
								</span>

								<div class="model-meta">
									<span class="model-name">{model.name}</span>
									<span class="model-desc">{model.desc}</span>
								</div>
							</div>

							<span class="model-size">{model.size}</span>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>

	<p class="models-footnote">
		Read <a href="/security" class="inline-link">Security</a> for local storage details, or
		<a href="/pricing" class="inline-link">Pricing</a> to start a 7-day free trial.
	</p>
</article>

<style>
	.models-page {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(48px, 8vh, 88px) clamp(16px, 3vw, 32px) clamp(44px, 6vh, 72px);
	}

	.models-header {
		max-width: 720px;
		margin: 0 auto clamp(36px, 6vh, 56px);
	}

	.models-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2.1rem, 4.4vw, 3rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
		display: inline-flex;
		align-items: flex-end;
		gap: 0.06em;
	}

	.models-inline-graphic {
		height: clamp(4.6rem, 9.2vw, 6.4rem);
		width: auto;
		display: inline-block;
		margin: -2.1rem 0 -0.28rem -0.2rem;
		transform: translateY(calc(0.16em - 6px));
		user-select: none;
		pointer-events: none;
	}

	.models-subtitle {
		margin: 12px 0 0;
		font-family: var(--font-sans);
		font-size: clamp(0.90625rem, 0.85rem + 0.2vw, 1rem);
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-secondary);
		max-width: 72ch;
	}

	.groups-stack {
		max-width: 720px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: clamp(32px, 5vh, 48px);
	}

	.model-group {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.group-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.1875rem, 2vw, 1.375rem);
		font-weight: 400;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.model-list {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 1px solid var(--border-subtle);
	}

	.model-row {
		padding: 16px 0;
		border-bottom: 1px solid var(--border-subtle);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	.model-left {
		display: flex;
		align-items: center;
		gap: 14px;
		min-width: 0;
		flex: 1;
	}

	.model-logo {
		width: 18px;
		height: 18px;
		color: var(--text-secondary);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 17px;
		flex-shrink: 0;
	}

	.model-logo :global(svg) {
		width: 1em;
		height: 1em;
		display: block;
	}

	.model-meta {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.model-name {
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 550;
		letter-spacing: -0.01em;
		color: var(--text-primary);
	}

	.model-desc {
		font-family: var(--font-sans);
		font-size: 0.84375rem;
		font-weight: 450;
		line-height: 1.45;
		color: var(--text-secondary);
	}

	.model-size {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8125rem;
		color: var(--text-muted);
		white-space: nowrap;
		flex-shrink: 0;
	}

	.models-footnote {
		max-width: 720px;
		margin: clamp(28px, 4.5vh, 42px) auto 0;
		font-family: var(--font-sans);
		font-size: 0.84375rem;
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-muted);
	}

	.inline-link {
		color: var(--text-secondary);
		text-decoration: underline;
		text-underline-offset: 2px;
		transition: color 140ms ease;
	}

	.inline-link:hover {
		color: var(--text-primary);
	}

	@media (max-width: 768px) {
		.models-page {
			padding: 36px 12px 44px;
		}

		.model-row {
			align-items: flex-start;
		}

		.model-size {
			padding-top: 2px;
		}
	}
</style>
