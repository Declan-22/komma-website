<script lang="ts">
	import kommaWordmark from '#lib/assets/komma-wordmark.png';
	import Tooltip from '#lib/components/Tooltip.svelte';

	let os = $state<'windows' | 'macos'>('windows');
	let theme = $state<'light' | 'dark'>('light');
	let menuOpen = $state(false);

	const year = new Date().getFullYear();

	$effect(() => {
		const nav = navigator as Navigator & {
			userAgentData?: { platform?: string };
		};
		const platform = nav.userAgentData?.platform ?? navigator.platform ?? navigator.userAgent;

		os = /mac/i.test(platform) ? 'macos' : 'windows';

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

			<a href="#features" class="nav-link">Features</a>
			<a href="#blog" class="nav-link">Blog</a>
			<a href="#support" class="nav-link">Support</a>
			<a href="#pricing" class="nav-link">Pricing</a>
			<a href="#download" class="download-btn">
				<span class="os-icon" aria-hidden="true">
					{#if os === 'macos'}
						<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 1024 1024">
							<path d="M0 0h1024v1024H0z" fill="none" />
							<path
								fill="currentColor"
								d="M747.4 535.7c-.4-68.2 30.5-119.6 92.9-157.5c-34.9-50-87.7-77.5-157.3-82.8c-65.9-5.2-138 38.4-164.4 38.4c-27.9 0-91.7-36.6-141.9-36.6C273.1 298.8 163 379.8 163 544.6c0 48.7 8.9 99 26.7 150.8c23.8 68.2 109.6 235.3 199.1 232.6c46.8-1.1 79.9-33.2 140.8-33.2c59.1 0 89.7 33.2 141.9 33.2c90.3-1.3 167.9-153.2 190.5-221.6c-121.1-57.1-114.6-167.2-114.6-170.7m-105.1-305c50.7-60.2 46.1-115 44.6-134.7c-44.8 2.6-96.6 30.5-126.1 64.8c-32.5 36.8-51.6 82.3-47.5 133.6c48.4 3.7 92.6-21.2 129-63.7"
							/>
						</svg>
					{:else}
						<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 1024 1024">
							<path d="M0 0h1024v1024H0z" fill="none" />
							<path
								fill="currentColor"
								d="M523.8 191.4v288.9h382V128.1zm0 642.2l382 62.2v-352h-382zM120.1 480.2H443V201.9l-322.9 53.5zm0 290.4L443 823.2V543.8H120.1z"
							/>
						</svg>
					{/if}
				</span>
				<span>Download</span>
			</a>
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
			<a href="#features" class="mobile-nav-item" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
				Features
			</a>
			<a href="#blog" class="mobile-nav-item" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
				Blog
			</a>
			<a href="#support" class="mobile-nav-item" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
				Support
			</a>
			<a href="#pricing" class="mobile-nav-item" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
				Pricing
			</a>
			<a href="#download" class="mobile-nav-item" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
				Download
			</a>
		</nav>

		<div class="mobile-divider" role="separator"></div>

		<div class="mobile-footer-cols">
			<div class="mobile-footer-col">
				<h2 class="mobile-col-title">Resources</h2>
				<ul class="mobile-col-list">
					<li>
						<a href="#blog" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Blog
						</a>
					</li>
					<li>
						<a href="#changelog" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Changelog
						</a>
					</li>
					<li>
						<a href="#support" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Support
						</a>
					</li>
				</ul>
			</div>

			<div class="mobile-footer-col">
				<h2 class="mobile-col-title">Terms &amp; Privacy</h2>
				<ul class="mobile-col-list">
					<li>
						<a href="#privacy" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Privacy Policy
						</a>
					</li>
					<li>
						<a href="#terms" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
							Terms of Service
						</a>
					</li>
					<li>
						<a href="#security" class="mobile-col-link" onclick={closeMenu} tabindex={menuOpen ? 0 : -1}>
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
		background-color: var(--bg-primary);
		transition: background-color 200ms ease;
	}

	.topbar.menu-open {
		background-color: color-mix(in srgb, var(--bg-primary) 82%, transparent);
		backdrop-filter: blur(24px) saturate(140%);
		-webkit-backdrop-filter: blur(24px) saturate(140%);
	}

	.topbar-inner {
		max-width: 1200px;
		height: 68px;
		margin: 0 auto;
		padding: 0 24px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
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
		padding: 0 14px;
		border-radius: 12px;
		font-size: 0.9375rem;
		font-weight: 500;
		color: var(--text-muted);
		background-color: transparent;
		transition:
			background-color 140ms ease,
			color 140ms ease;
	}

	.nav-link:hover {
		color: var(--text-primary);
		background-color: var(--bg-hover);
	}

	.nav-link:active {
		background-color: var(--bg-active);
	}

	.download-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		height: 36px;
		margin-left: 6px;
		padding: 0 15px;
		border-radius: 12px;
		font-size: 0.9375rem;
		font-weight: 500;
		background-color: var(--text-primary);
		color: var(--bg-primary);
		transition: opacity 140ms ease;
	}

	.download-btn:hover {
		opacity: 0.88;
	}

	.download-btn:active {
		opacity: 0.8;
	}

	.os-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 1rem;
		line-height: 1;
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

	@media (max-width: 768px) {
		.topbar-inner {
			padding: 0 20px;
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
