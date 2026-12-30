<script lang="ts">
	import { page } from '$app/state';

	let checkoutId = $derived(page.url.searchParams.get('checkout_id'));
</script>

<svelte:head>
	<title>Thank you | Komma</title>
	<meta
		name="description"
		content="Your Komma license key has been emailed to you. Activate it inside Komma Settings under Billing."
	/>
</svelte:head>

<article class="success-page">
	<div class="success-inner">
		<h1 class="page-title">Thank you for purchasing Komma.</h1>
		<p class="page-lead">
			Your license key and receipt have been emailed to you by Polar. You can activate Komma on up
			to 2 personal computers across Windows and macOS.
		</p>

		<ol class="steps-list">
			<li>Open the email from Polar and copy your Komma license key.</li>
			<li>
				Launch Komma (or <a href="/download" class="inline-link">download the app</a> if you haven't
				yet).
			</li>
			<li>
				Paste your key into the activation prompt or go to <strong>Settings &gt; Billing</strong> to
				activate. Once activated, Komma works completely offline.
			</li>
		</ol>

		{#if checkoutId}
			<p class="checkout-ref">Order reference: {checkoutId}</p>
		{/if}
	</div>
</article>

<style>
	.success-page {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(56px, 9vh, 96px) clamp(16px, 3vw, 32px) clamp(64px, 12vh, 120px);
	}

	.success-inner {
		max-width: 640px;
		margin: 0 auto;
	}

	.page-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2rem, 4.2vw, 2.75rem);
		font-weight: 400;
		line-height: 1.1;
		letter-spacing: -0.03em;
		color: var(--text-primary);
	}

	.page-lead {
		margin: 16px 0 0;
		font-family: var(--font-sans);
		font-size: 0.96875rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
	}

	.steps-list {
		margin: 28px 0 0;
		padding: 24px 0 0 1.25rem;
		border-top: 1px solid var(--border-subtle);
		display: flex;
		flex-direction: column;
		gap: 10px;
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
	}

	.steps-list strong {
		color: var(--text-primary);
		font-weight: 550;
	}

	.inline-link {
		color: var(--text-primary);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.checkout-ref {
		margin: 24px 0 0;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.78125rem;
		color: var(--text-muted);
	}

	@media (max-width: 768px) {
		.success-page {
			padding: 40px 12px 64px;
		}
	}
</style>
