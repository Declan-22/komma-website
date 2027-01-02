<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { getCorePageOgCard } from '#lib/data/ogPages.js';
	import {
		buildBreadcrumbList,
		buildOgImageObject,
		buildWebPage,
		normalizeSiteUrl,
		serializeJsonLd
	} from '#lib/seo/structuredData.js';

	interface Props {
		title: string;
		intro: string;
		metaTitle?: string;
		metaDescription?: string;
		children: Snippet;
	}

	let { title, intro, metaTitle, metaDescription, children }: Props = $props();

	let resolvedTitle = $derived(metaTitle ?? `${title} | Komma`);
	let resolvedDescription = $derived(metaDescription ?? intro);

	let jsonLd = $derived.by(() => {
		const pathname = page.url.pathname;
		const url = normalizeSiteUrl(pathname);
		const coreOgCard = getCorePageOgCard(pathname);
		return serializeJsonLd({
			'@context': 'https://schema.org',
			'@graph': [
				buildWebPage({
					name: resolvedTitle,
					description: resolvedDescription,
					pathname,
					breadcrumb: { '@id': `${url}#breadcrumb` },
					...(coreOgCard
						? { primaryImageOfPage: buildOgImageObject(coreOgCard.imageUrl) }
						: {})
				}),
				buildBreadcrumbList(
					[
						{ name: 'Home', href: '/' },
						{ name: title, href: pathname }
					],
					pathname
				)
			]
		});
	});
</script>

<svelte:head>
	<title>{resolvedTitle}</title>
	<meta name="description" content={resolvedDescription} />
	<meta property="og:title" content={resolvedTitle} />
	<meta property="og:description" content={resolvedDescription} />
	<meta name="twitter:title" content={resolvedTitle} />
	<meta name="twitter:description" content={resolvedDescription} />
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="legal-wrap">
	<article class="legal-card">
		<div class="legal-content">
			<h1 class="legal-title">{title}</h1>
			<p class="legal-intro">{intro}</p>

			<div class="legal-body">
				{@render children()}
			</div>
		</div>
	</article>
</div>

<style>
	.legal-wrap {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(24px, 3.5vw, 40px) clamp(16px, 3vw, 32px) clamp(12px, 2vw, 24px);
	}

	.legal-card {
		background-color: var(--bg-secondary);
		border-radius: 20px;
		padding: clamp(32px, 5vw, 56px) clamp(24px, 5vw, 56px) clamp(44px, 6vw, 72px);
	}

	.legal-content {
		max-width: 660px;
	}

	.legal-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2.125rem, 4.4vw, 3rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.legal-intro {
		margin: 14px 0 0;
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
	}

	.legal-body {
		margin-top: 36px;
		display: flex;
		flex-direction: column;
		gap: 34px;
	}

	.legal-body :global(section) {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.legal-body :global(.subsection) {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.legal-body :global(h2) {
		margin: 0;
		font-family: var(--font-sans);
		font-size: clamp(1.375rem, 2.4vw, 1.625rem);
		font-weight: 700;
		letter-spacing: -0.025em;
		line-height: 1.25;
		color: var(--text-primary);
	}

	.legal-body :global(h3) {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 1.03125rem;
		font-weight: 600;
		letter-spacing: -0.015em;
		line-height: 1.35;
		color: var(--text-primary);
	}

	.legal-body :global(p) {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.62;
		color: var(--text-secondary);
	}

	.legal-body :global(ul) {
		margin: 0;
		padding-left: 18px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.legal-body :global(li) {
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
	}

	.legal-body :global(li::marker) {
		color: var(--text-secondary);
	}

	.legal-body :global(strong) {
		font-weight: 650;
		color: var(--text-secondary);
	}

	.legal-body :global(a) {
		color: var(--text-secondary);
		text-decoration: underline;
		text-decoration-color: var(--border-default);
		text-underline-offset: 3px;
		transition: text-decoration-color 140ms ease;
	}

	.legal-body :global(a:hover) {
		text-decoration-color: var(--text-secondary);
	}

	@media (max-width: 768px) {
		.legal-wrap {
			padding: 16px 12px 8px;
		}

		.legal-card {
			border-radius: 16px;
			padding: 28px 20px 40px;
		}
	}
</style>
