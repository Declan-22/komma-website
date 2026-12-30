<svelte:head>
	<title>Support | Komma</title>
	<meta
		name="description"
		content="Help, troubleshooting, and licensing support for Komma on Windows and macOS."
	/>
</svelte:head>

<article class="empty-page">
	<div class="empty-inner">
		<h1 class="page-title">Support</h1>
		<p class="empty-state">Support documentation is coming soon.</p>
	</div>
</article>

<style>
	.empty-page {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(56px, 9vh, 96px) clamp(16px, 3vw, 32px) clamp(64px, 12vh, 120px);
	}

	.empty-inner {
		max-width: 720px;
		margin: 0 auto;
	}

	.page-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2.1rem, 4.4vw, 3rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.empty-state {
		margin: 28px 0 0;
		padding-top: 24px;
		border-top: 1px solid var(--border-subtle);
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-muted);
	}

	@media (max-width: 768px) {
		.empty-page {
			padding: 40px 12px 64px;
		}
	}
</style>
