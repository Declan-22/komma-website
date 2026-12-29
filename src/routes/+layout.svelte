<script lang="ts">
	import '@fontsource-variable/allo';
	import '@fontsource-variable/geist';
	import '@fontsource/libre-baskerville/400.css';
	import '@fontsource/libre-baskerville/400-italic.css';
	import '@fontsource/libre-baskerville/700.css';
	import '../app.css';

	import kommaLogo from '#lib/assets/komma-logo.png';
	import Topbar from '#lib/components/Topbar.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Komma</title>
	<link rel="icon" href={kommaLogo} />
</svelte:head>

<div class="site-shell">
	<div class="page-rails" aria-hidden="true"></div>

	<Topbar />

	<main class="site-main">
		{@render children()}
	</main>

	<Footer />
</div>

<style>
	.site-shell {
		position: relative;
		z-index: 1;
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
		overflow-x: clip;
	}

	.page-rails {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 50%;
		transform: translateX(-50%);
		width: min(100%, 1200px);
		pointer-events: none;
		z-index: 5;
	}

	.page-rails::before,
	.page-rails::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: 1px;
		background-image: repeating-linear-gradient(
			to bottom,
			var(--rail-color) 0 8px,
			transparent 8px 14px
		);
	}

	.page-rails::before {
		left: 0;
	}

	.page-rails::after {
		right: 0;
	}

	.site-main {
		flex: 1;
	}

	@media (max-width: 1220px) {
		.page-rails {
			display: none;
		}
	}
</style>
