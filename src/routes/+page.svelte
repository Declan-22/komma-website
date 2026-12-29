<script lang="ts">
	import kommaGraphic from '#lib/assets/kommagraphic.png';
	import DownloadButton from '#lib/components/DownloadButton.svelte';
	import KommaMockup from '#lib/components/KommaMockup.svelte';
</script>

<section class="hero" aria-labelledby="hero-headline">
	<h1 id="hero-headline" class="headline">
		<span class="headline-line">
			<span>The new</span>
			<img src={kommaGraphic} alt="" aria-hidden="true" class="inline-graphic" />
			<span>home for</span>
		</span>
		<span class="headline-line">
			<em class="serif-italic">spoken</em> thought.
		</span>
	</h1>

	<p class="slogan">Dictate anywhere, transcribe everything.</p>

	<div class="hero-cta">
		<DownloadButton />
	</div>
</section>

<section class="mockup-band" aria-label="Komma application preview">
	<div class="band-dash top" aria-hidden="true"></div>
	<div class="mockup-band-inner">
		<KommaMockup />
	</div>
	<div class="band-dash bottom" aria-hidden="true"></div>
</section>

<style>
	.hero {
		max-width: 1200px;
		margin: 0 auto;
		padding: clamp(56px, 9vh, 108px) 24px clamp(44px, 6.5vh, 72px);
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}

	.headline {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2.125rem, 5.4vw, 4.125rem);
		font-weight: 400;
		line-height: 0.98;
		letter-spacing: -0.04em;
		word-spacing: -0.08em;
		color: var(--text-primary);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0;
	}

	.headline-line {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0.08em;
	}

	.inline-graphic {
		height: 1.68em;
		width: auto;
		display: inline-block;
		vertical-align: middle;
		margin: -0.44em -0.2em -0.26em;
		transform: translateY(-0.1em);
		user-select: none;
		pointer-events: none;
	}

	.serif-italic {
		font-style: italic;
		font-weight: 400;
		padding-right: 0.02em;
	}

	.slogan {
		margin: 12px 0 0;
		font-family: var(--font-sans);
		font-size: clamp(0.875rem, 1.3vw, 1rem);
		font-weight: 400;
		line-height: 1.45;
		color: var(--text-muted);
	}

	.hero-cta {
		margin-top: 22px;
	}

	/* Full-width architectural band with diagonal hatched outer margins */
	.mockup-band {
		position: relative;
		width: 100%;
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

	.band-dash.bottom {
		bottom: 0;
	}

	.mockup-band::before,
	.mockup-band::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: max(0px, calc((100% - 1200px) / 2));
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
		max-width: 1200px;
		margin: 0 auto;
		padding: 20px 24px 20px;
	}

	.mockup-band-inner :global(.mockup-frame) {
		margin-top: 0;
	}

	@media (max-width: 768px) {
		.hero {
			padding: 56px 20px 40px;
		}

		.mockup-band-inner {
			padding: 12px 16px 12px;
		}
	}
</style>
