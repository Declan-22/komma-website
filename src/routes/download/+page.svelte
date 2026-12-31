<script lang="ts">
	import Tooltip from '#lib/components/Tooltip.svelte';
	import {
		DOWNLOADS_LIVE,
		DOWNLOAD_URLS,
		LINUX_INSTALL_CMD,
		detectDesktopOs,
		type DesktopOs
	} from '#lib/data/downloads.ts';

	type OsTab = DesktopOs;

	const VERSION = '0.1.0';

	const SYSTEM_REQUIREMENTS = [
		{
			label: 'Operating System',
			windows: 'Windows 10 or 11',
			macos: 'macOS 13 or later',
			linux: 'Ubuntu 22.04+, Fedora, Arch'
		},
		{
			label: 'Memory',
			windows: '4 GB RAM',
			macos: '4 GB unified memory',
			linux: '4 GB RAM'
		},
		{
			label: 'GPU',
			windows: 'Optional · Vulkan 1.2+',
			macos: 'Optional · Apple Metal',
			linux: 'Vulkan (UI) · CPU inference'
		},
		{
			label: 'Storage',
			windows: '2 GB free',
			macos: '2 GB free',
			linux: '2 GB free'
		},
		{
			label: 'Audio Capture',
			windows: 'WASAPI loopback & mic',
			macos: 'Core Audio & mic',
			linux: 'ALSA / PipeWire & mic'
		},
		{
			label: 'Network',
			windows: 'Offline after setup',
			macos: 'Offline after setup',
			linux: 'Offline after setup'
		}
	];

	let activeOs = $state<OsTab>('windows');
	let macTabEl = $state<HTMLButtonElement | null>(null);
	let winTabEl = $state<HTMLButtonElement | null>(null);
	let linuxTabEl = $state<HTMLButtonElement | null>(null);
	let macLabelEl = $state<HTMLSpanElement | null>(null);
	let winLabelEl = $state<HTMLSpanElement | null>(null);
	let linuxLabelEl = $state<HTMLSpanElement | null>(null);

	let indicatorLeft = $state(0);
	let indicatorWidth = $state(0);
	let indicatorReady = $state(false);
	let labelWidth = $state<number | null>(null);

	let primaryDownloadUrl = $derived(
		activeOs === 'macos'
			? DOWNLOAD_URLS.macosArm64
			: activeOs === 'linux'
				? DOWNLOAD_URLS.linuxX64
				: DOWNLOAD_URLS.windowsX64
	);

	function syncMeasurements(os: OsTab) {
		const tabEl = os === 'macos' ? macTabEl : os === 'linux' ? linuxTabEl : winTabEl;
		if (tabEl) {
			indicatorLeft = tabEl.offsetLeft + 8;
			indicatorWidth = Math.max(0, tabEl.offsetWidth - 16);
			indicatorReady = true;
		}
		const lblEl = os === 'macos' ? macLabelEl : os === 'linux' ? linuxLabelEl : winLabelEl;
		if (lblEl) {
			labelWidth = Math.ceil(lblEl.getBoundingClientRect().width);
		}
	}

	$effect(() => {
		activeOs = detectDesktopOs();
	});

	$effect(() => {
		const os = activeOs;
		syncMeasurements(os);

		const onResize = () => syncMeasurements(activeOs);
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	});

	const structuredData = {
		'@context': 'https://schema.org',
		'@type': 'SoftwareApplication',
		name: 'Komma',
		softwareVersion: VERSION,
		applicationCategory: 'ProductivityApplication',
		operatingSystem: 'Windows 10, Windows 11, macOS 13+, Linux',
		description:
			'Download Komma for Windows, macOS, and Linux. Offline voice typing, local meeting notes, live speaker diarization, and calendar sync with a 7-day free trial.',
		offers: {
			'@type': 'Offer',
			price: '39',
			priceCurrency: 'USD',
			availability: 'https://schema.org/InStock'
		}
	};

	const jsonLd = JSON.stringify(structuredData);
</script>

<svelte:head>
	<title>Download | Komma</title>
	<meta
		name="description"
		content="Download Komma for Windows, macOS, and Linux. Start your 7-day free trial with offline voice typing, local meeting notes, and live speaker diarization."
	/>
	<meta property="og:title" content="Download Komma" />
	<meta
		property="og:description"
		content="Download Komma for Windows, macOS, and Linux. Start your 7-day free trial with offline voice typing, local meeting notes, and live speaker diarization."
	/>
	<meta name="twitter:title" content="Download Komma" />
	<meta
		name="twitter:description"
		content="Download Komma for Windows, macOS, and Linux. Start your 7-day free trial with offline voice typing, local meeting notes, and live speaker diarization."
	/>
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<article class="download-page">
	<section class="download-hero" aria-labelledby="download-heading">
		<div class="hero-ambient" aria-hidden="true"></div>

		<div class="hero-inner">
			<h1 id="download-heading" class="download-title">Download Komma</h1>

			<div class="os-tabs" role="tablist" aria-label="Select operating system">
				<button
					bind:this={macTabEl}
					type="button"
					role="tab"
					class={['os-tab', { active: activeOs === 'macos' }]}
					aria-selected={activeOs === 'macos'}
					onclick={() => (activeOs = 'macos')}
				>
					<span class="tab-icon" aria-hidden="true">
						<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 1024 1024">
							<path d="M0 0h1024v1024H0z" fill="none" />
							<path
								fill="currentColor"
								d="M747.4 535.7c-.4-68.2 30.5-119.6 92.9-157.5c-34.9-50-87.7-77.5-157.3-82.8c-65.9-5.2-138 38.4-164.4 38.4c-27.9 0-91.7-36.6-141.9-36.6C273.1 298.8 163 379.8 163 544.6c0 48.7 8.9 99 26.7 150.8c23.8 68.2 109.6 235.3 199.1 232.6c46.8-1.1 79.9-33.2 140.8-33.2c59.1 0 89.7 33.2 141.9 33.2c90.3-1.3 167.9-153.2 190.5-221.6c-121.1-57.1-114.6-167.2-114.6-170.7m-105.1-305c50.7-60.2 46.1-115 44.6-134.7c-44.8 2.6-96.6 30.5-126.1 64.8c-32.5 36.8-51.6 82.3-47.5 133.6c48.4 3.7 92.6-21.2 129-63.7"
							/>
						</svg>
					</span>
					<span>macOS</span>
				</button>

				<button
					bind:this={winTabEl}
					type="button"
					role="tab"
					class={['os-tab', { active: activeOs === 'windows' }]}
					aria-selected={activeOs === 'windows'}
					onclick={() => (activeOs = 'windows')}
				>
					<span class="tab-icon" aria-hidden="true">
						<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 1024 1024">
							<path d="M0 0h1024v1024H0z" fill="none" />
							<path
								fill="currentColor"
								d="M523.8 191.4v288.9h382V128.1zm0 642.2l382 62.2v-352h-382zM120.1 480.2H443V201.9l-322.9 53.5zm0 290.4L443 823.2V543.8H120.1z"
							/>
						</svg>
					</span>
					<span>Windows</span>
				</button>

				<button
					bind:this={linuxTabEl}
					type="button"
					role="tab"
					class={['os-tab', { active: activeOs === 'linux' }]}
					aria-selected={activeOs === 'linux'}
					onclick={() => (activeOs = 'linux')}
				>
					<span class="tab-icon" aria-hidden="true">
						<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
							<path d="M0 0h24v24H0z" fill="none" />
							<path
								fill="none"
								stroke="currentColor"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="1.8"
								d="M4 17l6-6l-6-6m8 14h8"
							/>
						</svg>
					</span>
					<span>Linux</span>
				</button>

				<span
					class={['tab-indicator', { ready: indicatorReady }]}
					style="transform: translateX({indicatorLeft}px); width: {indicatorWidth}px;"
					aria-hidden="true"
				></span>
			</div>

			<div class="release-panel" role="tabpanel">
				<div class="app-version-row">
					<span class="app-name">Komma App</span>
					<span class="version-pill">v{VERSION}</span>
				</div>

				<div class="primary-download-wrap">
					{#snippet primaryBtnContent()}
						<span class="btn-icon-stack" aria-hidden="true">
							<span class={['btn-icon-layer', { visible: activeOs === 'macos' }]}>
								<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 1024 1024">
									<path d="M0 0h1024v1024H0z" fill="none" />
									<path
										fill="currentColor"
										d="M747.4 535.7c-.4-68.2 30.5-119.6 92.9-157.5c-34.9-50-87.7-77.5-157.3-82.8c-65.9-5.2-138 38.4-164.4 38.4c-27.9 0-91.7-36.6-141.9-36.6C273.1 298.8 163 379.8 163 544.6c0 48.7 8.9 99 26.7 150.8c23.8 68.2 109.6 235.3 199.1 232.6c46.8-1.1 79.9-33.2 140.8-33.2c59.1 0 89.7 33.2 141.9 33.2c90.3-1.3 167.9-153.2 190.5-221.6c-121.1-57.1-114.6-167.2-114.6-170.7m-105.1-305c50.7-60.2 46.1-115 44.6-134.7c-44.8 2.6-96.6 30.5-126.1 64.8c-32.5 36.8-51.6 82.3-47.5 133.6c48.4 3.7 92.6-21.2 129-63.7"
									/>
								</svg>
							</span>
							<span class={['btn-icon-layer', { visible: activeOs === 'windows' }]}>
								<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 1024 1024">
									<path d="M0 0h1024v1024H0z" fill="none" />
									<path
										fill="currentColor"
										d="M523.8 191.4v288.9h382V128.1zm0 642.2l382 62.2v-352h-382zM120.1 480.2H443V201.9l-322.9 53.5zm0 290.4L443 823.2V543.8H120.1z"
									/>
								</svg>
							</span>
							<span class={['btn-icon-layer', { visible: activeOs === 'linux' }]}>
								<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
									<path d="M0 0h24v24H0z" fill="none" />
									<path
										fill="none"
										stroke="currentColor"
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="1.8"
										d="M4 17l6-6l-6-6m8 14h8"
									/>
								</svg>
							</span>
						</span>

						<span
							class="btn-label-stack"
							style={labelWidth !== null ? `width: ${labelWidth}px;` : undefined}
						>
							<span bind:this={macLabelEl} class={['btn-label-layer', { visible: activeOs === 'macos' }]}>
								Download for Apple Silicon
							</span>
							<span bind:this={winLabelEl} class={['btn-label-layer', { visible: activeOs === 'windows' }]}>
								Download for x64
							</span>
							<span bind:this={linuxLabelEl} class={['btn-label-layer', { visible: activeOs === 'linux' }]}>
								Download for Linux (x64)
							</span>
						</span>
					{/snippet}

					{#if DOWNLOADS_LIVE}
						<a href={primaryDownloadUrl} class="primary-download-btn">
							{@render primaryBtnContent()}
						</a>
					{:else}
						<Tooltip text="Komma is almost ready for download" delay={80}>
							<button type="button" class="primary-download-btn blocked" aria-disabled="true">
								{@render primaryBtnContent()}
							</button>
						</Tooltip>
					{/if}
				</div>

				<div class="release-sub-stack">
					<p class={['release-sub', { visible: activeOs === 'macos' }]} aria-hidden={activeOs !== 'macos'}>
						<span>macOS 13 or later</span>
						<span class="sub-sep" aria-hidden="true">·</span>
						{#if DOWNLOADS_LIVE}
							<a
								href={DOWNLOAD_URLS.macosX64}
								class="alt-link"
								tabindex={activeOs === 'macos' ? 0 : -1}
							>
								Download for Intel
							</a>
						{:else}
							<Tooltip text="Komma is almost ready for download" delay={80}>
								<button
									type="button"
									class="alt-link blocked"
									aria-disabled="true"
									tabindex={activeOs === 'macos' ? 0 : -1}
								>
									Download for Intel
								</button>
							</Tooltip>
						{/if}
					</p>

					<p class={['release-sub', { visible: activeOs === 'windows' }]} aria-hidden={activeOs !== 'windows'}>
						<span>Windows 10 or later</span>
						<span class="sub-sep" aria-hidden="true">·</span>
						{#if DOWNLOADS_LIVE}
							<a
								href={DOWNLOAD_URLS.windowsArm64}
								class="alt-link"
								tabindex={activeOs === 'windows' ? 0 : -1}
							>
								Download for ARM64
							</a>
						{:else}
							<Tooltip text="Komma is almost ready for download" delay={80}>
								<button
									type="button"
									class="alt-link blocked"
									aria-disabled="true"
									tabindex={activeOs === 'windows' ? 0 : -1}
								>
									Download for ARM64
								</button>
							</Tooltip>
						{/if}
					</p>

					<p class={['release-sub', { visible: activeOs === 'linux' }]} aria-hidden={activeOs !== 'linux'}>
						<span>Ubuntu 22.04+, Fedora, Arch</span>
						<span class="sub-sep" aria-hidden="true">·</span>
						{#if DOWNLOADS_LIVE}
							<a
								href={DOWNLOAD_URLS.linuxArm64}
								class="alt-link"
								tabindex={activeOs === 'linux' ? 0 : -1}
							>
								Download for ARM64
							</a>
						{:else}
							<Tooltip text="Komma is almost ready for download" delay={80}>
								<button
									type="button"
									class="alt-link blocked"
									aria-disabled="true"
									tabindex={activeOs === 'linux' ? 0 : -1}
								>
									Download for ARM64
								</button>
							</Tooltip>
						{/if}
					</p>
				</div>

				{#if activeOs === 'linux' && DOWNLOADS_LIVE}
					<code class="linux-cmd">{LINUX_INSTALL_CMD}</code>
				{/if}

				<p class="trial-note">
					Includes a 7-day free trial. No account or credit card required.
				</p>
			</div>
		</div>
	</section>

	<div class="hatch-divider" aria-hidden="true"></div>

	<section class="requirements-section" aria-labelledby="requirements-heading">
		<div class="requirements-inner">
			<h2 id="requirements-heading" class="requirements-title">System requirements</h2>

			<div class="req-table-wrap">
				<table class="req-table">
					<thead>
						<tr>
							<th scope="col">Requirement</th>
							<th scope="col">Windows</th>
							<th scope="col">macOS</th>
							<th scope="col">Linux</th>
						</tr>
					</thead>
					<tbody>
						{#each SYSTEM_REQUIREMENTS as row (row.label)}
							<tr>
								<th scope="row">{row.label}</th>
								<td>{row.windows}</td>
								<td>{row.macos}</td>
								<td>{row.linux}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<p class="req-footnote">
				See exact local model sizes on <a href="/models" class="inline-link">Models</a> or view
				<a href="/pricing" class="inline-link">Pricing</a>.
			</p>
		</div>
	</section>
</article>

<style>
	.download-page {
		width: 100%;
	}

	.download-hero {
		position: relative;
		width: 100%;
		overflow: hidden;
		padding: clamp(64px, 11vh, 116px) clamp(16px, 3vw, 32px) clamp(56px, 9vh, 96px);
	}

	.hero-ambient {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 0;
		background:
			radial-gradient(
				ellipse 82% 88% at 50% 4%,
				color-mix(in srgb, var(--accent) 44%, transparent) 0%,
				color-mix(in srgb, var(--accent) 20%, transparent) 48%,
				transparent 82%
			),
			radial-gradient(
				circle at 84% 22%,
				color-mix(in srgb, var(--accent) 30%, transparent) 0%,
				transparent 56%
			),
			radial-gradient(
				circle at 16% 18%,
				color-mix(in srgb, var(--accent) 22%, transparent) 0%,
				transparent 52%
			);
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .hero-ambient {
			background:
				radial-gradient(
					ellipse 86% 92% at 50% 2%,
					rgba(84, 174, 232, 0.38) 0%,
					rgba(84, 174, 232, 0.18) 46%,
					transparent 82%
				),
				radial-gradient(
					circle at 84% 22%,
					rgba(84, 174, 232, 0.24) 0%,
					transparent 56%
				),
				radial-gradient(
					circle at 16% 18%,
					rgba(84, 174, 232, 0.18) 0%,
					transparent 52%
				);
		}
	}

	:global(:root[data-theme='dark']) .hero-ambient {
		background:
			radial-gradient(
				ellipse 86% 92% at 50% 2%,
				rgba(84, 174, 232, 0.38) 0%,
				rgba(84, 174, 232, 0.18) 46%,
				transparent 82%
			),
			radial-gradient(
				circle at 84% 22%,
				rgba(84, 174, 232, 0.24) 0%,
				transparent 56%
			),
			radial-gradient(
				circle at 16% 18%,
				rgba(84, 174, 232, 0.18) 0%,
				transparent 52%
			);
	}

	.hatch-divider {
		width: 100%;
		height: 18px;
		border-top: 1px solid var(--border-subtle);
		border-bottom: 1px solid var(--border-subtle);
		background-image: repeating-linear-gradient(
			45deg,
			var(--hatch-color) 0 1px,
			transparent 1px 8px
		);
	}

	.hero-inner {
		position: relative;
		z-index: 1;
		max-width: 680px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}

	.download-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2.25rem, 5vw, 3.35rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.os-tabs {
		position: relative;
		margin-top: clamp(24px, 3.8vh, 34px);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		border-bottom: 1px solid var(--border-subtle);
		padding: 0 28px;
	}

	.os-tab {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 10px 16px 12px;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 500;
		color: var(--text-muted);
		cursor: pointer;
		transition: color 180ms ease;
	}

	.os-tab:hover,
	.os-tab.active {
		color: var(--text-primary);
	}

	.tab-indicator {
		position: absolute;
		left: 0;
		bottom: -1px;
		height: 2px;
		border-radius: 2px;
		background-color: var(--text-primary);
		opacity: 0;
		pointer-events: none;
		transition:
			transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
			width 260ms cubic-bezier(0.22, 1, 0.36, 1),
			opacity 160ms ease;
	}

	.tab-indicator.ready {
		opacity: 1;
	}

	.tab-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 0.95rem;
		line-height: 1;
	}

	.release-panel {
		margin-top: clamp(28px, 4.5vh, 40px);
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.app-version-row {
		display: inline-flex;
		align-items: center;
		gap: 10px;
	}

	.app-name {
		font-family: 'Geist Variable', var(--font-sans);
		font-size: 1.25rem;
		font-weight: 500;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.version-pill {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 24px;
		padding: 0 10px;
		border-radius: 999px;
		background-color: var(--bg-elevated);
		border: 1px solid var(--border-default);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.75rem;
		color: var(--text-secondary);
	}

	.primary-download-wrap {
		margin-top: 18px;
	}

	.primary-download-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		height: 46px;
		padding: 0 22px;
		border-radius: 18px;
		background: linear-gradient(to top, #171716 0%, #343431 100%);
		color: #fefdf9;
		font-family: 'Geist Variable', var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 500;
		letter-spacing: -0.01em;
		transition:
			filter 160ms ease,
			transform 160ms ease;
	}

	.primary-download-btn.blocked {
		opacity: 0.72;
		cursor: not-allowed;
	}

	.primary-download-btn.blocked:hover,
	.primary-download-btn.blocked:active {
		filter: none;
		transform: none;
	}

	.alt-link.blocked {
		cursor: not-allowed;
		opacity: 0.72;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .primary-download-btn {
			background: linear-gradient(to top, #deded8 0%, #ffffff 100%);
			color: #141413;
		}

		:global(:root:not([data-theme='light'])) .primary-download-btn:hover {
			filter: brightness(0.95);
		}
	}

	:global(:root[data-theme='dark']) .primary-download-btn {
		background: linear-gradient(to top, #deded8 0%, #ffffff 100%);
		color: #141413;
	}

	:global(:root[data-theme='dark']) .primary-download-btn:hover {
		filter: brightness(0.95);
	}

	.btn-icon-stack {
		position: relative;
		width: 17px;
		height: 17px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.btn-icon-layer {
		position: absolute;
		inset: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 1.0625rem;
		line-height: 1;
		opacity: 0;
		transform: scale(0.84);
		transition:
			opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
			transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.btn-icon-layer.visible {
		opacity: 1;
		transform: scale(1);
	}

	.btn-label-stack {
		position: relative;
		display: inline-flex;
		align-items: center;
		height: 1.4em;
		overflow: hidden;
		transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.btn-label-layer {
		position: absolute;
		left: 0;
		top: 50%;
		white-space: nowrap;
		opacity: 0;
		transform: translateY(calc(-50% + 4px));
		pointer-events: none;
		transition:
			opacity 210ms cubic-bezier(0.22, 1, 0.36, 1),
			transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.btn-label-layer.visible {
		opacity: 1;
		transform: translateY(-50%);
		pointer-events: auto;
	}

	.release-sub-stack {
		margin-top: 14px;
		display: grid;
		place-items: center;
	}

	.release-sub {
		grid-area: 1 / 1;
		margin: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 8px;
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 450;
		color: var(--text-secondary);
		opacity: 0;
		transform: translateY(3px);
		pointer-events: none;
		transition:
			opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
			transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.release-sub.visible {
		opacity: 1;
		transform: translateY(0);
		pointer-events: auto;
	}

	.sub-sep {
		color: var(--text-faint);
	}

	.alt-link {
		color: var(--text-primary);
		text-decoration: underline;
		text-underline-offset: 3px;
		transition: opacity 140ms ease;
	}

	.alt-link:hover {
		opacity: 0.75;
	}

	.linux-cmd {
		margin-top: 12px;
		padding: 6px 12px;
		border-radius: 10px;
		background-color: var(--bg-elevated);
		border: 1px solid var(--border-default);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.78125rem;
		color: var(--text-secondary);
		user-select: all;
	}

	.trial-note {
		margin: 14px 0 0;
		font-family: var(--font-sans);
		font-size: 0.78125rem;
		font-weight: 450;
		color: var(--text-muted);
	}

	/* System Requirements Table */
	.requirements-section {
		width: 100%;
		padding: clamp(40px, 6vh, 64px) 0 clamp(44px, 6vh, 72px);
	}

	.requirements-inner {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: 0 clamp(16px, 3vw, 32px);
	}

	.requirements-title {
		margin: 0 auto 20px;
		max-width: 820px;
		font-family: var(--font-serif);
		font-size: clamp(1.35rem, 2.4vw, 1.65rem);
		font-weight: 400;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.req-table-wrap {
		max-width: 820px;
		margin: 0 auto;
		overflow-x: auto;
	}

	.req-table {
		width: 100%;
		border-collapse: collapse;
		border-top: 1px solid var(--border-subtle);
		text-align: left;
	}

	.req-table th,
	.req-table td {
		padding: 15px 16px 15px 0;
		border-bottom: 1px solid var(--border-subtle);
		font-family: var(--font-sans);
		font-size: 0.875rem;
		line-height: 1.5;
		vertical-align: top;
	}

	.req-table thead th {
		font-size: 0.78125rem;
		font-weight: 550;
		color: var(--text-muted);
		padding-top: 12px;
		padding-bottom: 12px;
	}

	.req-table tbody th {
		width: 22%;
		font-weight: 550;
		color: var(--text-primary);
		white-space: nowrap;
		padding-right: 24px;
	}

	.req-table tbody td {
		width: 26%;
		font-weight: 450;
		color: var(--text-secondary);
	}

	.req-table tbody td:last-child,
	.req-table thead th:last-child {
		padding-right: 0;
	}

	.req-footnote {
		max-width: 820px;
		margin: 20px auto 0;
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-muted);
	}

	.inline-link {
		color: var(--text-secondary);
		text-decoration: underline;
		text-underline-offset: 2px;
		transition: color 140ms ease;
	}

	.inline-link:hover {
		color: var(--text-primary);
	}

	@media (prefers-reduced-motion: reduce) {
		.tab-indicator,
		.btn-icon-layer,
		.btn-label-stack,
		.btn-label-layer,
		.release-sub {
			transition: none;
		}
	}

	@media (max-width: 680px) {
		.requirements-inner {
			padding: 0 12px;
		}

		.os-tabs {
			padding: 0 12px;
		}

		.req-table thead {
			display: none;
		}

		.req-table,
		.req-table tbody,
		.req-table tr,
		.req-table th,
		.req-table td {
			display: block;
			width: 100%;
		}

		.req-table tr {
			padding: 14px 0;
			border-bottom: 1px solid var(--border-subtle);
		}

		.req-table tbody th,
		.req-table tbody td {
			border-bottom: none;
			padding: 2px 0;
			white-space: normal;
		}

		.req-table tbody th {
			margin-bottom: 4px;
		}

		.req-table tbody td:nth-of-type(1)::before {
			content: 'Windows: ';
			color: var(--text-muted);
		}

		.req-table tbody td:nth-of-type(2)::before {
			content: 'macOS: ';
			color: var(--text-muted);
		}

		.req-table tbody td:nth-of-type(3)::before {
			content: 'Linux: ';
			color: var(--text-muted);
		}
	}
</style>
