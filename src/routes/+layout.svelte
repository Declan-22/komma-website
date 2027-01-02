<script module lang="ts">
	import { GTM_SRC, shouldLoadGtm } from '#lib/analytics/gtm.ts';

	const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'scroll'] as const;

	let gtmLoaded = false;
</script>

<script lang="ts">
	import '@fontsource/libre-baskerville/latin-400.css';
	import '@fontsource/libre-baskerville/latin-400-italic.css';
	import '../app.css';

	import { beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import kommaLogo from '#lib/assets/komma-logo.png';
	import paperTopLeft from '#lib/assets/paper-top-left.png?w=480;240&enhanced';
	import paperTopRight from '#lib/assets/paper-top-right.png?w=480;240&enhanced';
	import Topbar from '#lib/components/Topbar.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { getPageMarkdownAlternateUrl } from '#lib/data/markdownDiscovery.ts';
	import { getCorePageOgCard } from '#lib/data/ogPages.js';
	import {
		buildSiteGraph,
		normalizeSiteUrl,
		serializeJsonLd,
		shouldEmitIndexableHeadMetadata
	} from '#lib/seo/structuredData.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let allowGtm = $derived(shouldLoadGtm(page.url.pathname, page.route.id));

	beforeNavigate((navigation) => {
		const target = navigation.to;
		if (!target || shouldLoadGtm(target.url.pathname, target.route.id)) {
			return;
		}
		const hasLoadedGtm =
			gtmLoaded ||
			Boolean(document.querySelector(`script[src="${GTM_SRC}"]`)) ||
			'google_tag_manager' in window;
		if (hasLoadedGtm) {
			navigation.cancel();
			window.location.assign(target.url.href);
		}
	});

	$effect(() => {
		if (!allowGtm) {
			return;
		}
		if (gtmLoaded || document.querySelector(`script[src="${GTM_SRC}"]`)) {
			gtmLoaded = true;
			return;
		}

		let idleId: number | undefined;
		let timeoutId: number | undefined;

		const cleanup = () => {
			window.removeEventListener('load', scheduleIdleLoad);
			for (const eventName of INTERACTION_EVENTS) {
				window.removeEventListener(eventName, loadGtm);
			}
			if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
				window.cancelIdleCallback(idleId);
				idleId = undefined;
			}
			if (timeoutId !== undefined) {
				window.clearTimeout(timeoutId);
				timeoutId = undefined;
			}
		};

		const loadGtm = () => {
			if (gtmLoaded || !shouldLoadGtm(window.location.pathname, page.route.id)) return;
			gtmLoaded = true;
			cleanup();

			if (document.querySelector(`script[src="${GTM_SRC}"]`)) return;

			window.dataLayer = window.dataLayer || [];
			window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

			const script = document.createElement('script');
			script.async = true;
			script.src = GTM_SRC;
			document.head.appendChild(script);
		};

		const scheduleIdleLoad = () => {
			if (gtmLoaded || !shouldLoadGtm(window.location.pathname, page.route.id)) return;
			if (typeof window.requestIdleCallback === 'function') {
				idleId = window.requestIdleCallback(loadGtm, { timeout: 2000 });
			} else {
				timeoutId = window.setTimeout(loadGtm, 500);
			}
		};

		for (const eventName of INTERACTION_EVENTS) {
			window.addEventListener(eventName, loadGtm, { once: true, passive: true });
		}

		if (document.readyState === 'complete') {
			scheduleIdleLoad();
		} else {
			window.addEventListener('load', scheduleIdleLoad, { once: true });
		}

		return cleanup;
	});

	let canonicalUrl = $derived(normalizeSiteUrl(page.url.pathname));

	let emitIndexableHeadMetadata = $derived(
		shouldEmitIndexableHeadMetadata({
			pathname: page.url.pathname,
			routeId: page.route.id,
			error: page.error
		})
	);

	const ROUTES_WITH_CUSTOM_OG_IMAGE = new Set([
		'/blog/[slug]',
		'/vs/[slug]',
		'/use-cases/[slug]'
	]);

	let isBlogArticle = $derived(page.route.id === '/blog/[slug]' && !page.error);
	let hasCustomOgImage = $derived(
		Boolean(page.route.id && ROUTES_WITH_CUSTOM_OG_IMAGE.has(page.route.id)) && !page.error
	);
	let corePageOgCard = $derived(getCorePageOgCard(page.url.pathname));
	let defaultOgImage = $derived(corePageOgCard?.imageUrl ?? 'https://komma.so/og-banner.png');
	let defaultOgImageWidth = $derived(corePageOgCard ? '1200' : '1600');
	let defaultOgImageHeight = $derived(corePageOgCard ? '630' : '840');
	let defaultOgImageAlt = $derived(
		corePageOgCard?.alt ?? 'Komma: Offline voice typing and local AI meeting notes'
	);
	let pageMarkdownUrl = $derived(
		emitIndexableHeadMetadata
			? getPageMarkdownAlternateUrl(page.url.pathname, page.route.id)
			: null
	);

	const siteStructuredData = serializeJsonLd(buildSiteGraph());
</script>

<svelte:head>
	<title>Komma | Offline Voice Typing &amp; Local AI Meeting Notes</title>
	<link rel="icon" href={kommaLogo} />
	{#if emitIndexableHeadMetadata}
		<link rel="canonical" href={canonicalUrl} />
		<link
			rel="alternate"
			type="text/markdown"
			title="Komma LLMs Summary"
			href="https://komma.so/llms.txt"
		/>
		<link
			rel="alternate"
			type="text/markdown"
			title="Komma Full Technical Reference"
			href="https://komma.so/llms-full.txt"
		/>
		{#if pageMarkdownUrl}
			<link
				rel="alternate"
				type="text/markdown"
				title="Markdown Version"
				href={pageMarkdownUrl}
			/>
		{/if}
	{/if}
	<link
		rel="alternate"
		type="application/rss+xml"
		title="Komma Blog"
		href="https://komma.so/rss.xml"
	/>
	{#if emitIndexableHeadMetadata}
		<meta property="og:site_name" content="Komma" />
		<meta property="og:url" content={canonicalUrl} />
		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:site" content="@komma_so" />
		{#if !isBlogArticle}
			<meta property="og:type" content="website" />
		{/if}
		{#if !hasCustomOgImage}
			<meta property="og:image" content={defaultOgImage} />
			<meta property="og:image:secure_url" content={defaultOgImage} />
			<meta property="og:image:type" content="image/png" />
			<meta property="og:image:width" content={defaultOgImageWidth} />
			<meta property="og:image:height" content={defaultOgImageHeight} />
			<meta property="og:image:alt" content={defaultOgImageAlt} />
			<meta name="twitter:image" content={defaultOgImage} />
			<meta name="twitter:image:alt" content={defaultOgImageAlt} />
		{/if}
		<svelte:element this={'script'} type="application/ld+json">{siteStructuredData}</svelte:element>
	{/if}
</svelte:head>

<div class="site-shell">
	{#if page.url.pathname === '/'}
		<enhanced:img
			src={paperTopLeft}
			alt=""
			aria-hidden="true"
			sizes="(max-width: 780px) 110px, (max-width: 1024px) 170px, 240px"
			class="corner-paper corner-paper-left"
		/>
		<enhanced:img
			src={paperTopRight}
			alt=""
			aria-hidden="true"
			sizes="(max-width: 780px) 100px, (max-width: 1024px) 155px, 220px"
			class="corner-paper corner-paper-right"
		/>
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
