<script lang="ts">
	import { page } from '$app/state';

	let status = $derived(page.status || 500);
	let heading = $derived(status === 404 ? 'Page not found' : 'Something went wrong');
	let pageTitle = $derived(
		status === 404 ? '404 — Page Not Found | Komma' : `${status} — Error | Komma`
	);
	let message = $derived(
		status === 404
			? 'The page you are looking for does not exist or may have moved.'
			: page.error?.message || 'An unexpected error occurred while loading this page.'
	);
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<section class="error-page" aria-labelledby="error-heading">
	<div class="error-card">
		<p class="error-status">Error {status}</p>
		<h1 id="error-heading">{heading}</h1>
		<p class="error-message">{message}</p>
		<a class="error-home-link" href="/">Back to home</a>
	</div>
</section>

<style>
	.error-page {
		min-height: calc(100dvh - 180px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 4rem 1.5rem;
	}

	.error-card {
		max-width: 32rem;
		width: 100%;
		padding: 2.5rem 2rem;
		background: var(--bg-elevated);
		border: 1px solid var(--border-default);
		border-radius: 12px;
		text-align: center;
	}

	.error-status {
		margin: 0 0 0.75rem;
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	h1 {
		margin: 0 0 0.75rem;
		font-family: var(--font-serif);
		font-size: clamp(1.75rem, 4vw, 2.25rem);
		font-weight: 400;
		line-height: 1.2;
		color: var(--text-primary);
	}

	.error-message {
		margin: 0 0 1.75rem;
		font-size: 1rem;
		line-height: 1.6;
		color: var(--text-secondary);
	}

	.error-home-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.7rem 1.35rem;
		border-radius: 8px;
		background: var(--accent);
		color: var(--accent-text);
		font-weight: 600;
		text-decoration: none;
		transition: background-color 150ms ease;
	}

	.error-home-link:hover {
		background: var(--accent-hover);
	}
</style>
