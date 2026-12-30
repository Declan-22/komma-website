<script lang="ts">
	import gpuiGraphic from '#lib/assets/native_rust_gpui_graphic.png';
	import gpuiGraphicDark from '#lib/assets/native_rust_gpui_graphic_dark.png';
	import pipelineGraphic from '#lib/assets/streaming_audio_pipeline_graphic.png';
	import pipelineGraphicDark from '#lib/assets/streaming_audio_pipeline_graphic_dark.png';
	import speakerMemoryGraphic from '#lib/assets/speaker_memory_embeddings_graphic.png';
	import speakerMemoryGraphicDark from '#lib/assets/speaker_memory_embeddings_graphic_dark.png';
	import noteModelsGraphic from '#lib/assets/fine-tuned-note-models-graphic.png';
	import noteModelsGraphicDark from '#lib/assets/fine-tuned-note-models-graphic-dark.png';

	interface ArchitectureItem {
		id: string;
		title: string;
		description: string;
		image: string;
		imageDark: string;
		alt: string;
	}

	const ITEMS: ArchitectureItem[] = [
		{
			id: 'gpui',
			title: 'Native Rust & GPUI',
			description:
				'Built natively in Rust with GPUI instead of Electron. Komma sits around 30 MB of RAM at idle and stays under 200 MB while transcribing or enhancing, loading local models only when needed.',
			image: gpuiGraphic,
			imageDark: gpuiGraphicDark,
			alt: 'Isometric diagram of Komma GPUI renderer, on-demand models, and 30 MB idle to under 200 MB active memory footprint'
		},
		{
			id: 'pipeline',
			title: 'Streaming Audio Pipeline',
			description:
				'Mic and system audio are sliced into rolling chunks, segmented by voice activity, separated by speaker, and transcribed locally in one continuous low-latency pass.',
			image: pipelineGraphic,
			imageDark: pipelineGraphicDark,
			alt: 'Isometric stack showing Audio Chunking, Segmentation, Diarization, and Transcription stages'
		},
		{
			id: 'speaker-memory',
			title: 'Speaker Memory & Embeddings',
			description:
				'Each voice is distilled into a compact local voiceprint embedding stored on disk. Whenever someone speaks in a future note, Komma recognizes them automatically without re-labeling.',
			image: speakerMemoryGraphic,
			imageDark: speakerMemoryGraphicDark,
			alt: 'Stacked circular diagram showing Voice Embeddings, Speaker Clusters, and Speaker Memory'
		},
		{
			id: 'note-models',
			title: 'Fine-Tuned Note Models',
			description:
				'Compact local models fine-tuned specifically for note synthesis. They blend your jotted headers and questions with the full transcript, keeping every point anchored to its verbatim quote.',
			image: noteModelsGraphic,
			imageDark: noteModelsGraphicDark,
			alt: 'Diagram showing Jotted Notes and Verbatim Transcript feeding into Komma Fine-Tuned LLM to output Headings, Bullets, and Quote Links'
		}
	];
</script>

<section id="how-it-works" class="hiw-section" aria-labelledby="hiw-heading">
	<div class="hiw-header">
		<h2 id="hiw-heading" class="hiw-title">
			How it <em class="serif-italic">works.</em>
		</h2>
		<p class="hiw-subtitle">
			Every layer runs natively on your machine, from raw audio capture to grounded notes.
		</p>
	</div>

	<div class="hiw-grid-wrap">
		<div class="hiw-grid">
			{#each ITEMS as item (item.id)}
				<article class="hiw-card">
					<div class="hiw-copy">
						<h3 class="hiw-card-title">{item.title}</h3>
						<p class="hiw-card-desc">{item.description}</p>
					</div>

					<div class="hiw-visual">
						<img
							src={item.image}
							alt={item.alt}
							class="hiw-graphic light-only"
							loading="lazy"
						/>
						<img
							src={item.imageDark}
							alt={item.alt}
							class="hiw-graphic dark-only"
							loading="lazy"
						/>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>

<style>
	.hiw-section {
		position: relative;
		width: 100%;
		padding-top: clamp(56px, 8vh, 96px);
	}

	.hiw-header {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: 0 clamp(24px, 4vw, 56px) clamp(28px, 4.5vh, 44px);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
	}

	.hiw-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.75rem, 3.4vw, 2.5rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		word-spacing: -0.05em;
		color: var(--text-primary);
	}

	.serif-italic {
		font-style: italic;
		font-weight: 400;
	}

	.hiw-subtitle {
		margin: 0;
		font-family: var(--font-sans);
		font-size: clamp(0.84rem, 0.78rem + 0.2vw, 0.9375rem);
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-secondary);
		max-width: 48ch;
	}

	.hiw-grid-wrap {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: 0 clamp(24px, 4vw, 56px);
	}

	.hiw-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(16px, 2vw, 24px);
	}

	.hiw-card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border-radius: 14px;
		overflow: hidden;
		background-color: var(--bg-elevated);
		border: 1px solid var(--border-subtle);
	}

	.hiw-copy {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: clamp(20px, 2.4vw, 28px) clamp(20px, 2.4vw, 28px) clamp(18px, 2.2vw, 24px);
		background-color: var(--bg-secondary);
		border-bottom: 1px solid var(--border-subtle);
		flex: 1;
	}

	.hiw-visual {
		position: relative;
		width: 100%;
		aspect-ratio: 4 / 4.2;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		flex-shrink: 0;
		background-color: var(--bg-elevated);
	}

	.hiw-graphic {
		width: 100%;
		height: 100%;
		object-fit: contain;
		display: block;
		user-select: none;
		pointer-events: none;
	}

	.hiw-graphic.light-only {
		display: block;
	}

	.hiw-graphic.dark-only {
		display: none;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .hiw-graphic.light-only {
			display: none;
		}

		:global(:root:not([data-theme='light'])) .hiw-graphic.dark-only {
			display: block;
		}
	}

	:global(:root[data-theme='dark']) .hiw-graphic.light-only {
		display: none;
	}

	:global(:root[data-theme='dark']) .hiw-graphic.dark-only {
		display: block;
	}

	.hiw-card-title {
		margin: 0;
		font-family: var(--font-sans);
		font-size: clamp(1.1rem, 1.5vw, 1.3rem);
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.25;
		color: var(--text-primary);
	}

	.hiw-card-desc {
		margin: 0;
		font-family: var(--font-sans);
		font-size: clamp(0.84rem, 0.78rem + 0.2vw, 0.9375rem);
		font-weight: 450;
		line-height: 1.54;
		color: var(--text-secondary);
		max-width: 48ch;
	}

	@media (max-width: 860px) {
		.hiw-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 768px) {
		.hiw-header {
			padding: 0 16px 24px;
		}

		.hiw-grid-wrap {
			padding: 0 16px;
		}

		.hiw-copy {
			padding: 18px 18px 16px;
		}
	}
</style>
