<script lang="ts">
	import kommaFeaturesGraphic from '#lib/assets/kommagraphicfeatures.png?w=256;128&enhanced';
	import { KOMMA_ICONS } from '#lib/data/kommaIcons.js';

	type HudPhase = 'listening' | 'transcribing' | 'pasted' | 'copied';
	type SpeakerAccent = 'slate' | 'olive' | 'apricot';

	interface VoiceHistoryItem {
		id: number;
		text: string;
		timeAgo: string;
	}

	const INITIAL_VOICE_HISTORY: VoiceHistoryItem[] = [
		{
			id: 1,
			text: 'Can you share the updated latency numbers from the M4 Pro run?',
			timeAgo: '18m ago'
		},
		{
			id: 2,
			text: 'Push the diarization threshold patch before Friday review.',
			timeAgo: '11m ago'
		},
		{
			id: 3,
			text: 'Let us keep all audio local with zero cloud fallback by default.',
			timeAgo: '5m ago'
		},
		{
			id: 4,
			text: 'Meeting moved to 2:00 PM in Lab B once calibration wraps.',
			timeAgo: '2m ago'
		},
		{
			id: 5,
			text: 'The cryo-chamber calibration wrapped ahead of schedule. Let us move the review to Thursday at 2:00 PM so the full team can walk through the benchmark results.',
			timeAgo: 'Just now'
		}
	];

	const DEFAULT_DICTATED = INITIAL_VOICE_HISTORY[INITIAL_VOICE_HISTORY.length - 1].text;

	interface LiveBubbleSpec {
		id: string;
		speaker: string;
		accent: SpeakerAccent;
		avatar: 'smiley' | 'robot' | 'crown';
		showHeader: boolean;
		words: string[];
	}

	interface RenderedBubble {
		id: string;
		speaker: string;
		accent: SpeakerAccent;
		avatar: 'smiley' | 'robot' | 'crown';
		showHeader: boolean;
		visibleWords: string[];
		streaming: boolean;
		identified: boolean;
	}

	const LIVE_BUBBLES: LiveBubbleSpec[] = [
		{
			id: 'b1',
			speaker: 'Dr. Elena Vance',
			accent: 'slate',
			avatar: 'smiley',
			showHeader: true,
			words: [
				'Physical',
				'qubits',
				'decohere',
				'in',
				'a',
				'few',
				'hundred',
				'microseconds,',
				'so',
				'raw',
				'counts',
				'alone',
				'never',
				'tell',
				'the',
				'full',
				'story.'
			]
		},
		{
			id: 'b2',
			speaker: 'Marcus Bell',
			accent: 'olive',
			avatar: 'robot',
			showHeader: true,
			words: [
				'Right,',
				'once',
				'we',
				'crossed',
				'the',
				'surface-code',
				'threshold,',
				'adding',
				'physical',
				'qubits',
				'actually',
				'cut',
				'logical',
				'errors',
				'in',
				'half.'
			]
		},
		{
			id: 'b3',
			speaker: 'Marcus Bell',
			accent: 'olive',
			avatar: 'robot',
			showHeader: false,
			words: [
				'Before',
				'that',
				'point,',
				'scaling',
				'up',
				'just',
				'added',
				'more',
				'noise',
				'to',
				'the',
				'array.'
			]
		},
		{
			id: 'b4',
			speaker: 'Dr. Kenji Sato',
			accent: 'apricot',
			avatar: 'crown',
			showHeader: true,
			words: [
				'Which',
				'is',
				'why',
				'molecular',
				'simulation',
				'and',
				'battery',
				'chemistry',
				'will',
				'land',
				'years',
				'before',
				'RSA',
				'is',
				'even',
				'touched.'
			]
		},
		{
			id: 'b5',
			speaker: 'Dr. Elena Vance',
			accent: 'slate',
			avatar: 'smiley',
			showHeader: true,
			words: [
				'Exactly.',
				'Give',
				'me',
				'a',
				'hundred',
				'clean',
				'logical',
				'qubits',
				'over',
				'ten',
				'thousand',
				'noisy',
				'ones',
				'any',
				'day.'
			]
		},
		{
			id: 'b6',
			speaker: 'Dr. Kenji Sato',
			accent: 'apricot',
			avatar: 'crown',
			showHeader: true,
			words: [
				'And',
				'the',
				'real-time',
				'decoder',
				'now',
				'keeps',
				'up',
				'under',
				'one',
				'microsecond',
				'per',
				'cycle.'
			]
		}
	];

	const ICON_HUD_CHECK = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M5 13l4 4L19 7" /></svg>`;

	const ICON_HUD_PASTE = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M19.502 13h-9m7-3s3 2.21 3 3c0 .791-3 3-3 3M13.998 2h-5a1.5 1.5 0 1 0 0 3h5a1.5 1.5 0 1 0 0-3" /><path d="M15.498 3.5c1.554.047 2.48.22 3.121.862c.572.572.772 1.37.842 2.638M7.498 3.5c-1.553.047-2.48.22-3.121.862c-.879.879-.879 2.293-.879 5.121V16c0 2.828 0 4.243.879 5.121C5.255 22 6.67 22 9.498 22h4c2.829 0 4.243 0 5.121-.879c.49-.49.707-1.146.803-2.12" /></g></svg>`;

	const ICON_HUD_HISTORY = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></g></svg>`;

	const ICON_EP_CLEAR = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M18 6L6 18M6 6l12 12" /></svg>`;
	const ICON_EP_CHEV_L = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="m15 6l-6 6l6 6" /></svg>`;
	const ICON_EP_CHEV_R = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="m9 6l6 6l-6 6" /></svg>`;
	const ICON_EP_DCHEV_L = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="m11 6l-6 6l6 6m7-12l-6 6l6 6" /></svg>`;
	const ICON_EP_DCHEV_R = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="m6 6l6 6l-6 6m7-12l6 6l-6 6" /></svg>`;
	const ICON_EP_EXPORT = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" d="M12 14.5v-10m0 0l-3.5 3.5M12 4.5l3.5 3.5M4 15.5v1a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1" /></svg>`;
	const ICON_EP_EXT = `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none" /><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>`;

	function speakerSvg(avatar: LiveBubbleSpec['avatar']): string {
		if (avatar === 'robot') return KOMMA_ICONS.speakerRobot;
		if (avatar === 'crown') return KOMMA_ICONS.speakerCrown;
		return KOMMA_ICONS.speakerSmiley;
	}

	// Left column: Voice Typing Gmail + interactive Komma HUD state
	let hudPhase = $state<HudPhase>('listening');
	let showDictated = $state(false);
	let activeBodyText = $state(DEFAULT_DICTATED);
	let historyOpen = $state(false);
	let hudHovered = $state(false);
	let cycleNonce = $state(0);

	// Right column: Live Speaker Diarization transcript state
	let renderedBubbles = $state<RenderedBubble[]>([]);
	let transcriptFading = $state(false);
	let feedScrollEl: HTMLDivElement | undefined = $state();

	function scrollFeedToBottom(smooth = true) {
		const el = feedScrollEl;
		if (!el) return;
		requestAnimationFrame(() => {
			if (!feedScrollEl) return;
			feedScrollEl.scrollTo({
				top: feedScrollEl.scrollHeight,
				behavior: smooth ? 'smooth' : 'instant'
			});
		});
	}

	// Loop Voice Typing HUD cycle: Listening -> Transcribing -> Pasted
	// Pauses cleanly whenever the user opens History or hovers the HUD
	let holdBeforeNextCycle = false;

	$effect(() => {
		const nonce = cycleNonce;
		void nonce;

		if (historyOpen) return;

		let cancelled = false;
		const timers: ReturnType<typeof setTimeout>[] = [];

		function schedule(fn: () => void, ms: number) {
			timers.push(
				setTimeout(() => {
					if (!cancelled) fn();
				}, ms)
			);
		}

		function runCycle() {
			hudPhase = 'listening';
			showDictated = false;
			activeBodyText = DEFAULT_DICTATED;

			schedule(() => {
				hudPhase = 'transcribing';
			}, 1850);

			schedule(() => {
				hudPhase = 'pasted';
				showDictated = true;
			}, 2900);

			schedule(function checkRestart() {
				if (historyOpen || hudHovered) {
					schedule(checkRestart, 900);
				} else {
					runCycle();
				}
			}, 7600);
		}

		if (holdBeforeNextCycle) {
			holdBeforeNextCycle = false;
			schedule(function checkRestart() {
				if (historyOpen || hudHovered) {
					schedule(checkRestart, 900);
				} else {
					runCycle();
				}
			}, 4800);
		} else {
			runCycle();
		}

		return () => {
			cancelled = true;
			for (const t of timers) clearTimeout(t);
		};
	});

	function toggleHistory() {
		if (historyOpen) {
			holdBeforeNextCycle = true;
		}
		historyOpen = !historyOpen;
	}

	function selectHistoryItem(item: VoiceHistoryItem) {
		activeBodyText = item.text;
		showDictated = true;
		hudPhase = 'copied';
		holdBeforeNextCycle = true;
		historyOpen = false;
		cycleNonce += 1;
	}

	function historyRowStrength(index: number, count: number): number {
		if (count <= 1) return 1;
		return 0.28 + 0.72 * (index / (count - 1));
	}

	// Loop Live Transcript Speaker Diarization animation:
	// Ellipsis bubble enters -> words stream in & expand bubble -> speaker diarizes & colors in ->
	// card smoothly auto-scrolls down -> hold -> fade all bubbles out cleanly -> replay
	$effect(() => {
		let cancelled = false;
		const timers: ReturnType<typeof setTimeout>[] = [];

		function schedule(fn: () => void, ms: number) {
			const id = setTimeout(() => {
				if (!cancelled) fn();
			}, ms);
			timers.push(id);
		}

		function runDiarizationLoop() {
			renderedBubbles = [];
			transcriptFading = false;
			if (feedScrollEl) {
				feedScrollEl.scrollTop = 0;
			}

			let cursor = 360;

			LIVE_BUBBLES.forEach((spec, idx) => {
				// 1. Bubble enters with pure 3-dot ellipsis loader
				schedule(() => {
					renderedBubbles = [
						...renderedBubbles,
						{
							id: spec.id,
							speaker: spec.speaker,
							accent: spec.accent,
							avatar: spec.avatar,
							showHeader: spec.showHeader,
							visibleWords: [],
							streaming: true,
							identified: !spec.showHeader
						}
					];
					scrollFeedToBottom(true);
				}, cursor);

				cursor += 640;

				// 2. Words arrive smoothly one by one while bubble expands with trailing ellipsis
				spec.words.forEach((word, wIdx) => {
					schedule(() => {
						renderedBubbles = renderedBubbles.map((b, bIdx) =>
							bIdx === idx ? { ...b, visibleWords: [...b.visibleWords, word] } : b
						);
						scrollFeedToBottom(true);
					}, cursor);

					// Lock in speaker diarization mid-sentence
					if (spec.showHeader && wIdx === 3) {
						schedule(() => {
							renderedBubbles = renderedBubbles.map((b, bIdx) =>
								bIdx === idx ? { ...b, identified: true } : b
							);
						}, cursor + 75);
					}

					cursor += 135;
				});

				// 3. Turn finishes: remove trailing ellipsis
				cursor += 200;
				schedule(() => {
					renderedBubbles = renderedBubbles.map((b, bIdx) =>
						bIdx === idx ? { ...b, streaming: false, identified: true } : b
					);
					scrollFeedToBottom(true);
				}, cursor);

				cursor += spec.showHeader ? 460 : 320;
			});

			// 4. Hold completed transcript, then fade all bubbles out and replay
			cursor += 2400;
			schedule(() => {
				transcriptFading = true;
			}, cursor);

			cursor += 650;
			schedule(() => {
				runDiarizationLoop();
			}, cursor);
		}

		runDiarizationLoop();

		return () => {
			cancelled = true;
			for (const t of timers) clearTimeout(t);
		};
	});
</script>

<section id="features" class="modes-section" aria-label="Komma core features">
	<!-- Precision outer-margin ruler ticks, sweeping arcs, and connected margin grids (fixed 1:1 scale at any zoom) -->
	<div class="drafting-layer" aria-hidden="true">
		<!-- Left outer margin -->
		<div class="margin-col margin-left">
			<!-- Diagonal fine-grid triangle anchored flush to top edge and left rail -->
			<div class="left-diag-grid"></div>

			<!-- Fixed-scale vertical audio sample-rate ruler anchored directly to the left rail -->
			<svg class="ruler-svg" width="96" height="820" viewBox="0 0 96 820" fill="none" xmlns="http://www.w3.org/2000/svg">
				{#each [40, 56, 72, 88, 104, 120, 136, 152, 168, 184, 200, 216, 232, 248, 264, 280, 296, 312, 328, 344, 360, 376, 392, 408, 424, 440, 456, 472, 488, 504, 520, 536, 552, 568, 584, 600, 616, 632, 648, 664, 680, 696, 712, 728, 744, 760, 776, 792] as y (y)}
					<line
						x1={y % 160 === 40 ? 82 : y % 80 === 40 ? 86 : 90}
						y1={y + 0.5}
						x2="96"
						y2={y + 0.5}
						stroke="currentColor"
						stroke-width="1"
						opacity={y % 160 === 40 ? 0.9 : y % 80 === 40 ? 0.65 : 0.4}
					/>
				{/each}
				<text x="77" y="40.5" text-anchor="end" dominant-baseline="central" class="draft-mono">48 kHz</text>
				<text x="77" y="200.5" text-anchor="end" dominant-baseline="central" class="draft-mono">32 kHz</text>
				<text x="77" y="360.5" text-anchor="end" dominant-baseline="central" class="draft-mono">24 kHz</text>
				<text x="77" y="520.5" text-anchor="end" dominant-baseline="central" class="draft-mono">16 kHz</text>
				<text x="77" y="680.5" text-anchor="end" dominant-baseline="central" class="draft-mono">8 kHz</text>
			</svg>

			<!-- Lower-left margin beside Calendar sync: dashed arc filled with diagonal cross-hatching, anchored flush to left rail & bottom -->
			<svg
				class="left-lower-arc"
				width="320"
				height="380"
				viewBox="0 0 320 380"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<defs>
					<pattern id="komma-left-xhatch" width="14" height="14" patternUnits="userSpaceOnUse">
						<path d="M 0 14 L 14 0 M 0 0 L 14 14" stroke="currentColor" stroke-width="1" />
					</pattern>
					<clipPath id="komma-left-arc-clip">
						<path d="M 320 30 A 320 320 0 0 0 0 350 L 0 380 L 320 380 Z" />
					</clipPath>
				</defs>
				<rect
					x="0"
					y="30"
					width="320"
					height="350"
					fill="url(#komma-left-xhatch)"
					clip-path="url(#komma-left-arc-clip)"
					opacity="0.28"
				/>
				<path
					d="M 320 30 A 320 320 0 0 0 0 350"
					stroke="currentColor"
					stroke-width="1"
					stroke-dasharray="4 5"
					opacity="0.65"
				/>
				<path
					d="M 320 140 A 210 210 0 0 0 110 350 L 110 380"
					stroke="currentColor"
					stroke-width="1"
					stroke-dasharray="3 5"
					opacity="0.45"
				/>
			</svg>
			<span class="left-h-guide"></span>
		</div>

		<!-- Right outer margin -->
		<div class="margin-col margin-right">
			<!-- Fixed-scale circular arcs + arc-bounded 24px drafting grid anchored to right rail -->
			<svg class="arcs-svg" width="380" height="820" viewBox="0 0 380 820" fill="none" xmlns="http://www.w3.org/2000/svg">
				<defs>
					<pattern id="komma-right-grid" width="24" height="24" patternUnits="userSpaceOnUse">
						<path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" stroke-width="1" />
					</pattern>
					<clipPath id="komma-arc-clip">
						<path d="M 0 110 A 380 380 0 0 1 380 490 L 380 820 L 0 820 Z" />
					</clipPath>
				</defs>
				<rect
					x="0"
					y="110"
					width="380"
					height="710"
					fill="url(#komma-right-grid)"
					clip-path="url(#komma-arc-clip)"
					opacity="0.34"
				/>
				<path
					d="M 0 110 A 380 380 0 0 1 380 490"
					stroke="currentColor"
					stroke-width="1"
					stroke-dasharray="4 5"
					opacity="0.7"
				/>
				<path
					d="M 0 240 A 260 260 0 0 1 124.5 610.5"
					stroke="currentColor"
					stroke-width="1"
					stroke-dasharray="3 5"
					opacity="0.48"
				/>
			</svg>

			<!-- Lower-right margin beside Calendar sync: sweeping arc with fine 16px grid + diagonal hatch band -->
			<svg
				class="right-lower-arc"
				width="380"
				height="420"
				viewBox="0 0 380 420"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<defs>
					<pattern id="komma-right-fine-grid" width="16" height="16" patternUnits="userSpaceOnUse">
						<path d="M 16 0 L 0 0 0 16" fill="none" stroke="currentColor" stroke-width="1" />
					</pattern>
					<pattern id="komma-right-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
						<line x1="0" y1="0" x2="0" y2="10" stroke="currentColor" stroke-width="1" />
					</pattern>
					<clipPath id="komma-right-lower-clip">
						<path d="M 0 40 A 300 300 0 0 1 300 340 L 300 420 L 0 420 Z" />
					</clipPath>
					<clipPath id="komma-right-hatch-clip">
						<path d="M 124.5 190 A 180 180 0 0 1 304.5 370 L 304.5 420 L 124.5 420 Z" />
					</clipPath>
				</defs>
				<rect
					x="0"
					y="40"
					width="300"
					height="380"
					fill="url(#komma-right-fine-grid)"
					clip-path="url(#komma-right-lower-clip)"
					opacity="0.34"
				/>
				<rect
					x="124.5"
					y="190"
					width="180"
					height="230"
					fill="url(#komma-right-hatch)"
					clip-path="url(#komma-right-hatch-clip)"
					opacity="0.36"
				/>
				<path
					d="M 0 40 A 300 300 0 0 1 300 340 L 300 420"
					stroke="currentColor"
					stroke-width="1"
					stroke-dasharray="4 5"
					opacity="0.65"
				/>
				<path
					d="M 124.5 190 A 180 180 0 0 1 304.5 370"
					stroke="currentColor"
					stroke-width="1"
					opacity="0.45"
				/>
			</svg>

			<!-- Full-span 1px guide lines (always reach viewport edge at any zoom) -->
			<span class="right-v-axis"></span>
			<span class="right-h-guide g1"></span>
			<span class="right-h-guide g2"></span>
			<span class="right-h-guide g3"></span>
			<span class="right-index idx1">01</span>
			<span class="right-index idx2">02</span>
			<span class="right-index idx3">03</span>
		</div>
	</div>

	<div class="modes-inner">
		<div class="features-header-bar">
			<h2 class="features-bar-title">
				<span>Features</span>
				<enhanced:img
					src={kommaFeaturesGraphic}
					alt=""
					aria-hidden="true"
					sizes="100px"
					loading="lazy"
					class="features-inline-graphic"
				/>
			</h2>
		</div>

		<!-- Row 1: Voice Typing (Text Left, Gmail + Komma HUD Mockup Right) -->
		<div class="feature-row tint-blue">
			<div class="feature-copy">
				<h2 class="feature-heading">Voice typing</h2>
				<p class="feature-desc">
					Hold your shortcut anywhere on your computer to dictate directly into any app.
					When no text field is focused, Komma copies it straight to your clipboard with
					instant access to recent history.
				</p>
			</div>

			<div class="feature-visual">
				<div class="komma-scope gmail-card">
					<!-- Gmail Compose Titlebar -->
					<div class="gmail-topbar">
						<span class="gmail-title">{showDictated ? 'Draft saved' : 'New Message'}</span>
						<div class="gmail-win-icons" aria-hidden="true">
							<svg width="11" height="11" viewBox="0 0 12 12">
								<path d="M2 9.5h8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
							</svg>
							<svg width="11" height="11" viewBox="0 0 12 12">
								<path
									d="M2.5 9.5L9.5 2.5M6.2 2.5h3.3v3.3M5.8 9.5H2.5V6.2"
									fill="none"
									stroke="currentColor"
									stroke-width="1.2"
									stroke-linecap="round"
									stroke-linejoin="round"
								/>
							</svg>
							<svg width="11" height="11" viewBox="0 0 12 12">
								<path
									d="M2.5 2.5l7 7M9.5 2.5l-7 7"
									stroke="currentColor"
									stroke-width="1.3"
									stroke-linecap="round"
								/>
							</svg>
						</div>
					</div>

					<!-- Gmail To Row -->
					<div class="gmail-field-row">
						<span class="gmail-field-label">To</span>
						<div class="gmail-chip">
							<span class="gmail-avatar" aria-hidden="true">M</span>
							<span class="gmail-chip-name">Maya Chen</span>
							<span class="gmail-chip-x" aria-hidden="true">
								<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
									<path d="M0 0h24v24H0z" fill="none" />
									<path
										fill="currentColor"
										d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12z"
									/>
								</svg>
							</span>
						</div>
						<span class="gmail-cc">Cc Bcc</span>
					</div>

					<!-- Gmail Subject Row -->
					<div class="gmail-field-row gmail-subject-row">
						<span class="gmail-subject-text">Q3 Hardware Timeline</span>
					</div>

					<!-- Gmail Compose Body -->
					<div class="gmail-body">
						<span class="gmail-salutation">Hi Maya,</span>
						<div class="gmail-body-line">
							{#if showDictated}
								<span class="vt-pasted-text">{activeBodyText}</span>
							{/if}
							<span class="vt-caret" aria-hidden="true"></span>
						</div>
					</div>

					<!-- Gmail Bottom Action Bar (Send + minimal controls) -->
					<div class="gmail-footer" aria-hidden="true">
						<div class="gmail-footer-left">
							<div class="gmail-send-pill">
								<span class="gmail-send-label">Send</span>
								<span class="gmail-send-caret">
									<svg width="9" height="9" viewBox="0 0 12 12">
										<path d="M3 4.5l3 3 3-3" fill="currentColor" />
									</svg>
								</span>
							</div>
							<span class="gmail-tool-icon">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
									<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
								</svg>
							</span>
							<span class="gmail-tool-icon">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
									<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
									<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
								</svg>
							</span>
						</div>
						<span class="gmail-tool-icon gmail-trash-icon">
							<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
								<path d="M0 0h24v24H0z" fill="none" />
								<path
									fill="currentColor"
									d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6zM8 9h8v10H8zm7.5-5l-1-1h-5l-1 1H5v2h14V4z"
								/>
							</svg>
						</span>
					</div>

					<!-- Authentic Komma Voice Typing HUD Stack (History Card + Bottom Pill) -->
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						class="vt-hud-stack"
						onmouseenter={() => (hudHovered = true)}
						onmouseleave={() => (hudHovered = false)}
					>
						{#if historyOpen}
							<div class="hud-history-card" role="menu" aria-label="Voice typing history">
								{#each INITIAL_VOICE_HISTORY as entry, idx (entry.id)}
									{#if idx > 0}
										<div class="hud-hist-div-wrap" aria-hidden="true">
											<span
												class="hud-hist-div"
												style="opacity: {historyRowStrength(idx, INITIAL_VOICE_HISTORY.length)};"
											></span>
										</div>
									{/if}
									<button
										type="button"
										role="menuitem"
										class={[
											'hud-hist-row',
											{
												first: idx === 0,
												last: idx === INITIAL_VOICE_HISTORY.length - 1
											}
										]}
										style="--row-strength: {historyRowStrength(idx, INITIAL_VOICE_HISTORY.length)};"
										onclick={() => selectHistoryItem(entry)}
									>
										<span class="hud-hist-text-wrap">
											<span class="hud-hist-text">{entry.text}</span>
											<span class="hud-hist-right-fade" aria-hidden="true"></span>
										</span>
										<span class="hud-hist-time">{entry.timeAgo}</span>
									</button>
								{/each}
							</div>
						{/if}

						{#if hudPhase === 'pasted' || hudPhase === 'copied' || historyOpen}
							<div class="komma-hud-pill pasted-pill" aria-live="polite">
								<span
									class={['hud-svg', hudPhase === 'copied' ? 'icon-13' : 'icon-14']}
									aria-hidden="true"
								>
									{@html hudPhase === 'copied' ? ICON_HUD_CHECK : ICON_HUD_PASTE}
								</span>
								<span class="hud-label">{hudPhase === 'copied' ? 'Copied' : 'Pasted'}</span>
								<button
									type="button"
									class={['hud-hist-btn', { active: historyOpen }]}
									aria-label="Toggle voice typing history"
									aria-expanded={historyOpen}
									onclick={toggleHistory}
								>
									<span class="hud-svg icon-13" aria-hidden="true">{@html ICON_HUD_HISTORY}</span>
								</button>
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
		</div>

		<div class="modes-divider" aria-hidden="true"></div>

		<!-- Row 2: Live Speaker Diarization (Text Left, Live Transcript Card Right) -->
		<div class="feature-row tint-green">
			<div class="feature-copy">
				<h2 class="feature-heading">Live speaker diarization</h2>
				<p class="feature-desc">
					Record any conversation with no bots joining your calls. Komma transcribes in
					real time and separates every speaker automatically on-device.
				</p>
			</div>

			<div class="feature-visual">
				<div class="komma-scope tr-card">
					<div class="tr-fade top" aria-hidden="true"></div>
					<div
						bind:this={feedScrollEl}
						class={['tr-scroll', { fading: transcriptFading }]}
						aria-label="Live diarized transcript preview"
					>
						<div class="tr-feed">
							{#each renderedBubbles as bubble, bIdx (bubble.id)}
								<div class={['tr-turn', { grouped: !bubble.showHeader, first: bIdx === 0 }]}>
									{#if bubble.showHeader}
										<div
											class={[
												'tr-turn-speaker',
												bubble.identified ? bubble.accent : 'unknown'
											]}
										>
											{#if bubble.identified}
												<span class="tr-sp-icon" aria-hidden="true">
													{@html speakerSvg(bubble.avatar)}
												</span>
												<span>{bubble.speaker}</span>
											{:else}
												<span>Unknown speaker</span>
											{/if}
										</div>
									{/if}

									<div
										class={[
											'tr-bubble',
											bubble.identified ? bubble.accent : 'unknown',
											{ streaming: bubble.streaming }
										]}
									>
										<span class="tr-bubble-flow">
											{#each bubble.visibleWords as word, wIdx (wIdx)}
												<span class="tr-word">{word}</span>
											{/each}
											{#if bubble.streaming}
												<span class="tr-ellipsis" aria-hidden="true">
													<span class="tr-dot" style="--dot-i: 0;"></span>
													<span class="tr-dot" style="--dot-i: 1;"></span>
													<span class="tr-dot" style="--dot-i: 2;"></span>
												</span>
											{/if}
										</span>
									</div>
								</div>
							{/each}
						</div>
					</div>
					<div class="tr-fade bottom" aria-hidden="true"></div>
				</div>
			</div>
		</div>

		<div class="modes-divider" aria-hidden="true"></div>

		<!-- Row 3: Calendar & Event Sync (Text Left, Komma Event Popover + Animated Bezier Calendar Sync Right) -->
		<div class="feature-row tint-pink">
			<div class="feature-copy">
				<h2 class="feature-heading">Calendar sync</h2>
				<p class="feature-desc">
					Schedule events right inside any note with natural language like Dec 31 2-5:15PM.
					Sync calendar feeds into Komma or export events cleanly to Google Calendar, Apple
					Calendar, and Outlook.
				</p>
			</div>

			<div class="feature-visual">
				<div class="cal-sync-stage">
					<!-- Authentic Komma Day-Timeline Event Popover -->
					<div class="komma-scope cal-popover" aria-label="Komma event scheduling popover">
						<div class="ep-top">
							<div class="ep-input-box">
								<span class="ep-input-text">Dec 31 2:00 - 5:15PM</span>
								<span class="ep-caret" aria-hidden="true"></span>
								<span class="ep-clear-icon" aria-hidden="true">{@html ICON_EP_CLEAR}</span>
							</div>

							<div class="ep-date-nav">
								<span class="ep-nav-btn muted" aria-hidden="true">{@html ICON_EP_DCHEV_L}</span>
								<span class="ep-nav-btn" aria-hidden="true">{@html ICON_EP_CHEV_L}</span>
								<span class="ep-date-label">Thu, Dec 31</span>
								<span class="ep-nav-btn" aria-hidden="true">{@html ICON_EP_CHEV_R}</span>
								<span class="ep-nav-btn muted" aria-hidden="true">{@html ICON_EP_DCHEV_R}</span>
							</div>
						</div>

						<div class="ep-timeline">
							<div class="ep-fade top" aria-hidden="true"></div>
							<div class="ep-hours" aria-hidden="true">
								{#each ['1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM'] as hr (hr)}
									<div class="ep-hour-row">
										<span class="ep-hour-label">{hr}</span>
										<span class="ep-hour-line"></span>
									</div>
								{/each}
							</div>

							<!-- Active folder-tinted event block (2:00 PM - 5:15 PM) -->
							<div class="ep-event-block">
								<span class="ep-event-title">Ski Training</span>
								<span class="ep-event-time">2:00PM - 5:15PM</span>
							</div>
							<div class="ep-fade bottom" aria-hidden="true"></div>
						</div>

						<div class="ep-footer" aria-hidden="true">
							<span class="ep-foot-btn">
								<span class="ep-foot-icon">{@html ICON_EP_EXPORT}</span>
								Export .ics
							</span>
							<span class="ep-foot-btn">
								<span class="ep-foot-icon">{@html ICON_EP_EXT}</span>
								Google Cal
							</span>
						</div>
					</div>

					<!-- Shimmering Cubic Bezier Sync Connectors -->
					<svg
						class="cal-beziers"
						viewBox="0 0 220 332"
						preserveAspectRatio="none"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
						aria-hidden="true"
					>
						<defs>
							<linearGradient
								id="cal-shimmer-grad"
								gradientUnits="userSpaceOnUse"
								x1="0"
								y1="0"
								x2="220"
								y2="0"
							>
								<stop offset="0%" stop-color="var(--cal-sync-pink)" stop-opacity="0.18" />
								<stop offset="50%" stop-color="var(--cal-sync-pink)" stop-opacity="0.95" />
								<stop offset="100%" stop-color="var(--cal-sync-pink)" stop-opacity="0.18" />
							</linearGradient>
						</defs>

						<!-- Base guide curves -->
						<path class="cal-curve-base" d="M 0 166 C 106 166, 114 34, 220 34" />
						<path class="cal-curve-base" d="M 0 166 C 80 166, 140 166, 220 166" />
						<path class="cal-curve-base" d="M 0 166 C 106 166, 114 298, 220 298" />

						<!-- Animated shimmer pulses traveling along all 3 curves -->
						<path class="cal-curve-shimmer s1" d="M 0 166 C 106 166, 114 34, 220 34" />
						<path class="cal-curve-shimmer s2" d="M 0 166 C 80 166, 140 166, 220 166" />
						<path class="cal-curve-shimmer s3" d="M 0 166 C 106 166, 114 298, 220 298" />
					</svg>

					<!-- Connected Calendar Target Tiles -->
					<div class="cal-targets" aria-label="Supported calendars">
						<!-- Google Calendar -->
						<div class="cal-tile" title="Google Calendar">
							<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
								<rect x="3" y="3" width="18" height="18" rx="3" fill="#FFFFFF" />
								<path d="M16 3h2a3 3 0 0 1 3 3v2h-5V3z" fill="#1967D2" />
								<path d="M8 3h8v5H8V3z" fill="#4285F4" />
								<path d="M3 6a3 3 0 0 1 3-3h2v5H3V6z" fill="#1A73E8" />
								<path d="M16 8h5v8h-5V8z" fill="#FBBC04" />
								<path d="M3 8h5v8H3V8z" fill="#4285F4" />
								<path d="M3 16h5v5H6a3 3 0 0 1-3-3v-2z" fill="#188038" />
								<path d="M8 16h8v5H8v-5z" fill="#34A853" />
								<path d="M16 16h5l-5 5v-5z" fill="#EA4335" />
								<rect x="6.5" y="6.5" width="11" height="11" rx="1" fill="#FFFFFF" />
								<text
									x="12"
									y="14.6"
									text-anchor="middle"
									font-family="system-ui, sans-serif"
									font-size="8.2"
									font-weight="700"
									fill="#4285F4"
								>
									31
								</text>
							</svg>
						</div>

						<!-- Apple Calendar -->
						<div class="cal-tile" title="Apple Calendar">
							<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
								<rect x="3" y="3" width="18" height="18" rx="4" fill="#FFFFFF" stroke="#E5E5EA" stroke-width="0.8" />
								<path d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2.2H3V7z" fill="#FF3B30" />
								<text
									x="12"
									y="7.6"
									text-anchor="middle"
									font-family="system-ui, sans-serif"
									font-size="4.4"
									font-weight="700"
									fill="#FFFFFF"
									letter-spacing="0.4"
								>
									DEC
								</text>
								<text
									x="12"
									y="17.8"
									text-anchor="middle"
									font-family="system-ui, sans-serif"
									font-size="9.5"
									font-weight="600"
									fill="#1C1C1E"
								>
									31
								</text>
							</svg>
						</div>

						<!-- Outlook Calendar -->
						<div class="cal-tile" title="Outlook Calendar">
							<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
								<rect x="5" y="4" width="16" height="16" rx="2.5" fill="#0364B8" />
								<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h11A2.5 2.5 0 0 1 21 6.5V9H5V6.5z" fill="#28A8EA" />
								<rect x="11" y="10.5" width="3.5" height="3.2" rx="0.6" fill="#50D9FF" />
								<rect x="15.5" y="10.5" width="3.5" height="3.2" rx="0.6" fill="#28A8EA" />
								<rect x="11" y="14.7" width="3.5" height="3.2" rx="0.6" fill="#28A8EA" />
								<rect x="15.5" y="14.7" width="3.5" height="3.2" rx="0.6" fill="#1490DF" />
								<rect x="2.5" y="8" width="10" height="10" rx="2" fill="#0078D4" />
								<circle cx="7.5" cy="13" r="2.7" fill="none" stroke="#FFFFFF" stroke-width="1.6" />
							</svg>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.modes-section {
		position: relative;
		width: 100%;
		padding: 0;
		overflow: clip;
		scroll-margin-top: 69px;
	}

	/* Precision hairline technical drafting layer (1:1 non-scaling at every zoom level) */
	.drafting-layer {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 0;
		color: var(--rail-color);
	}

	.margin-col {
		position: absolute;
		top: 0;
		bottom: 0;
		width: max(0px, calc((100% - var(--rail-width)) / 2));
		overflow: hidden;
	}

	.margin-left {
		left: 0;
	}

	.margin-right {
		right: 0;
	}

	.left-diag-grid {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 220px;
		clip-path: polygon(0 0, 100% 0, 0 100%);
		background-image:
			linear-gradient(to right, var(--hatch-color) 1px, transparent 1px),
			linear-gradient(to bottom, var(--hatch-color) 1px, transparent 1px);
		background-size: 18px 18px;
	}

	.ruler-svg {
		position: absolute;
		top: 0;
		right: 0;
		display: block;
	}

	.left-lower-arc {
		position: absolute;
		bottom: 0;
		right: 0;
		display: block;
	}

	.left-h-guide {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 186px;
		height: 1px;
		background-color: var(--rail-color);
		opacity: 0.42;
	}

	.arcs-svg {
		position: absolute;
		top: 0;
		left: 0;
		display: block;
	}

	.right-lower-arc {
		position: absolute;
		bottom: 0;
		left: 0;
		display: block;
	}

	.right-v-axis {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 124px;
		width: 1px;
		background-color: var(--rail-color);
		opacity: 0.48;
	}

	.right-h-guide {
		position: absolute;
		left: 0;
		right: 0;
		height: 1px;
		background-color: var(--rail-color);
		opacity: 0.42;
	}

	.right-h-guide.g1 {
		top: 150px;
	}

	.right-h-guide.g2 {
		top: 610px;
	}

	.right-h-guide.g3 {
		bottom: 230px;
	}

	.right-index {
		position: absolute;
		left: 131px;
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
		font-size: 9.5px;
		line-height: 1;
		letter-spacing: 0.06em;
		color: var(--text-faint);
	}

	.right-index.idx1 {
		top: 136px;
	}

	.right-index.idx2 {
		top: 596px;
	}

	.right-index.idx3 {
		bottom: 236px;
	}

	.draft-mono {
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
		font-size: 9.5px;
		letter-spacing: 0.05em;
		fill: var(--text-faint);
	}

	.modes-inner {
		position: relative;
		z-index: 1;
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: 0;
		display: flex;
		flex-direction: column;
	}

	.features-header-bar {
		padding: clamp(38px, 5.6vh, 56px) clamp(16px, 3vw, 32px) clamp(22px, 3.2vh, 32px);
		background-color: var(--bg-secondary);
		border-bottom: 1px solid var(--border-subtle);
		text-align: center;
	}

	.features-bar-title {
		margin: 0;
		font-family: var(--font-serif);
		font-style: italic;
		font-size: clamp(2.35rem, 4.8vw, 3.35rem);
		font-weight: 400;
		letter-spacing: -0.035em;
		line-height: 1.05;
		color: var(--text-primary);
		display: inline-flex;
		align-items: flex-end;
		justify-content: center;
		gap: 0.04em;
	}

	.features-inline-graphic {
		height: 2.05em;
		width: auto;
		display: inline-block;
		margin: -0.78em -0.18em -0.18em -0.1em;
		transform: translateY(calc(-0.08em + 1px));
		user-select: none;
		pointer-events: none;
	}

	.modes-divider {
		width: 100%;
		height: 1px;
		background-color: var(--border-subtle);
	}

	.feature-row {
		position: relative;
		z-index: 1;
		overflow: hidden;
		padding: clamp(44px, 6.5vh, 72px) clamp(16px, 3vw, 32px);
		display: grid;
		grid-template-columns: minmax(0, 0.78fr) minmax(0, 1.22fr);
		align-items: center;
		gap: clamp(28px, 4.5vw, 64px);
	}

	/* Extra tactile paper grain inside each tinted feature box */
	.feature-row::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 0;
		pointer-events: none;
		opacity: 0.095;
		mix-blend-mode: var(--grain-blend);
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");
		background-repeat: repeat;
		background-size: 160px 160px;
	}

	/* Faint organically-masked drafting grid texture unique to each tinted box */
	.feature-row::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 0;
		pointer-events: none;
		background-image:
			linear-gradient(to right, var(--hatch-color) 1px, transparent 1px),
			linear-gradient(to bottom, var(--hatch-color) 1px, transparent 1px);
	}

	.feature-row.tint-blue::after {
		background-size: 24px 24px;
		opacity: 0.85;
		-webkit-mask-image: radial-gradient(ellipse 64% 78% at 0% 0%, #000 0%, transparent 78%);
		mask-image: radial-gradient(ellipse 64% 78% at 0% 0%, #000 0%, transparent 78%);
	}

	.feature-row.tint-green::after {
		background-size: 20px 20px;
		opacity: 0.85;
		-webkit-mask-image: radial-gradient(ellipse 62% 80% at 0% 100%, #000 0%, transparent 76%);
		mask-image: radial-gradient(ellipse 62% 80% at 0% 100%, #000 0%, transparent 76%);
	}

	.feature-row.tint-pink::after {
		background-size: 22px 22px;
		opacity: 0.85;
		-webkit-mask-image: radial-gradient(ellipse 66% 78% at 100% 0%, #000 0%, transparent 78%);
		mask-image: radial-gradient(ellipse 66% 78% at 100% 0%, #000 0%, transparent 78%);
	}

	.feature-copy,
	.feature-visual {
		position: relative;
		z-index: 1;
	}

	.feature-row.tint-blue {
		background-color: color-mix(in srgb, #9fd2ed 11%, transparent);
	}

	.feature-row.tint-green {
		background-color: color-mix(in srgb, #b9d399 13%, transparent);
	}

	.feature-row.tint-pink {
		background-color: color-mix(in srgb, #dd88c1 10%, transparent);
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .feature-row.tint-blue {
			background-color: color-mix(in srgb, #7ab7d9 7%, transparent);
		}

		:global(:root:not([data-theme='light'])) .feature-row.tint-green {
			background-color: color-mix(in srgb, #89bc62 7%, transparent);
		}

		:global(:root:not([data-theme='light'])) .feature-row.tint-pink {
			background-color: color-mix(in srgb, #e89dcf 7%, transparent);
		}
	}

	:global(:root[data-theme='dark']) .feature-row.tint-blue {
		background-color: color-mix(in srgb, #7ab7d9 7%, transparent);
	}

	:global(:root[data-theme='dark']) .feature-row.tint-green {
		background-color: color-mix(in srgb, #89bc62 7%, transparent);
	}

	:global(:root[data-theme='dark']) .feature-row.tint-pink {
		background-color: color-mix(in srgb, #e89dcf 7%, transparent);
	}

	.feature-copy {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 10px;
	}

	.feature-heading {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.45rem, 2.3vw, 1.9rem);
		font-weight: 400;
		letter-spacing: -0.03em;
		line-height: 1.15;
		color: var(--text-primary);
	}

	.feature-desc {
		margin: 0;
		font-family: var(--font-sans);
		font-size: clamp(0.84rem, 0.78rem + 0.2vw, 0.9375rem);
		font-weight: 450;
		line-height: 1.58;
		color: var(--text-secondary);
		max-width: 38ch;
	}

	.feature-visual {
		min-width: 0;
	}

	/* Shared Komma color.rs Light/Dark token scope (single flat card, no nested containers) */
	.komma-scope {
		--k-font-ui: 'Geist Variable', system-ui, -apple-system, sans-serif;
		--k-sunken: #f3f2ec;
		--k-canvas: #f8f7f2;
		--k-elevated: #ffffff;
		--k-border-subtle: #eae8df;
		--k-border: #dfddd3;
		--k-text-primary: #1e1d19;
		--k-text-secondary: #636159;
		--k-text-muted: #86847b;
		--k-accent: #5798d7;
		--hud-border: rgba(0, 0, 0, 0.14);

		--sp-slate-bg: #dce7f0;
		--sp-slate-text: #526d85;

		--sp-olive-bg: #e4e7d1;
		--sp-olive-text: #757c5a;

		--sp-apricot-bg: #f2e5d7;
		--sp-apricot-text: #876447;

		--sp-unknown-bg: #efede6;
		--sp-unknown-text: #41403c;
		--sp-unknown-muted: #a7a5a0;

		font-family: var(--k-font-ui);
		position: relative;
		height: 320px;
		border-radius: 16px;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border);
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .komma-scope {
			--k-sunken: #201f1d;
			--k-canvas: #282724;
			--k-elevated: #302f2b;
			--k-border-subtle: #3d3b37;
			--k-border: #474540;
			--k-text-primary: #e8e3d9;
			--k-text-secondary: #a8a399;
			--k-text-muted: #858178;
			--hud-border: rgba(255, 255, 255, 0.14);

			--sp-slate-bg: #243442;
			--sp-slate-text: #baccdb;

			--sp-olive-bg: #393d25;
			--sp-olive-text: #c8cbb0;

			--sp-apricot-bg: #423223;
			--sp-apricot-text: #dbc9b8;

			--sp-unknown-bg: #363636;
			--sp-unknown-text: #d6d5d2;
			--sp-unknown-muted: #838079;
		}
	}

	:global(:root[data-theme='dark']) .komma-scope {
		--k-sunken: #201f1d;
		--k-canvas: #282724;
		--k-elevated: #302f2b;
		--k-border-subtle: #3d3b37;
		--k-border: #474540;
		--k-text-primary: #e8e3d9;
		--k-text-secondary: #a8a399;
		--k-text-muted: #858178;
		--hud-border: rgba(255, 255, 255, 0.14);

		--sp-slate-bg: #243442;
		--sp-slate-text: #baccdb;

		--sp-olive-bg: #393d25;
		--sp-olive-text: #c8cbb0;

		--sp-apricot-bg: #423223;
		--sp-apricot-text: #dbc9b8;

		--sp-unknown-bg: #363636;
		--sp-unknown-text: #d6d5d2;
		--sp-unknown-muted: #838079;
	}

	/* Left Card: Authentic Gmail Compose UI (neutral elevated surface, no blue tint) */
	.gmail-card {
		--gm-border: var(--border-subtle);
		--gm-text: var(--text-primary);
		--gm-muted: var(--text-muted);
		--gm-chip-border: var(--border-default);

		background-color: var(--bg-elevated);
		font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
	}

	.gmail-topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 36px;
		padding: 0 14px;
		background-color: var(--bg-secondary);
		flex-shrink: 0;
	}

	.gmail-title {
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--gm-text);
	}

	.gmail-win-icons {
		display: inline-flex;
		align-items: center;
		gap: 11px;
		color: var(--gm-muted);
	}

	.gmail-field-row {
		display: flex;
		align-items: center;
		gap: 8px;
		height: 36px;
		margin: 0 14px;
		border-bottom: 1px solid var(--gm-border);
		flex-shrink: 0;
	}

	.gmail-field-label {
		font-size: 0.8125rem;
		color: var(--gm-muted);
	}

	.gmail-chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 24px;
		padding: 0 6px 0 2px;
		border-radius: 999px;
		border: 1px solid var(--gm-chip-border);
		font-size: 0.78rem;
		color: var(--gm-text);
	}

	.gmail-avatar {
		width: 18px;
		height: 18px;
		border-radius: 999px;
		background-color: #7c675b;
		color: #ffffff;
		font-size: 0.6875rem;
		font-weight: 500;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.gmail-chip-name {
		font-weight: 450;
		line-height: 1;
	}

	.gmail-chip-x {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 14px;
		height: 14px;
		font-size: 13px;
		line-height: 1;
		color: var(--gm-muted);
		flex-shrink: 0;
	}

	.gmail-cc {
		margin-left: auto;
		font-size: 0.78rem;
		color: var(--gm-muted);
		letter-spacing: 0.01em;
	}

	.gmail-subject-row {
		height: 34px;
	}

	.gmail-subject-text {
		font-size: 0.8125rem;
		color: var(--gm-text);
	}

	.gmail-body {
		flex: 1;
		min-height: 0;
		padding: 12px 14px 54px;
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 0.8125rem;
		line-height: 1.55;
		color: var(--gm-text);
	}

	.gmail-salutation {
		color: var(--gm-text);
	}

	.gmail-body-line {
		color: var(--gm-text);
	}

	.vt-pasted-text {
		color: var(--gm-text);
		animation: paste-in 220ms ease both;
	}

	.vt-caret {
		display: inline-block;
		width: 1.5px;
		height: 1.05em;
		margin-left: 1px;
		vertical-align: -0.15em;
		background-color: var(--gm-text);
		animation: caret-blink 1.05s steps(2, start) infinite;
	}

	.gmail-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 14px 12px;
		flex-shrink: 0;
	}

	.gmail-footer-left {
		display: inline-flex;
		align-items: center;
		gap: 12px;
	}

	.gmail-send-pill {
		display: inline-flex;
		align-items: center;
		height: 30px;
		border-radius: 999px;
		background-color: var(--text-secondary);
		color: var(--bg-primary);
		font-size: 0.78rem;
		font-weight: 500;
		overflow: hidden;
	}

	.gmail-send-label {
		padding: 0 14px;
	}

	.gmail-send-caret {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		padding: 0 9px 0 7px;
		border-left: 1px solid color-mix(in srgb, var(--bg-primary) 26%, transparent);
	}

	.gmail-tool-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--gm-muted);
	}

	.gmail-trash-icon {
		font-size: 16px;
	}

	@keyframes paste-in {
		from {
			opacity: 0;
			background-color: color-mix(in srgb, var(--k-accent) 22%, transparent);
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

	/* Authentic Komma Voice Typing HUD Stack (voice_typing_hud.rs) */
	.vt-hud-stack {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 12px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		z-index: 12;
		pointer-events: none;
		font-family: var(--k-font-ui);
	}

	.hud-history-card {
		pointer-events: auto;
		width: min(256px, calc(100% - 28px));
		border-radius: 12px;
		background-color: var(--k-elevated);
		border: 1px solid var(--hud-border);
		overflow: hidden;
		display: flex;
		flex-direction: column;
		animation: hud-pop 170ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.hud-hist-div-wrap {
		padding: 0 10px;
		height: 1px;
		flex-shrink: 0;
		display: flex;
	}

	.hud-hist-div {
		width: 100%;
		height: 1px;
		background-color: var(--k-border);
	}

	.hud-hist-row {
		--row-bg: var(--k-elevated);
		width: 100%;
		height: 31px;
		padding: 0 10px;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		text-align: left;
		background-color: var(--row-bg);
		transition: background-color 130ms ease;
	}

	.hud-hist-row.first {
		border-radius: 11px 11px 0 0;
	}

	.hud-hist-row.last {
		border-radius: 0 0 11px 11px;
	}

	.hud-hist-row:hover {
		--row-bg: var(--k-canvas);
	}

	.hud-hist-text-wrap {
		position: relative;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		display: block;
	}

	.hud-hist-text {
		display: block;
		width: 100%;
		overflow: hidden;
		white-space: nowrap;
		font-size: 12.5px;
		font-weight: 400;
		line-height: 17px;
		color: var(--k-text-primary);
		opacity: var(--row-strength);
		transition: opacity 130ms ease;
	}

	.hud-hist-row.last .hud-hist-text {
		font-weight: 500;
	}

	.hud-hist-row:hover .hud-hist-text {
		opacity: 1;
	}

	.hud-hist-right-fade {
		position: absolute;
		top: 0;
		bottom: 0;
		right: 0;
		width: 30px;
		pointer-events: none;
		background: linear-gradient(90deg, transparent 0%, var(--row-bg) 100%);
	}

	.hud-hist-time {
		width: 50px;
		flex-shrink: 0;
		text-align: right;
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
		font-size: 10.5px;
		color: var(--k-text-muted);
		opacity: var(--row-strength);
		transition: opacity 130ms ease;
	}

	.hud-hist-row:hover .hud-hist-time {
		opacity: 0.9;
	}

	.komma-hud-pill {
		pointer-events: auto;
		height: 30px;
		border-radius: 12px;
		background-color: var(--k-elevated);
		border: 1px solid var(--hud-border);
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
		transition:
			background-color 140ms ease,
			color 140ms ease;
	}

	.hud-hist-btn:hover,
	.hud-hist-btn.active {
		background-color: var(--k-sunken);
		color: var(--k-text-primary);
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

	/* Right Card: Clean Komma Transcript Card (bg-secondary, scrollable, top/bottom fades, borderless bubbles) */
	.tr-card {
		background-color: var(--bg-secondary);
	}

	.tr-fade {
		position: absolute;
		left: 0;
		right: 0;
		height: 36px;
		pointer-events: none;
		z-index: 4;
	}

	.tr-fade.top {
		top: 0;
		background: linear-gradient(to bottom, var(--bg-secondary) 12%, transparent 100%);
	}

	.tr-fade.bottom {
		bottom: 0;
		background: linear-gradient(to top, var(--bg-secondary) 12%, transparent 100%);
	}

	.tr-scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		scrollbar-width: none;
		-ms-overflow-style: none;
		transition: opacity 520ms ease;
	}

	.tr-scroll::-webkit-scrollbar {
		display: none;
	}

	.tr-scroll.fading {
		opacity: 0;
	}

	.tr-feed {
		padding: 26px 18px 34px;
		display: flex;
		flex-direction: column;
	}

	.tr-turn {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 5px;
		margin-top: 14px;
		animation: turn-slide-in 260ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.tr-turn.first {
		margin-top: 0;
	}

	.tr-turn.grouped {
		margin-top: 6px;
	}

	@keyframes turn-slide-in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.tr-turn-speaker {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 12.5px;
		font-weight: 500;
		line-height: 1.25;
		padding-left: 2px;
		transition: color 320ms ease;
	}

	.tr-turn-speaker.unknown {
		color: var(--sp-unknown-muted);
	}

	.tr-turn-speaker.slate {
		color: var(--sp-slate-text);
	}

	.tr-turn-speaker.olive {
		color: var(--sp-olive-text);
	}

	.tr-turn-speaker.apricot {
		color: var(--sp-apricot-text);
	}

	.tr-sp-icon {
		display: inline-flex;
		font-size: 13px;
		animation: sp-pop 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.tr-sp-icon :global(svg) {
		width: 1em;
		height: 1em;
		display: block;
	}

	@keyframes sp-pop {
		from {
			opacity: 0;
			transform: scale(0.75);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}

	/* Borderless Komma transcript bubbles matching transcript_card.rs & KommaMockup.svelte */
	.tr-bubble {
		display: inline-flex;
		align-items: center;
		max-width: 92%;
		padding: 7px 12px;
		border-radius: 10px;
		border: none;
		font-size: 13.5px;
		line-height: 1.48;
		transition:
			background-color 360ms ease,
			color 360ms ease;
	}

	.tr-bubble.unknown {
		background-color: var(--sp-unknown-bg);
		color: var(--sp-unknown-text);
	}

	.tr-bubble.slate {
		background-color: var(--sp-slate-bg);
		color: var(--sp-slate-text);
	}

	.tr-bubble.olive {
		background-color: var(--sp-olive-bg);
		color: var(--sp-olive-text);
	}

	.tr-bubble.apricot {
		background-color: var(--sp-apricot-bg);
		color: var(--sp-apricot-text);
	}

	.tr-bubble-flow {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: 4px;
		row-gap: 1px;
	}

	.tr-word {
		animation: word-in 210ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	@keyframes word-in {
		from {
			opacity: 0;
			transform: translateX(-3px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}

	/* Exact 3-dot ellipsis loader from transcript_card.rs */
	.tr-ellipsis {
		display: inline-flex;
		align-items: center;
		gap: 3.5px;
		height: 18px;
		padding-left: 2px;
	}

	.tr-dot {
		width: 4.5px;
		height: 4.5px;
		border-radius: 99px;
		background-color: currentColor;
		animation: tr-dot-pulse 0.8s ease-in-out infinite;
		animation-delay: calc(var(--dot-i) * 0.22s);
	}

	@keyframes tr-dot-pulse {
		0%,
		100% {
			opacity: 0.16;
		}
		50% {
			opacity: 0.92;
		}
	}

	@media (max-width: 860px) {
		.feature-row {
			grid-template-columns: 1fr;
			gap: 20px;
		}
	}

	/* Row 3: Calendar Event Popover + Shimmering Bezier Sync Graphic */
	.cal-sync-stage {
		--cal-sync-pink: #dd88c1;
		display: flex;
		align-items: center;
		width: 100%;
		min-width: 0;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .cal-sync-stage {
			--cal-sync-pink: #e89dcf;
		}
	}

	:global(:root[data-theme='dark']) .cal-sync-stage {
		--cal-sync-pink: #e89dcf;
	}

	.cal-popover {
		flex: 0 0 248px;
		width: 248px;
		height: 332px;
		border-radius: 14px;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border);
		display: flex;
		flex-direction: column;
	}

	.ep-top {
		padding: 10px 10px 8px;
		display: flex;
		flex-direction: column;
		gap: 7px;
		flex-shrink: 0;
	}

	.ep-input-box {
		height: 30px;
		padding: 0 8px 0 10px;
		border-radius: 9px;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border);
		display: flex;
		align-items: center;
		gap: 2px;
	}

	.ep-input-text {
		font-size: 12px;
		font-weight: 450;
		color: var(--k-text-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ep-caret {
		width: 1.5px;
		height: 13px;
		background-color: var(--k-text-primary);
		animation: caret-blink 1.05s steps(2, start) infinite;
		flex-shrink: 0;
	}

	.ep-clear-icon {
		margin-left: auto;
		display: inline-flex;
		font-size: 13px;
		color: var(--k-text-muted);
		flex-shrink: 0;
	}

	.ep-clear-icon :global(svg),
	.ep-nav-btn :global(svg),
	.ep-foot-icon :global(svg) {
		width: 1em;
		height: 1em;
		display: block;
	}

	.ep-date-nav {
		height: 28px;
		padding: 0 6px;
		border-radius: 9px;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border-subtle);
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.ep-nav-btn {
		width: 24px;
		height: 24px;
		border-radius: 6px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 15px;
		color: var(--k-text-secondary);
		flex-shrink: 0;
	}

	.ep-nav-btn.muted {
		color: var(--k-text-muted);
		opacity: 0.65;
	}

	.ep-date-label {
		flex: 1;
		text-align: center;
		font-size: 12.5px;
		font-weight: 500;
		color: var(--k-text-primary);
		white-space: nowrap;
	}

	.ep-timeline {
		position: relative;
		flex: 1;
		min-height: 0;
		padding: 4px 10px 6px;
		overflow: hidden;
	}

	.ep-fade {
		position: absolute;
		left: 0;
		right: 0;
		height: 24px;
		pointer-events: none;
		z-index: 4;
	}

	.ep-fade.top {
		top: 0;
		background: linear-gradient(to bottom, var(--k-canvas) 10%, transparent 100%);
	}

	.ep-fade.bottom {
		bottom: 0;
		background: linear-gradient(to top, var(--k-canvas) 10%, transparent 100%);
	}

	.ep-hours {
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.ep-hour-row {
		display: flex;
		align-items: center;
		gap: 8px;
		height: 30px;
	}

	.ep-hour-label {
		width: 30px;
		text-align: right;
		font-size: 10.5px;
		color: var(--k-text-muted);
		flex-shrink: 0;
	}

	.ep-hour-line {
		flex: 1;
		height: 1px;
		background-color: var(--k-border-subtle);
	}

	/* Exact Pink (#DD88C1 light / #E89DCF dark) time_block_color formula from Komma theme.rs */
	.ep-event-block {
		position: absolute;
		top: 49px;
		left: 48px;
		right: 12px;
		height: 108px;
		border-radius: 8px;
		padding: 7px 9px;
		background-color: color-mix(in srgb, #dd88c1 50%, #efece4);
		border: 2px solid color-mix(in srgb, #1e1d19 15%, #dd88c1);
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.ep-event-title {
		font-size: 12px;
		font-weight: 600;
		line-height: 1.25;
		color: var(--k-text-primary);
	}

	.ep-event-time {
		font-size: 11px;
		font-weight: 450;
		line-height: 1.25;
		color: color-mix(in srgb, #dd88c1 16%, #141412);
		opacity: 0.72;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .ep-event-block {
			background-color: color-mix(in srgb, #e89dcf 50%, #302f2b);
			border-color: #e89dcf;
		}

		:global(:root:not([data-theme='light'])) .ep-event-time {
			color: #f7f5f0;
			opacity: 0.78;
		}
	}

	:global(:root[data-theme='dark']) .ep-event-block {
		background-color: color-mix(in srgb, #e89dcf 50%, #302f2b);
		border-color: #e89dcf;
	}

	:global(:root[data-theme='dark']) .ep-event-time {
		color: #f7f5f0;
		opacity: 0.78;
	}

	.ep-footer {
		padding: 8px 10px;
		border-top: 1px solid var(--k-border-subtle);
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 6px;
		flex-shrink: 0;
	}

	.ep-foot-btn {
		height: 26px;
		padding: 0 9px;
		border-radius: 7px;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border);
		font-size: 11.5px;
		font-weight: 450;
		color: var(--k-text-secondary);
		display: inline-flex;
		align-items: center;
		gap: 5px;
		white-space: nowrap;
	}

	.ep-foot-icon {
		display: inline-flex;
		font-size: 12px;
		color: var(--k-text-muted);
	}

	/* Cubic Bezier connectors with traveling sync shimmer */
	.cal-beziers {
		flex: 1;
		min-width: 72px;
		height: 332px;
		overflow: visible;
	}

	.cal-curve-base {
		stroke: var(--border-default);
		stroke-width: 1.25;
		vector-effect: non-scaling-stroke;
		fill: none;
	}

	.cal-curve-shimmer {
		stroke: url(#cal-shimmer-grad);
		stroke-width: 2;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
		fill: none;
		stroke-dasharray: 44 260;
		stroke-dashoffset: 304;
		animation: cal-sync-flow 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
	}

	.cal-curve-shimmer.s1 {
		animation-delay: 0s;
	}

	.cal-curve-shimmer.s2 {
		animation-delay: 0.45s;
	}

	.cal-curve-shimmer.s3 {
		animation-delay: 0.9s;
	}

	@keyframes cal-sync-flow {
		0% {
			stroke-dashoffset: 304;
			opacity: 0;
		}
		15% {
			opacity: 1;
		}
		80% {
			opacity: 1;
		}
		100% {
			stroke-dashoffset: -44;
			opacity: 0;
		}
	}

	/* Square calendar target tiles on the right */
	.cal-targets {
		height: 332px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 10px 0;
		flex-shrink: 0;
	}

	.cal-tile {
		width: 48px;
		height: 48px;
		border-radius: 12px;
		background-color: var(--bg-elevated);
		border: 1px solid var(--border-subtle);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	@media (max-width: 560px) {
		.cal-popover {
			flex: 0 0 218px;
			width: 218px;
		}

		.cal-beziers {
			min-width: 48px;
		}

		.cal-tile {
			width: 40px;
			height: 40px;
			border-radius: 10px;
		}

		.cal-tile svg {
			width: 20px;
			height: 20px;
		}
	}

	@media (max-width: 780px) {
		.drafting-layer {
			display: none;
		}
	}

	@media (max-width: 768px) {
		.features-header-bar {
			padding: 28px 12px;
		}

		.feature-row {
			padding: 36px 12px;
		}
	}
</style>
