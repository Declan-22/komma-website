<script lang="ts">
	import '@fontsource-variable/allo';
	import '@fontsource-variable/geist';
	import '@fontsource/libre-baskerville/400.css';
	import '@fontsource/libre-baskerville/400-italic.css';
	import '@fontsource/libre-baskerville/700.css';
	import '../app.css';

	import { page } from '$app/state';
	import kommaLogo from '#lib/assets/komma-logo.png';
	import paperTopLeft from '#lib/assets/paper-top-left.png';
	import paperTopRight from '#lib/assets/paper-top-right.png';
	import Topbar from '#lib/components/Topbar.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { serializeJsonLd } from '#lib/data/seo.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let canonicalUrl = $derived(
		`https://komma.so${page.url.pathname === '/' ? '/' : page.url.pathname.replace(/\/$/, '')}`
	);

	let isBlogArticle = $derived(page.route.id === '/blog/[slug]' && !page.error);

	const siteStructuredData = serializeJsonLd({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'Organization',
				name: 'Komma',
				url: 'https://komma.so',
				logo: 'https://komma.so/og-banner.png',
				sameAs: ['https://x.com/komma_so']
			},
			{
				'@type': 'WebSite',
				name: 'Komma',
				url: 'https://komma.so',
				description:
					'Offline-first desktop app for system-wide voice typing, local AI meeting notes, live speaker diarization, and calendar sync.'
			}
		]
	});
</script>

<svelte:head>
	<title>Komma | Offline Voice Typing &amp; Local AI Meeting Notes</title>
	<link rel="icon" href={kommaLogo} />
	<link rel="canonical" href={canonicalUrl} />
	<link
		rel="alternate"
		type="application/rss+xml"
		title="Komma Blog"
		href="https://komma.so/rss.xml"
	/>
	<meta property="og:site_name" content="Komma" />
	<meta property="og:url" content={canonicalUrl} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@komma_so" />
	{#if !isBlogArticle}
		<meta property="og:type" content="website" />
		<meta property="og:image" content="https://komma.so/og-banner.png" />
		<meta property="og:image:secure_url" content="https://komma.so/og-banner.png" />
		<meta property="og:image:type" content="image/png" />
		<meta property="og:image:width" content="1600" />
		<meta property="og:image:height" content="840" />
		<meta property="og:image:alt" content="Komma: Offline voice typing and local AI meeting notes" />
		<meta name="twitter:image" content="https://komma.so/og-banner.png" />
		<meta name="twitter:image:alt" content="Komma: Offline voice typing and local AI meeting notes" />
	{/if}
	<svelte:element this={'script'} type="application/ld+json">{siteStructuredData}</svelte:element>
</svelte:head>

<div class="site-shell">
	{#if page.url.pathname === '/'}
		<img src={paperTopLeft} alt="" aria-hidden="true" class="corner-paper corner-paper-left" />
		<img src={paperTopRight} alt="" aria-hidden="true" class="corner-paper corner-paper-right" />
	{/if}

	<Topbar />

	<main class="site-main">
		{#if page.url.pathname === '/'}
			<div class="page-rails" aria-hidden="true"></div>
		{/if}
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
		top: -69px;
		bottom: 0;
		left: 50%;
		transform: translateX(-50%);
		width: var(--rail-width);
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

	.corner-paper {
		position: absolute;
		top: 69px;
		height: auto;
		pointer-events: none;
		user-select: none;
		z-index: 10;
	}

	.corner-paper-left {
		left: 0;
		width: clamp(130px, 16vw, 240px);
	}

	.corner-paper-right {
		right: 0;
		width: clamp(120px, 14.5vw, 220px);
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .corner-paper {
			filter: brightness(0.86);
		}
	}

	:global(:root[data-theme='dark']) .corner-paper {
		filter: brightness(0.86);
	}

	.site-main {
		position: relative;
		z-index: 3;
		flex: 1;
	}

	@media (max-width: 1024px) {
		.corner-paper-left {
			width: clamp(100px, 15vw, 170px);
			transform: translateX(-18%);
		}

		.corner-paper-right {
			width: clamp(90px, 13.5vw, 155px);
			transform: translateX(18%);
		}
	}

	@media (max-width: 780px) {
		.page-rails {
			display: none;
		}

		.corner-paper-left {
			width: 110px;
			transform: translateX(-30%);
		}

		.corner-paper-right {
			width: 100px;
			transform: translateX(30%);
		}
	}
</style>
