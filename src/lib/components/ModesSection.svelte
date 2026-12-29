<script lang="ts">
	import { KOMMA_ICONS } from '#lib/data/kommaIcons.js';

	type AppContextId = 'mail' | 'slack' | 'linear';
	type HudPhase = 'listening' | 'transcribing' | 'pasted';

	interface DictationDemo {
		id: AppContextId;
		label: string;
		header: string;
		prefix: string;
		dictated: string;
	}

	const DICTATION_DEMOS: DictationDemo[] = [
		{
			id: 'mail',
			label: 'Mail',
			header: 'Re: Q3 Hardware Timeline',
			prefix: 'Hi Maya,\n\n',
			dictated:
				'The cryo-chamber calibration wrapped ahead of schedule. Let us move the review to Thursday at 2:00 PM so the full team can walk through the benchmark results.'
		},
		{
			id: 'slack',
			label: 'Slack',
			header: '#product-eng',
			prefix: '',
			dictated:
				'Just pushed the local diarization patch. Memory footprint dropped by 38% on Apple Silicon and Windows laptops without losing speaker accuracy.'
		},
		{
			id: 'linear',
			label: 'Linear',
			header: 'KOM-142 · Audio Pipeline',
			prefix: '',
			dictated:
				'Add automatic punctuation smoothing for technical acronyms and keep raw verbatim timestamps linked to every synthesized bullet point.'
		}
	];

	const ICON_HUD_PASTE = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M19.502 13h-9m7-3s3 2.21 3 3c0 .791-3 3-3 3M13.998 2h-5a1.5 1.5 0 1 0 0 3h5a1.5 1.5 0 1 0 0-3" /><path d="M15.498 3.5c1.554.047 2.48.22 3.121.862c.572.572.772 1.37.842 2.638M7.498 3.5c-1.553.047-2.48.22-3.121.862c-.879.879-.879 2.293-.879 5.121V16c0 2.828 0 4.243.879 5.121C5.255 22 6.67 22 9.498 22h4c2.829 0 4.243 0 5.121-.879c.49-.49.707-1.146.803-2.12" /></g></svg>`;

	const ICON_HUD_HISTORY = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></g></svg>`;

	let activeAppId = $state<AppContextId>('mail');
	let hudPhase = $state<HudPhase>('listening');
	let showDictated = $state(false);
	let isMac = $state(false);
	let activeQuote = $state<'elena' | 'marcus'>('elena');

	let activeDemo = $derived(
		DICTATION_DEMOS.find((d) => d.id === activeAppId) ?? DICTATION_DEMOS[0]
	);

	// Detect OS for hotkey badge
	$effect(() => {
		const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
		const platform = nav.userAgentData?.platform ?? navigator.platform ?? navigator.userAgent;
		isMac = /mac/i.test(platform);
	});

	// Loop through Komma's real Voice Typing HUD cycle: Listening -> Transcribing -> Pasted
	$effect(() => {
		const currentId = activeAppId;
		void currentId;

		const timers: ReturnType<typeof setTimeout>[] = [];

		function runCycle() {
			hudPhase = 'listening';
			showDictated = false;

			timers.push(
				setTimeout(() => {
					hudPhase = 'transcribing';
				}, 2100)
			);

			timers.push(
				setTimeout(() => {
					hudPhase = 'pasted';
					showDictated = true;
				}, 3200)
			);

			timers.push(
				setTimeout(() => {
					runCycle();
				}, 6800)
			);
		}

		runCycle();

		return () => {
			for (const t of timers) clearTimeout(t);
		};
	});

	function selectApp(id: AppContextId) {
		activeAppId = id;
	}
</script>

<section id="features" class="modes-section" aria-labelledby="modes-heading">
	<div class="modes-header">
		<p class="modes-eyebrow">Two modes, one local engine</p>
		<h2 id="modes-heading" class="modes-title">
			Dictate anywhere. <em class="serif-italic">Capture</em> everything.
		</h2>
	</div>

	<div class="modes-grid-band">
		<div class="band-dash top" aria-hidden="true"></div>
		<div class="modes-grid">
			<!-- Left Column: Voice Typing -->
			<article class="mode-col">
				<div class="mode-copy">
					<span class="mode-index">01 / Voice Typing</span>
					<h3 class="mode-heading">Speak directly into any app</h3>
					<p class="mode-desc">
						Hold a global shortcut in Mail, Slack, Linear, or your editor. Komma listens
						locally, transcribes on-device, and pastes clean punctuated text right at your
						cursor.
					</p>
				</div>

				<div class="vignette vt-vignette">
					<div class="vt-toolbar">
						<div class="vt-app-tabs" role="tablist" aria-label="Choose dictation target app">
							{#each DICTATION_DEMOS as demo (demo.id)}
								<button
									type="button"
									role="tab"
									aria-selected={activeAppId === demo.id}
									class={['vt-app-tab', { active: activeAppId === demo.id }]}
									onclick={() => selectApp(demo.id)}
								>
									{demo.label}
								</button>
							{/each}
						</div>

						<div class="vt-hotkey" aria-label="Global dictation shortcut">
							<kbd>{isMac ? '⌥' : 'Ctrl'}</kbd>
							<span class="kbd-plus">+</span>
							<kbd>Space</kbd>
						</div>
					</div>

					<div class="vt-composer">
						<div class="vt-composer-bar">
							<span class="vt-composer-title">{activeDemo.header}</span>
							<span class={['vt-status-dot', { live: hudPhase === 'listening' }]}></span>
						</div>

						<div class="vt-composer-body">
							{#if activeDemo.prefix}
								<span class="vt-prefix">{activeDemo.prefix}</span>
							{/if}
							{#if showDictated}
								<span class="vt-pasted-text">{activeDemo.dictated}</span>
							{:else}
								<span class="vt-placeholder">
									{hudPhase === 'listening' ? 'Listening locally...' : 'Transcribing...'}
								</span>
							{/if}
							<span class="vt-caret" aria-hidden="true"></span>
						</div>

						<!-- Authentic Komma Voice Typing HUD Pill -->
						<div class="vt-hud-anchor">
							{#if hudPhase === 'pasted'}
								<div class="komma-hud-pill pasted-pill" aria-live="polite">
									<span class="hud-svg icon-14" aria-hidden="true">{@html ICON_HUD_PASTE}</span>
									<span class="hud-label">Pasted</span>
									<span class="hud-hist-btn" aria-hidden="true">
										<span class="hud-svg icon-13">{@html ICON_HUD_HISTORY}</span>
									</span>
								</div>
							{:else}
								<div
									class={['komma-hud-pill', 'wave-pill', { transcribing: hudPhase === 'transcribing' }]}
									aria-live="polite"
									aria-label={hudPhase === 'listening' ? 'Listening' : 'Transcribing'}
								>
									<div class="hud-bars" aria-hidden="true">
										{#each [0, 1, 2, 3, 4, 5, 6, 7, 8] as i (i)}
											<span class="hud-bar" style="--bar-i: {i};"></span>
										{/each}
									</div>
								</div>
							{/if}
						</div>
					</div>
				</div>
			</article>

			<!-- Right Column: Spoken Notes -->
			<article class="mode-col">
				<div class="mode-copy">
					<span class="mode-index">02 / Spoken Notes</span>
					<h3 class="mode-heading">Turn conversations into grounded notes</h3>
					<p class="mode-desc">
						Record interviews, lectures, or solo brainstorms with no bots joining your calls.
						Komma separates speakers locally and synthesizes your outline with verbatim
						citations.
					</p>
				</div>

				<div class="vignette notes-vignette">
					<div class="nv-card">
						<div class="nv-transcript-stack">
							<button
								type="button"
								class={['nv-turn', { selected: activeQuote === 'elena' }]}
								onclick={() => (activeQuote = 'elena')}
							>
								<div class="nv-speaker slate">
									<span class="nv-sp-icon" aria-hidden="true">{@html KOMMA_ICONS.speakerSmiley}</span>
									<span>Dr. Elena Vance</span>
									<span class="nv-ts">01:14</span>
								</div>
								<div class="nv-bubble slate">
									"Physical qubits decohere in a few hundred microseconds, so raw counts alone
									never tell the real story."
								</div>
							</button>

							<button
								type="button"
								class={['nv-turn', { selected: activeQuote === 'marcus' }]}
								onclick={() => (activeQuote = 'marcus')}
							>
								<div class="nv-speaker olive">
									<span class="nv-sp-icon" aria-hidden="true">{@html KOMMA_ICONS.speakerRobot}</span>
									<span>Marcus Bell</span>
									<span class="nv-ts">02:48</span>
								</div>
								<div class="nv-bubble olive">
									"Once we crossed the surface-code threshold, adding more physical qubits
									started cutting the logical error rate in half."
								</div>
							</button>
						</div>

						<div class="nv-bridge" aria-hidden="true">
							<span class="nv-bridge-line"></span>
							<span class="nv-bridge-pill">
								<span class="nv-bridge-icon">{@html KOMMA_ICONS.enhanceWrite}</span>
								Synthesized on-device
							</span>
							<span class="nv-bridge-line"></span>
						</div>

						<div class="nv-enhanced">
							<div class="nv-bullet-row">
								<span class="nv-bullet-dot" aria-hidden="true"></span>
								<p class="nv-bullet-copy">
									{#if activeQuote === 'elena'}
										<strong>Coherence over raw scale:</strong>
										<span class="nv-chip slate">
											<span class="nv-chip-icon" aria-hidden="true">{@html KOMMA_ICONS.speakerSmiley}</span>
											Dr. Elena Vance
										</span>
										noted that physical transmons decohere within microseconds, making logical
										error rates the metric that matters.
									{:else}
										<strong>Crossing the threshold:</strong>
										<span class="nv-chip olive">
											<span class="nv-chip-icon" aria-hidden="true">{@html KOMMA_ICONS.speakerRobot}</span>
											Marcus Bell
										</span>
										confirmed that scaling past the surface-code threshold halved logical errors
										per cycle.
									{/if}
								</p>
							</div>
							<div class="nv-cite-foot">
								<span class="nv-cite-dot" aria-hidden="true"></span>
								Grounded verbatim · {activeQuote === 'elena' ? '01:14' : '02:48'}
							</div>
						</div>
					</div>
				</div>
			</article>
		</div>
		<div class="band-dash bottom" aria-hidden="true"></div>
	</div>
</section>

<style>
	.modes-section {
		position: relative;
		width: 100%;
		padding-top: clamp(64px, 9vh, 108px);
	}

	.modes-header {
		max-width: min(840px, var(--rail-width));
		margin: 0 auto;
		padding: 0 24px clamp(32px, 5vh, 48px);
		text-align: left;
	}

	.modes-eyebrow {
		margin: 0 0 12px;
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.modes-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.85rem, 3.8vw, 2.75rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		word-spacing: -0.05em;
		color: var(--text-primary);
	}

	.serif-italic {
		font-style: italic;
		font-weight: 400;
	}

	.modes-grid-band {
		position: relative;
		width: 100%;
	}

	.band-dash {
		position: absolute;
		left: 0;
		right: 0;
		height: 1px;
		pointer-events: none;
		z-index: 6;
		background-image: repeating-linear-gradient(
			to right,
			var(--rail-color) 0 8px,
			transparent 8px 14px
		);
	}

	.band-dash.top {
		top: 0;
	}

	.band-dash.bottom {
		bottom: 0;
	}

	.modes-grid {
		position: relative;
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		display: grid;
		grid-template-columns: 1fr 1fr;
	}

	/* Vertical center dashed divider */
	.modes-grid::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		left: 50%;
		width: 1px;
		transform: translateX(-0.5px);
		pointer-events: none;
		background-image: repeating-linear-gradient(
			to bottom,
			var(--rail-color) 0 8px,
			transparent 8px 14px
		);
	}

	.mode-col {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 28px;
		padding: clamp(28px, 4vw, 44px) clamp(24px, 3.4vw, 44px);
		min-width: 0;
	}

	.mode-copy {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.mode-index {
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
		font-size: 0.6875rem;
		font-weight: 500;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.mode-heading {
		margin: 2px 0 0;
		font-family: var(--font-sans);
		font-size: clamp(1.0625rem, 1.5vw, 1.25rem);
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.3;
		color: var(--text-primary);
	}

	.mode-desc {
		margin: 0;
		font-family: var(--font-sans);
		font-size: clamp(0.84rem, 0.78rem + 0.2vw, 0.9375rem);
		font-weight: 450;
		line-height: 1.55;
		color: var(--text-secondary);
		max-width: 46ch;
	}

	/* Komma-themed vignette scope */
	.vignette {
		--k-font-ui: 'Geist Variable', system-ui, -apple-system, sans-serif;
		--k-sunken: #f3f2ec;
		--k-canvas: #f8f7f2;
		--k-elevated: #ffffff;
		--k-hover: #f1efe7;
		--k-border-subtle: #eae8df;
		--k-border: #dfddd3;
		--k-text-primary: #1e1d19;
		--k-text-secondary: #636159;
		--k-text-muted: #86847b;
		--k-accent: #5798d7;
		--hud-border: rgba(0, 0, 0, 0.14);

		--sp-slate-bg: #dce7f0;
		--sp-slate-border: #b8cde0;
		--sp-slate-text: #526d85;
		--sp-slate-muted: #3b7cb3;

		--sp-olive-bg: #e4e7d1;
		--sp-olive-border: #c9d0a7;
		--sp-olive-text: #757c5a;
		--sp-olive-muted: #788c15;

		--chip-slate-outer: var(--sp-slate-border);
		--chip-slate-rim: color-mix(in srgb, #ffffff 80%, var(--sp-slate-bg));
		--chip-slate-top: color-mix(in srgb, #ffffff 50%, var(--sp-slate-bg));
		--chip-slate-bottom: color-mix(in srgb, var(--sp-slate-border) 24%, var(--sp-slate-bg));

		--chip-olive-outer: var(--sp-olive-border);
		--chip-olive-rim: color-mix(in srgb, #ffffff 80%, var(--sp-olive-bg));
		--chip-olive-top: color-mix(in srgb, #ffffff 50%, var(--sp-olive-bg));
		--chip-olive-bottom: color-mix(in srgb, var(--sp-olive-border) 24%, var(--sp-olive-bg));

		font-family: var(--k-font-ui);
		border-radius: 16px;
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		padding: 14px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .vignette {
			--k-sunken: #201f1d;
			--k-canvas: #282724;
			--k-elevated: #302f2b;
			--k-hover: #393733;
			--k-border-subtle: #3d3b37;
			--k-border: #474540;
			--k-text-primary: #e8e3d9;
			--k-text-secondary: #a8a399;
			--k-text-muted: #858178;
			--hud-border: rgba(255, 255, 255, 0.14);

			--sp-slate-bg: #243442;
			--sp-slate-border: #384e63;
			--sp-slate-text: #baccdb;

			--sp-olive-bg: #393d25;
			--sp-olive-border: #555c38;
			--sp-olive-text: #c8cbb0;

			--chip-slate-outer: color-mix(in srgb, var(--sp-slate-text) 34%, var(--sp-slate-border));
			--chip-slate-rim: color-mix(in srgb, #000000 56%, var(--sp-slate-bg));
			--chip-slate-top: color-mix(in srgb, var(--sp-slate-text) 18%, var(--sp-slate-bg));
			--chip-slate-bottom: color-mix(in srgb, #000000 20%, var(--sp-slate-bg));

			--chip-olive-outer: color-mix(in srgb, var(--sp-olive-text) 34%, var(--sp-olive-border));
			--chip-olive-rim: color-mix(in srgb, #000000 56%, var(--sp-olive-bg));
			--chip-olive-top: color-mix(in srgb, var(--sp-olive-text) 18%, var(--sp-olive-bg));
			--chip-olive-bottom: color-mix(in srgb, #000000 20%, var(--sp-olive-bg));
		}
	}

	:global(:root[data-theme='dark']) .vignette {
		--k-sunken: #201f1d;
		--k-canvas: #282724;
		--k-elevated: #302f2b;
		--k-hover: #393733;
		--k-border-subtle: #3d3b37;
		--k-border: #474540;
		--k-text-primary: #e8e3d9;
		--k-text-secondary: #a8a399;
		--k-text-muted: #858178;
		--hud-border: rgba(255, 255, 255, 0.14);

		--sp-slate-bg: #243442;
		--sp-slate-border: #384e63;
		--sp-slate-text: #baccdb;

		--sp-olive-bg: #393d25;
		--sp-olive-border: #555c38;
		--sp-olive-text: #c8cbb0;

		--chip-slate-outer: color-mix(in srgb, var(--sp-slate-text) 34%, var(--sp-slate-border));
		--chip-slate-rim: color-mix(in srgb, #000000 56%, var(--sp-slate-bg));
		--chip-slate-top: color-mix(in srgb, var(--sp-slate-text) 18%, var(--sp-slate-bg));
		--chip-slate-bottom: color-mix(in srgb, #000000 20%, var(--sp-slate-bg));

		--chip-olive-outer: color-mix(in srgb, var(--sp-olive-text) 34%, var(--sp-olive-border));
		--chip-olive-rim: color-mix(in srgb, #000000 56%, var(--sp-olive-bg));
		--chip-olive-top: color-mix(in srgb, var(--sp-olive-text) 18%, var(--sp-olive-bg));
		--chip-olive-bottom: color-mix(in srgb, #000000 20%, var(--sp-olive-bg));
	}

	/* Left Vignette: Voice Typing */
	.vt-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.vt-app-tabs {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		padding: 2px;
		border-radius: 9px;
		background-color: var(--k-sunken);
		border: 1px solid var(--k-border-subtle);
	}

	.vt-app-tab {
		height: 26px;
		padding: 0 10px;
		border-radius: 7px;
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--k-text-muted);
		transition:
			background-color 140ms ease,
			color 140ms ease;
	}

	.vt-app-tab:hover {
		color: var(--k-text-primary);
	}

	.vt-app-tab.active {
		background-color: var(--k-elevated);
		color: var(--k-text-primary);
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
	}

	.vt-hotkey {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
		font-size: 0.6875rem;
		color: var(--k-text-muted);
	}

	.vt-hotkey kbd {
		font-family: inherit;
		padding: 2px 6px;
		border-radius: 5px;
		background-color: var(--k-elevated);
		border: 1px solid var(--k-border);
		color: var(--k-text-secondary);
		font-size: 0.6875rem;
		line-height: 1.3;
	}

	.kbd-plus {
		opacity: 0.6;
	}

	.vt-composer {
		position: relative;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border);
		border-radius: 12px;
		min-height: 236px;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.vt-composer-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 10px 14px;
		border-bottom: 1px solid var(--k-border-subtle);
		background-color: var(--k-sunken);
	}

	.vt-composer-title {
		font-size: 0.78rem;
		font-weight: 500;
		color: var(--k-text-secondary);
	}

	.vt-status-dot {
		width: 7px;
		height: 7px;
		border-radius: 999px;
		background-color: var(--k-border);
		transition: background-color 200ms ease;
	}

	.vt-status-dot.live {
		background-color: var(--k-accent);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--k-accent) 22%, transparent);
	}

	.vt-composer-body {
		padding: 16px 16px 58px;
		font-size: 0.875rem;
		line-height: 1.6;
		color: var(--k-text-primary);
		white-space: pre-wrap;
		flex: 1;
	}

	.vt-prefix {
		color: var(--k-text-primary);
	}

	.vt-pasted-text {
		color: var(--k-text-primary);
		animation: paste-in 220ms ease both;
	}

	.vt-placeholder {
		color: var(--k-text-muted);
		font-style: italic;
	}

	.vt-caret {
		display: inline-block;
		width: 1.5px;
		height: 1.05em;
		margin-left: 1px;
		vertical-align: -0.15em;
		background-color: var(--k-accent);
		animation: caret-blink 1.05s steps(2, start) infinite;
	}

	@keyframes paste-in {
		from {
			opacity: 0;
			background-color: color-mix(in srgb, var(--k-accent) 20%, transparent);
		}
		to {
			opacity: 1;
			background-color: transparent;
		}
	}

	@keyframes caret-blink {
		to {
			opacity: 0;
		}
	}

	/* Authentic Komma Voice Typing HUD Pill (from voice_typing_hud.rs) */
	.vt-hud-anchor {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 14px;
		display: flex;
		justify-content: center;
		pointer-events: none;
	}

	.komma-hud-pill {
		height: 30px;
		border-radius: 12px;
		background-color: var(--k-elevated);
		border: 1px solid var(--hud-border);
		box-shadow: 0 6px 20px rgba(24, 20, 14, 0.12);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		animation: hud-pop 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.wave-pill {
		padding: 0 12px;
	}

	.pasted-pill {
		padding: 0 4px 0 10px;
		gap: 6px;
		color: var(--k-text-primary);
	}

	.hud-label {
		font-size: 12.5px;
		font-weight: 500;
		line-height: 1;
		color: var(--k-text-primary);
	}

	.hud-hist-btn {
		width: 22px;
		height: 22px;
		border-radius: 7px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--k-text-muted);
	}

	.hud-svg {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		line-height: 1;
	}

	.hud-svg :global(svg) {
		width: 1em;
		height: 1em;
		display: block;
	}

	.icon-13 {
		font-size: 13.5px;
	}

	.icon-14 {
		font-size: 14px;
	}

	.hud-bars {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
		height: 18px;
	}

	.hud-bar {
		width: 2.5px;
		height: 6px;
		border-radius: 2px;
		background-color: var(--k-accent);
		animation: hud-listen 1.05s ease-in-out infinite;
		animation-delay: calc(var(--bar-i) * -0.14s);
	}

	.wave-pill.transcribing .hud-bar {
		animation: hud-shimmer 0.85s ease-in-out infinite;
		animation-delay: calc(var(--bar-i) * 0.075s);
	}

	@keyframes hud-listen {
		0%,
		100% {
			height: 4.5px;
		}
		40% {
			height: 16.5px;
		}
		70% {
			height: 8.5px;
		}
	}

	@keyframes hud-shimmer {
		0%,
		100% {
			height: 4px;
			opacity: 0.42;
		}
		50% {
			height: 13px;
			opacity: 1;
		}
	}

	@keyframes hud-pop {
		from {
			opacity: 0;
			transform: translateY(4px) scale(0.97);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	/* Right Vignette: Spoken Notes */
	.nv-card {
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border);
		border-radius: 12px;
		padding: 14px;
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-height: 278px;
		justify-content: space-between;
	}

	.nv-transcript-stack {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.nv-turn {
		width: 100%;
		text-align: left;
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 4px;
		margin: -4px;
		border-radius: 10px;
		transition:
			background-color 140ms ease,
			opacity 140ms ease;
		opacity: 0.72;
	}

	.nv-turn:hover,
	.nv-turn.selected {
		opacity: 1;
		background-color: var(--k-hover);
	}

	.nv-speaker {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11.5px;
		font-weight: 500;
		padding-left: 2px;
	}

	.nv-speaker.slate {
		color: var(--sp-slate-text);
	}

	.nv-speaker.olive {
		color: var(--sp-olive-text);
	}

	.nv-sp-icon {
		display: inline-flex;
		font-size: 12px;
	}

	.nv-sp-icon :global(svg) {
		width: 1em;
		height: 1em;
		display: block;
	}

	.nv-ts {
		margin-left: auto;
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
		font-size: 10.5px;
		color: var(--k-text-muted);
	}

	.nv-bubble {
		padding: 7px 11px;
		border-radius: 10px;
		font-size: 12.5px;
		line-height: 1.45;
		border: 1px solid transparent;
	}

	.nv-bubble.slate {
		background-color: var(--sp-slate-bg);
		border-color: var(--sp-slate-border);
		color: var(--sp-slate-text);
	}

	.nv-bubble.olive {
		background-color: var(--sp-olive-bg);
		border-color: var(--sp-olive-border);
		color: var(--sp-olive-text);
	}

	.nv-bridge {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.nv-bridge-line {
		flex: 1;
		height: 1px;
		background-image: repeating-linear-gradient(
			to right,
			var(--k-border) 0 5px,
			transparent 5px 9px
		);
	}

	.nv-bridge-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 3px 9px;
		border-radius: 999px;
		background-color: var(--k-sunken);
		border: 1px solid var(--k-border-subtle);
		font-size: 11px;
		font-weight: 500;
		color: var(--k-text-muted);
		white-space: nowrap;
	}

	.nv-bridge-icon {
		display: inline-flex;
		font-size: 12px;
		color: var(--k-accent);
	}

	.nv-bridge-icon :global(svg) {
		width: 1em;
		height: 1em;
		display: block;
	}

	.nv-enhanced {
		background-color: var(--k-elevated);
		border: 1px solid var(--k-border-subtle);
		border-radius: 10px;
		padding: 11px 12px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.nv-bullet-row {
		display: flex;
		align-items: flex-start;
		gap: 8px;
	}

	.nv-bullet-dot {
		width: 4.5px;
		height: 4.5px;
		border-radius: 999px;
		background-color: var(--k-text-muted);
		margin-top: 7.5px;
		flex-shrink: 0;
	}

	.nv-bullet-copy {
		margin: 0;
		font-size: 13px;
		line-height: 1.5;
		color: var(--k-text-secondary);
	}

	.nv-bullet-copy strong {
		font-weight: 550;
		color: var(--k-text-primary);
	}

	.nv-chip {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		padding: 1px 6px;
		margin: 0 2px;
		border-radius: 6px;
		font-size: 12px;
		font-weight: 500;
		line-height: 1.35;
		vertical-align: baseline;
	}

	.nv-chip.slate {
		color: var(--sp-slate-text);
		border: 1px solid var(--chip-slate-outer);
		background: linear-gradient(180deg, var(--chip-slate-top), var(--chip-slate-bottom));
		box-shadow: inset 0 1px 0 var(--chip-slate-rim);
	}

	.nv-chip.olive {
		color: var(--sp-olive-text);
		border: 1px solid var(--chip-olive-outer);
		background: linear-gradient(180deg, var(--chip-olive-top), var(--chip-olive-bottom));
		box-shadow: inset 0 1px 0 var(--chip-olive-rim);
	}

	.nv-chip-icon {
		display: inline-flex;
		font-size: 11px;
	}

	.nv-chip-icon :global(svg) {
		width: 1em;
		height: 1em;
		display: block;
	}

	.nv-cite-foot {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding-left: 12px;
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
		font-size: 10.5px;
		color: var(--k-text-muted);
	}

	.nv-cite-dot {
		width: 5px;
		height: 5px;
		border-radius: 999px;
		background-color: var(--k-accent);
	}

	@media (max-width: 860px) {
		.modes-grid {
			grid-template-columns: 1fr;
		}

		.modes-grid::before {
			display: none;
		}

		.mode-col + .mode-col {
			position: relative;
		}

		.mode-col + .mode-col::before {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			right: 0;
			height: 1px;
			background-image: repeating-linear-gradient(
				to right,
				var(--rail-color) 0 8px,
				transparent 8px 14px
			);
		}
	}

	@media (max-width: 768px) {
		.modes-header {
			padding: 0 16px 28px;
		}

		.mode-col {
			padding: 24px 16px;
		}

		.vt-hotkey {
			display: none;
		}
	}
</style>
