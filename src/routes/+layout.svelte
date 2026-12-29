<script lang="ts">
	import '@fontsource-variable/allo';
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
	<Topbar />

	<main class="site-main">
		{@render children()}
	</main>

	<Footer />
</div>

<style>
	.site-shell {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
	}

	.site-main {
		flex: 1;
	}
</style>
