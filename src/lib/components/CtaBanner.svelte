<script lang="ts">
	import DownloadButton from '#lib/components/DownloadButton.svelte';

	interface Props {
		title?: string;
		description?: string;
	}

	let {
		title = 'Try Komma free for 7 days',
		description = 'No account and no credit card required. Then $39 one-time for up to 2 personal computers across Windows and macOS.'
	}: Props = $props();
</script>

<section class="cta-banner" aria-label="Download and pricing call to action">
	<div class="cta-copy">
		<h2 class="cta-title">{title}</h2>
		<p class="cta-desc">{description}</p>
	</div>

	<div class="cta-actions">
		<DownloadButton href="/download" />
		<a href="/pricing" class="pricing-link">View Pricing ($39)</a>
	</div>
</section>

<style>
	.cta-banner {
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		border-radius: 16px;
		padding: clamp(24px, 3.5vw, 36px);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		flex-wrap: wrap;
	}

	.cta-copy {
		flex: 1;
		min-width: 240px;
	}

	.cta-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.25rem, 2.2vw, 1.5rem);
		font-weight: 400;
		line-height: 1.2;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.cta-desc {
		margin: 8px 0 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-secondary);
		max-width: 56ch;
	}

	.cta-actions {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.pricing-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 36px;
		padding: 0 15px;
		border-radius: 12px;
		font-size: 0.9375rem;
		font-weight: 500;
		color: var(--text-primary);
		background-color: var(--bg-elevated);
		border: 1px solid var(--border-default);
		transition:
			background-color 140ms ease,
			border-color 140ms ease;
	}

	.pricing-link:hover {
		background-color: var(--bg-hover);
	}
</style>
