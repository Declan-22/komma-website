<script lang="ts">
	import { page } from '$app/state';
	import kommaWordmark from '#lib/assets/komma-wordmark.png';
	import DownloadButton from '#lib/components/DownloadButton.svelte';
	import Tooltip from '#lib/components/Tooltip.svelte';

	let theme = $state<'light' | 'dark'>('light');
	let menuOpen = $state(false);

	const year = new Date().getFullYear();

	$effect(() => {
		const attr = document.documentElement.dataset.theme;
		if (attr === 'light' || attr === 'dark') {
			theme = attr;
		} else {
			theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
		}

		const mq = window.matchMedia('(min-width: 769px)');
		const handleViewportChange = (event: MediaQueryListEvent) => {
			if (event.matches) menuOpen = false;
		};
		mq.addEventListener('change', handleViewportChange);

		return () => {
			mq.removeEventListener('change', handleViewportChange);
		};
	});

	$effect(() => {
		if (!menuOpen) return;

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const handleKeydown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				menuOpen = false;
			}
		};
		window.addEventListener('keydown', handleKeydown);

		return () => {
			document.body.style.overflow = previousOverflow;
			window.removeEventListener('keydown', handleKeydown);
		};
	});

	function toggleTheme() {
		const next = theme === 'dark' ? 'light' : 'dark';
		theme = next;
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem('theme', next);
		} catch {
			// Ignore storage errors (e.g. private browsing restrictions)
		}
	}

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	function closeMenu() {
		menuOpen = false;
	}

	function handleSectionClick(event: MouseEvent, id: string) {
		menuOpen = false;
		if (page.url.pathname === '/') {
			const target = document.getElementById(id);
			if (target) {
				event.preventDefault();
				target.scrollIntoView({ behavior: 'smooth', block: 'start' });
				history.replaceState(null, '', `/#${id}`);
			}
		}
	}
</script>

<header class={['topbar', { 'menu-open': menuOpen }]}>
	<div class="topbar-inner">
		<a href="/" class="brand" aria-label="Komma home" onclick={closeMenu}>
			<img src={kommaWordmark} alt="Komma" class="brand-logo" />
		</a>

		<nav class="nav" aria-label="Primary navigation">
			<Tooltip text={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
				<button
					type="button"
					class="theme-btn"
					onclick={toggleTheme}
					aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
				>
					<span class="theme-icon" aria-hidden="true">
						{#if theme === 'dark'}
							<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 20 20">
								<path d="M0 0h20v20H0z" fill="none" />
								<path
									fill="currentColor"
									d="M10 2a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 2m0 13a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 15m0-8a3 3 0 1 0 0 6a3 3 0 0 0 0-6m5.657-1.596a.75.75 0 1 0-1.06-1.06l-1.061 1.06a.75.75 0 0 0 1.06 1.06zm-9.193 9.192a.75.75 0 1 0-1.06-1.06l-1.06 1.06a.75.75 0 0 0 1.06 1.06zM18 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 18 10M5 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 5 10m9.596 5.657a.75.75 0 0 0 1.06-1.06l-1.06-1.061a.75.75 0 1 0-1.06 1.06zM5.404 6.464a.75.75 0 0 0 1.06-1.06l-1.06-1.06a.75.75 0 1 0-1.061 1.06z"
								/>
							</svg>
						{:else}
							<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 20 20">
								<path d="M0 0h20v20H0z" fill="none" />
								<path
									fill="currentColor"
									fill-rule="evenodd"
									d="M7.455 2.004a.75.75 0 0 1 .26.77a7 7 0 0 0 9.958 7.967a.75.75 0 0 1 1.067.853A8.5 8.5 0 1 1 6.647 1.921a.75.75 0 0 1 .808.083"
									clip-rule="evenodd"
								/>
							</svg>
						{/if}
					</span>
				</button>
			</Tooltip>

			<a href="/#features" class="nav-link" onclick={(e) => handleSectionClick(e, 'features')}>
				Features
			</a>
			<a
				href="/blog"
				class={[
					'nav-link',
					{ active: page.url.pathname === '/blog' || page.url.pathname.startsWith('/blog/') }
				]}
				aria-current={page.url.pathname === '/blog' ? 'page' : undefined}
			>
				Blog
			</a>
			<a
				href="/support"
				class={['nav-link', { active: page.url.pathname === '/support' }]}
				aria-current={page.url.pathname === '/support' ? 'page' : undefined}
			>
				Support
			</a>
			<a
				href="/pricing"
				class={['nav-link', { active: page.url.pathname === '/pricing' }]}
				aria-current={page.url.pathname === '/pricing' ? 'page' : undefined}
			>
				Pricing
			</a>
			<span class="nav-download">
				<DownloadButton />
			</span>
		</nav>

		<button
			type="button"
			class="menu-btn"
			onclick={toggleMenu}
			aria-label={menuOpen ? 'Close menu' : 'Open menu'}
			aria-expanded={menuOpen}
			aria-controls="mobile-menu"
		>
			<span class="menu-icon-stack" aria-hidden="true">
				<span class={['menu-icon-layer', 'hamburger', { hidden: menuOpen }]}>
					<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 20 20">
						<path d="M0 0h20v20H0z" fill="none" />
						<path
							fill="currentColor"
							fill-rule="evenodd"
							d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75M2 10a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10m0 5.25a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75"
							clip-rule="evenodd"
						/>
					</svg>
				</span>
				<span class={['menu-icon-layer', 'close', { visible: menuOpen }]}>
					<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
						<path d="M0 0h24v24H0z" fill="none" />
						<path
							fill="none"
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="1.5"
							d="M6 18L18 6M6 6l12 12"
						/>
					</svg>
				</span>
			</span>
		</button>
	</div>
</header>

<div
	id="mobile-menu"
	class={['mobile-menu', { open: menuOpen }]}
	aria-hidden={!menuOpen}
>
	<div class="mobile-menu-inner">
		<nav class="mobile-nav" aria-label="Mobile navigation">
			<button type="button" class="mobile-nav-item" onclick={toggleTheme} tabindex={menuOpen ? 0 : -1}>
				Toggle Theme
			</button>
			<a
				href="/#features"
				class="mobile-nav-item"
				onclick={(e) => handleSectionClick(e, 'features')}
				tabindex={menuOpen ? 0 : -1}
			>
				Features
			</a>
			<a href="/blog" class="mobile-nav-item" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
				Blog
			</a>
			<a href="/support" class="mobile-nav-item" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
				Support
			</a>
			<a
				href="/pricing"
				class="mobile-nav-item"
				onclick={closeMenu}
				tabindex={menuOpen ? 0 : -1}
			>
				Pricing
			</a>
			<Tooltip text="Komma is almost ready for download" delay={80}>
				<button
					type="button"
					class="mobile-nav-item"
					aria-disabled="true"
					style="opacity: 0.55; cursor: not-allowed;"
					tabindex={menuOpen ? 0 : -1}
				>
					Download
				</button>
			</Tooltip>
		</nav>

		<div class="mobile-divider" role="separator"></div>

		<div class="mobile-footer-cols">
			<div class="mobile-footer-col">
				<h2 class="mobile-col-title">Resources</h2>
				<ul class="mobile-col-list">
					<li>
						<a href="/models" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Models
						</a>
					</li>
					<li>
						<a href="/vs" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Comparisons
						</a>
					</li>
					<li>
						<a href="/use-cases" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Use Cases
						</a>
					</li>
					<li>
						<a href="/blog" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Blog
						</a>
					</li>
					<li>
						<a href="/support" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Support
						</a>
					</li>
				</ul>
			</div>

			<div class="mobile-footer-col">
				<h2 class="mobile-col-title">Terms &amp; Privacy</h2>
				<ul class="mobile-col-list">
					<li>
						<a href="/privacy" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Privacy Policy
						</a>
					</li>
					<li>
						<a href="/terms" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Terms of Service
						</a>
					</li>
					<li>
						<a href="/security" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Security
						</a>
					</li>
				</ul>
			</div>
		</div>

		<div class="mobile-meta">
			<p class="mobile-copyright">© {year} Komma. All rights reserved.</p>
			<div class="mobile-links">
				<a
					href="https://x.com/komma_so"
					target="_blank"
					rel="noopener noreferrer"
					class="mobile-social-link"
					aria-label="X"
					tabindex={menuOpen ? 0 : -1}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="16"
						height="16"
						viewBox="0 0 24 24"
						fill="currentColor"
						aria-hidden="true"
					>
						<path
							d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
						/>
					</svg>
				</a>
				<a
					href="https://discord.gg/4KpVJ7TFXc"
					target="_blank"
					rel="noopener noreferrer"
					class="mobile-social-link"
					aria-label="Discord"
					tabindex={menuOpen ? 0 : -1}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="17"
						height="17"
						viewBox="0 0 24 24"
						fill="currentColor"
						aria-hidden="true"
					>
						<path
							d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
						/>
					</svg>
				</a>
			</div>
		</div>
	</div>
</div>

<style>
	.topbar {
		position: sticky;
		top: 0;
		z-index: 60;
		width: 100%;
		background-color: color-mix(in srgb, var(--bg-primary) 86%, transparent);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		border-bottom: 1px solid var(--border-subtle);
		transition: background-color 200ms ease;
	}

	.topbar::before {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 0;
		opacity: var(--grain-opacity);
		mix-blend-mode: var(--grain-blend);
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");
		background-repeat: repeat;
		background-size: 170px 170px;
	}

	.topbar.menu-open {
		background-color: color-mix(in srgb, var(--bg-primary) 82%, transparent);
		backdrop-filter: blur(24px) saturate(140%);
		-webkit-backdrop-filter: blur(24px) saturate(140%);
	}

	.topbar-inner {
		position: relative;
		z-index: 1;
		max-width: min(980px, var(--rail-width));
		height: 68px;
		margin: 0 auto;
		padding: 0 24px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		flex-shrink: 0;
	}

	.brand-logo {
		height: 26px;
		width: auto;
		display: block;
		filter: var(--logo-filter);
	}

	.nav {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.theme-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 12px;
		color: var(--text-muted);
		background-color: transparent;
		transition:
			background-color 140ms ease,
			color 140ms ease;
	}

	.theme-btn:hover {
		color: var(--text-primary);
		background-color: var(--bg-hover);
	}

	.theme-btn:active {
		background-color: var(--bg-active);
	}

	.theme-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 1.0625rem;
		line-height: 1;
	}

	.nav-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 36px;
		padding: 0 12px;
		border-radius: 12px;
		font-size: 0.9375rem;
		font-weight: 500;
		white-space: nowrap;
		color: var(--text-muted);
		background-color: transparent;
		transition:
			background-color 140ms ease,
			color 140ms ease;
	}

	.nav-link:hover,
	.nav-link.active {
		color: var(--text-primary);
		background-color: var(--bg-hover);
	}

	.nav-link:active {
		background-color: var(--bg-active);
	}

	.nav-download {
		display: inline-flex;
		margin-left: 6px;
	}

	/* Mobile menu button */
	.menu-btn {
		display: none;
		align-items: center;
		justify-content: center;
		width: 38px;
		height: 38px;
		border-radius: 12px;
		color: var(--text-primary);
		background-color: transparent;
		transition: background-color 140ms ease;
	}

	.menu-btn:hover {
		background-color: var(--bg-hover);
	}

	.menu-btn:active {
		background-color: var(--bg-active);
	}

	.menu-icon-stack {
		position: relative;
		width: 22px;
		height: 22px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	.menu-icon-layer {
		position: absolute;
		inset: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition:
			opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
			transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.menu-icon-layer.hamburger {
		font-size: 1.2rem;
		opacity: 1;
		transform: rotate(0deg) scale(1);
	}

	.menu-icon-layer.hamburger.hidden {
		opacity: 0;
		transform: rotate(90deg) scale(0.6);
	}

	.menu-icon-layer.close {
		font-size: 1.375rem;
		opacity: 0;
		transform: rotate(-90deg) scale(0.6);
	}

	.menu-icon-layer.close.visible {
		opacity: 1;
		transform: rotate(0deg) scale(1);
	}

	/* Full-screen mobile menu overlay */
	.mobile-menu {
		display: none;
		position: fixed;
		inset: 0;
		top: 68px;
		z-index: 55;
		background-color: color-mix(in srgb, var(--bg-primary) 82%, transparent);
		backdrop-filter: blur(24px) saturate(140%);
		-webkit-backdrop-filter: blur(24px) saturate(140%);
		overflow-y: auto;
		opacity: 0;
		pointer-events: none;
		transform: translateY(-6px);
		transition:
			opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
			transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.mobile-menu.open {
		opacity: 1;
		pointer-events: auto;
		transform: translateY(0);
	}

	.mobile-menu-inner {
		min-height: 100%;
		padding: 16px 24px max(36px, env(safe-area-inset-bottom));
		display: flex;
		flex-direction: column;
	}

	.mobile-nav {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2px;
	}

	.mobile-nav-item {
		width: 100%;
		padding: 10px 0;
		text-align: left;
		font-size: 0.9375rem;
		font-weight: 450;
		line-height: 1.4;
		color: var(--text-primary);
		transition: opacity 140ms ease;
	}

	.mobile-nav-item:active {
		opacity: 0.65;
	}

	.mobile-divider {
		width: 100%;
		height: 1px;
		margin: 20px 0 24px;
		background-color: var(--border-subtle);
	}

	.mobile-footer-cols {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 32px;
	}

	.mobile-footer-col {
		display: flex;
		flex-direction: column;
	}

	.mobile-col-title {
		margin: 0 0 14px;
		font-size: 0.875rem;
		font-weight: 400;
		color: var(--text-primary);
	}

	.mobile-col-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.mobile-col-link {
		font-size: 0.875rem;
		color: var(--text-muted);
		transition: color 140ms ease;
	}

	.mobile-col-link:hover {
		color: var(--text-primary);
	}

	.mobile-meta {
		margin-top: 32px;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 14px;
	}

	.mobile-copyright {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.mobile-links {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.mobile-social-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--text-muted);
		transition: color 140ms ease;
	}

	.mobile-social-link:hover {
		color: var(--text-primary);
	}

	@media (max-width: 960px) {
		.nav {
			gap: 2px;
		}

		.nav-link {
			padding: 0 9px;
			font-size: 0.875rem;
		}
	}

	@media (max-width: 768px) {
		.topbar-inner {
			padding: 0 16px;
		}

		.nav {
			display: none;
		}

		.menu-btn {
			display: inline-flex;
		}

		.mobile-menu {
			display: block;
		}
	}
</style>
