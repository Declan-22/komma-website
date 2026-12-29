<script lang="ts">
	import { KOMMA_ICONS } from '#lib/data/kommaIcons.js';
	import {
		ENHANCED_CITATIONS,
		INITIAL_NOTES_BLOCKS,
		MOCK_SPACES,
		MOCK_SPEAKERS,
		MOCK_TRANSCRIPT,
		type MockSpeaker,
		type SpeakerAccentKey
	} from '#lib/data/mockupNote.js';

	type ViewTab = 'notes' | 'summary' | 'transcript';
	type EnhanceStepKind = 'load' | 'read' | 'draft' | 'write' | 'ground';

	interface EnhanceStepItem {
		kind: EnhanceStepKind;
		label: string;
		detail?: string;
		active: boolean;
	}

	interface StreamSegment {
		kind: 'text' | 'bold' | 'speaker';
		text: string;
		accent?: 'slate' | 'olive' | 'apricot';
		avatar?: MockSpeaker['avatar'];
		start: number;
		end: number;
	}

	interface EnhancedBlock {
		id: string;
		kind: 'heading' | 'bullet';
		fromNotes: boolean;
		citationKey?: string;
		start: number;
		end: number;
		segments: StreamSegment[];
	}

	const RAW_ENHANCED_BLOCKS: Array<{
		id: string;
		kind: 'heading' | 'bullet';
		fromNotes: boolean;
		citationKey?: string;
		segments: Array<{
			kind: 'text' | 'bold' | 'speaker';
			text: string;
			accent?: 'slate' | 'olive' | 'apricot';
			avatar?: MockSpeaker['avatar'];
		}>;
	}> = [
		{
			id: 'h1',
			kind: 'heading',
			fromNotes: false,
			segments: [{ kind: 'text', text: 'Key Highlights' }]
		},
		{
			id: 'c1',
			kind: 'bullet',
			fromNotes: true,
			citationKey: 'rawCounts',
			segments: [
				{ kind: 'bold', text: 'Why Raw Qubit Counts Mislead:' },
				{ kind: 'text', text: ' ' },
				{ kind: 'speaker', text: 'Dr. Elena Vance', accent: 'slate', avatar: 'smile' },
				{
					kind: 'text',
					text: ' explained that a thousand noisy physical qubits cannot break encryption because individual transmons decohere in a few hundred microseconds.'
				}
			]
		},
		{
			id: 'c2',
			kind: 'bullet',
			fromNotes: false,
			citationKey: 'dilutionFridge',
			segments: [
				{ kind: 'bold', text: 'Cryogenic Shielding:' },
				{ kind: 'text', text: ' ' },
				{ kind: 'speaker', text: 'Marcus Bell', accent: 'olive', avatar: 'spark' },
				{
					kind: 'text',
					text: ' noted that stray infrared photons or cosmic rays can flip entire patches of qubits, requiring a dilution refrigerator at '
				},
				{ kind: 'bold', text: '15 millikelvin' },
				{ kind: 'text', text: '.' }
			]
		},
		{
			id: 'c3',
			kind: 'bullet',
			fromNotes: false,
			citationKey: 'surfaceCodes',
			segments: [
				{ kind: 'bold', text: 'Surface Code Threshold:' },
				{ kind: 'text', text: ' ' },
				{ kind: 'speaker', text: 'Dr. Kenji Sato', accent: 'apricot', avatar: 'wave' },
				{
					kind: 'text',
					text: ' detailed how weaving physical qubits below threshold suppresses logical errors exponentially as the grid scales.'
				}
			]
		},
		{
			id: 'h2',
			kind: 'heading',
			fromNotes: true,
			segments: [
				{ kind: 'text', text: 'First real-world problems solvable at 100 logical qubits' }
			]
		},
		{
			id: 'c4',
			kind: 'bullet',
			fromNotes: true,
			citationKey: 'chemistry',
			segments: [
				{ kind: 'bold', text: 'Quantum Chemistry & Catalysts:' },
				{
					kind: 'text',
					text: ' Simulating strongly correlated electrons in industrial catalysts and battery electrolytes maps natively to a fault-tolerant processor.'
				}
			]
		},
		{
			id: 'c5',
			kind: 'bullet',
			fromNotes: false,
			citationKey: 'decoding',
			segments: [
				{ kind: 'bold', text: 'Sub-Microsecond Decoding:' },
				{
					kind: 'text',
					text: ' Classical syndrome decoders must run under 1 microsecond per round so errors never outpace correction.'
				}
			]
		}
	];

	const ENHANCED_BLOCKS: EnhancedBlock[] = (() => {
		let cursor = 0;
		return RAW_ENHANCED_BLOCKS.map((blk) => {
			const blockStart = cursor;
			const segments: StreamSegment[] = blk.segments.map((seg) => {
				const start = cursor;
				cursor += seg.text.length;
				return { ...seg, start, end: cursor };
			});
			return {
				id: blk.id,
				kind: blk.kind,
				fromNotes: blk.fromNotes,
				citationKey: blk.citationKey,
				start: blockStart,
				end: cursor,
				segments
			};
		});
	})();

	const TOTAL_ENHANCED_CHARS = ENHANCED_BLOCKS[ENHANCED_BLOCKS.length - 1]?.end ?? 0;

	const TABS = [
		{ id: 't1', title: 'Podcast' },
		{ id: 't2', title: 'Superconducting Qubits' },
		{ id: 't3', title: 'Fault-Tolerant Quantu...' },
		{ id: 't4', title: 'Cryogenics #4' },
		{ id: 't5', title: 'Error Codes' }
	] as const;

	const ACTIVE_TAB_ID = 't3';

	// Compute which transcript groups display a timestamp (>= 30s interval, exact transcript_card.rs rule)
	const visibleTsGroupIds = (() => {
		const ids = new Set<string>();
		let lastSec: number | null = null;
		for (const g of MOCK_TRANSCRIPT) {
			if (lastSec === null || g.startSec - lastSec >= 30) {
				ids.add(g.id);
				lastSec = g.startSec;
			}
		}
		return ids;
	})();

	let activeView = $state<ViewTab>('summary');
	let prevViewOrder = $state(1);
	let slideDir = $state<1 | -1>(1);
	let sidebarOpen = $state(true);
	let mobileSidebarOpen = $state(false);
	let hoveredCitation = $state<string | null>(null);
	let transcriptScrollEl: HTMLDivElement | undefined = $state();

	// Komma AI enhancing timeline playback on initial load/refresh
	let enhanceSteps = $state<EnhanceStepItem[]>([]);
	let enhanceBannerState = $state<'running' | 'fading' | 'collapsing' | 'done'>('running');
	let streamedChars = $state(0);
	let chipsHydrated = $state(false);
	const isEnhancing = $derived(enhanceBannerState !== 'done');

	$effect(() => {
		const timers: ReturnType<typeof setTimeout>[] = [];
		let streamInterval: ReturnType<typeof setInterval> | undefined;

		const at = (ms: number, fn: () => void) => {
			timers.push(setTimeout(fn, ms));
		};

		enhanceBannerState = 'running';
		streamedChars = 0;
		chipsHydrated = false;
		enhanceSteps = [{ kind: 'load', label: 'Loading local model', active: true }];

		// Take our time on loading local model (1.85s)
		at(1850, () => {
			enhanceSteps = [
				{ kind: 'load', label: 'Loaded local model', detail: 'Local GPU', active: false },
				{ kind: 'read', label: 'Reading transcript & notes', detail: '6 turns · 4 notes · 14%', active: true }
			];
		});

		// Take our time reading transcript & notes across realistic progress ticks (~2.45s)
		const readTicks: Array<[number, string]> = [
			[2280, '31%'],
			[2720, '52%'],
			[3180, '71%'],
			[3620, '88%'],
			[4020, '100%']
		];
		for (const [ms, pct] of readTicks) {
			at(ms, () => {
				enhanceSteps = [
					{ kind: 'load', label: 'Loaded local model', detail: 'Local GPU', active: false },
					{ kind: 'read', label: 'Reading transcript & notes', detail: `6 turns · 4 notes · ${pct}`, active: true }
				];
			});
		}

		// Drafting enhanced notes (~1.1s)
		at(4300, () => {
			enhanceSteps = [
				{ kind: 'load', label: 'Loaded local model', detail: 'Local GPU', active: false },
				{ kind: 'read', label: 'Read transcript & notes', detail: '6 turns · 4 notes', active: false },
				{ kind: 'draft', label: 'Drafting enhanced notes', active: true }
			];
		});

		// Writing enhanced notes: smooth character-by-character token streaming
		at(5400, () => {
			enhanceSteps = [
				{ kind: 'load', label: 'Loaded local model', detail: 'Local GPU', active: false },
				{ kind: 'read', label: 'Read transcript & notes', detail: '6 turns · 4 notes', active: false },
				{ kind: 'draft', label: 'Drafted enhanced notes', active: false },
				{ kind: 'write', label: 'Writing enhanced notes', active: true }
			];

			streamInterval = setInterval(() => {
				streamedChars = Math.min(TOTAL_ENHANCED_CHARS, streamedChars + 3);
				if (streamedChars >= TOTAL_ENHANCED_CHARS) {
					clearInterval(streamInterval);
					streamInterval = undefined;

					// Grounding citations step
					enhanceSteps = [
						{ kind: 'load', label: 'Loaded local model', detail: 'Local GPU', active: false },
						{ kind: 'read', label: 'Read transcript & notes', detail: '6 turns · 4 notes', active: false },
						{ kind: 'draft', label: 'Drafted enhanced notes', active: false },
						{ kind: 'write', label: 'Wrote enhanced notes', active: false },
						{ kind: 'ground', label: 'Grounding citations', active: true }
					];

					at(760, () => {
						enhanceSteps = [
							{ kind: 'load', label: 'Loaded local model', detail: 'Local GPU', active: false },
							{ kind: 'read', label: 'Read transcript & notes', detail: '6 turns · 4 notes', active: false },
							{ kind: 'draft', label: 'Drafted enhanced notes', active: false },
							{ kind: 'write', label: 'Wrote enhanced notes', active: false },
							{ kind: 'ground', label: 'Grounded 5 citations', active: false }
						];
						// Fade in the glossy double-bevel speaker chips at the very end
						chipsHydrated = true;
					});

					at(1120, () => {
						enhanceBannerState = 'fading';
					});

					at(1340, () => {
						enhanceBannerState = 'collapsing';
					});

					at(1620, () => {
						enhanceBannerState = 'done';
					});
				}
			}, 26);
		});

		return () => {
			for (const t of timers) clearTimeout(t);
			if (streamInterval) clearInterval(streamInterval);
		};
	});

	function segText(seg: StreamSegment): string {
		if (streamedChars <= seg.start) return '';
		if (streamedChars >= seg.end) return seg.text;
		return seg.text.slice(0, streamedChars - seg.start);
	}

	function enhanceSvg(kind: EnhanceStepKind): string {
		switch (kind) {
			case 'load':
				return KOMMA_ICONS.enhanceLoad;
			case 'read':
				return KOMMA_ICONS.enhanceRead;
			case 'draft':
				return KOMMA_ICONS.enhanceDraft;
			case 'write':
				return KOMMA_ICONS.enhanceWrite;
			case 'ground':
				return KOMMA_ICONS.enhanceGround;
		}
	}

	// Sticky pushing timestamp state (exact compute_sticky_timestamp_from_marks from transcript_card.rs)
	let pinnedTs = $state<{
		groupId: string;
		label: string;
		accent: SpeakerAccentKey;
		top: number;
	} | null>(null);

	const viewOrder: Record<ViewTab, number> = { notes: 0, summary: 1, transcript: 2 };
	const activeSpace = MOCK_SPACES[4];
	const speakerMap = new Map(MOCK_SPEAKERS.map((s) => [s.id, s]));

	function updateStickyTimestamp() {
		const scroller = transcriptScrollEl;
		if (!scroller) {
			pinnedTs = null;
			return;
		}
		const PIN_REST = 18;
		const TS_PUSH_DIST = 30;
		const scrollRect = scroller.getBoundingClientRect();
		const markEls = scroller.querySelectorAll<HTMLElement>('[data-ts-group]');
		const marks: { groupId: string; label: string; accent: SpeakerAccentKey; relY: number }[] = [];

		for (const el of markEls) {
			const groupId = el.dataset.tsGroup ?? '';
			const label = el.dataset.tsLabel ?? '';
			const accent = (el.dataset.tsAccent as SpeakerAccentKey) ?? 'unknown';
			const relY = el.getBoundingClientRect().top - scrollRect.top;
			marks.push({ groupId, label, accent, relY });
		}

		let activePos = -1;
		for (let i = 0; i < marks.length; i++) {
			if (marks[i].relY <= PIN_REST) {
				activePos = i;
			} else {
				break;
			}
		}

		if (activePos === -1) {
			pinnedTs = null;
			return;
		}

		const active = marks[activePos];
		const next = marks[activePos + 1];
		const top = next ? Math.min(PIN_REST, next.relY - TS_PUSH_DIST) : PIN_REST;

		pinnedTs = {
			groupId: active.groupId,
			label: active.label,
			accent: active.accent,
			top
		};
	}

	$effect(() => {
		if (activeView === 'transcript' && transcriptScrollEl) {
			transcriptScrollEl.scrollTop = transcriptScrollEl.scrollHeight;
			requestAnimationFrame(updateStickyTimestamp);
		} else {
			pinnedTs = null;
		}
	});

	function switchView(next: ViewTab) {
		if (next === activeView) return;
		slideDir = viewOrder[next] > prevViewOrder ? 1 : -1;
		prevViewOrder = viewOrder[next];
		activeView = next;
		hoveredCitation = null;
	}

	function getSpeaker(id: string): MockSpeaker {
		return speakerMap.get(id) ?? MOCK_SPEAKERS[3];
	}

	function accentClass(accent: SpeakerAccentKey): string {
		return `accent-${accent}`;
	}

	function hasVisibleTimestamp(groupId: string): boolean {
		return visibleTsGroupIds.has(groupId);
	}

	function spaceSvg(icon: 'cloud' | 'flask' | 'users' | 'globe' | 'mic'): string {
		switch (icon) {
			case 'cloud':
				return KOMMA_ICONS.spaceCloud;
			case 'flask':
				return KOMMA_ICONS.spaceFlask;
			case 'users':
				return KOMMA_ICONS.spaceUsers;
			case 'globe':
				return KOMMA_ICONS.spaceGlobe;
			case 'mic':
				return KOMMA_ICONS.spaceMic;
		}
	}

	function speakerSvg(avatar: MockSpeaker['avatar']): string {
		switch (avatar) {
			case 'smile':
				return KOMMA_ICONS.speakerRobot;
			case 'spark':
				return KOMMA_ICONS.speakerSmiley;
			case 'wave':
				return KOMMA_ICONS.speakerCrown;
			default:
				return KOMMA_ICONS.speakerUser;
		}
	}
</script>

<div class="mockup-frame">
	<div class="komma-window">
		<!-- Unified Top Chrome Bar -->
		<div class="top-chrome">
			<div class={['chrome-left', { collapsed: !sidebarOpen }]}>
				<button
					type="button"
					class="tb-btn desktop-sidebar-btn"
					onclick={() => (sidebarOpen = !sidebarOpen)}
					aria-label="Toggle sidebar"
				>
					<span class="svg-icon icon-22" aria-hidden="true">{@html KOMMA_ICONS.sidebarCompact}</span>
				</button>
				<button
					type="button"
					class="tb-btn mobile-sidebar-btn"
					onclick={() => (mobileSidebarOpen = !mobileSidebarOpen)}
					aria-label="Toggle sidebar"
				>
					<span class="svg-icon icon-22" aria-hidden="true">{@html KOMMA_ICONS.sidebarCompact}</span>
				</button>
				<span class="tb-btn passive" aria-hidden="true">
					<span class="svg-icon icon-22">{@html KOMMA_ICONS.menuDots}</span>
				</span>
				<span class="tb-btn passive" aria-hidden="true">
					<span class="svg-icon icon-17">{@html KOMMA_ICONS.settings}</span>
				</span>
				{#if !sidebarOpen}
					<span class="chrome-sep" aria-hidden="true"></span>
				{/if}
			</div>

			<!-- Chrome Folder Tab Strip -->
			<div class="tab-bar">
				<div class="tab-bar-baseline" aria-hidden="true"></div>
				<div class="tabs-track" aria-label="Open notes">
					{#each TABS as tab, i (tab.id)}
						<div
							class={[
								'folder-tab',
								{
									active: tab.id === ACTIVE_TAB_ID,
									faded: i === TABS.length - 1 && tab.id !== ACTIVE_TAB_ID
								}
							]}
							style="z-index: {tab.id === ACTIVE_TAB_ID ? 35 : 20 - i};"
						>
							<svg class="tab-foot left" width="10" height="11" viewBox="0 0 10 11" aria-hidden="true">
								<path
									class="tab-foot-fill"
									d="M 0 10 C 5.523 10 10 5.523 10 0 L 10 11 L 0 11 Z"
								/>
								<path
									class="tab-foot-stroke"
									d="M 0 9.5 C 5.247 9.5 9.5 5.247 9.5 0"
									fill="none"
									stroke-width="1"
								/>
							</svg>

							<span class="tab-title">{tab.title}</span>

							<svg class="tab-foot right" width="10" height="11" viewBox="0 0 10 11" aria-hidden="true">
								<path
									class="tab-foot-fill"
									d="M 0 0 C 0 5.523 4.477 10 10 10 L 10 11 L 0 11 Z"
								/>
								<path
									class="tab-foot-stroke"
									d="M 0.5 0 C 0.5 5.247 4.753 9.5 10 9.5"
									fill="none"
									stroke-width="1"
								/>
							</svg>
						</div>
					{/each}
				</div>

				<div class="window-controls" aria-hidden="true">
					<span class="win-ctrl">
						<svg width="11" height="11" viewBox="0 0 10 10"><path d="M0 5h10" stroke="currentColor" stroke-width="1" /></svg>
					</span>
					<span class="win-ctrl">
						<svg width="10" height="10" viewBox="0 0 10 10"><rect x="1" y="1" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1" /></svg>
					</span>
					<span class="win-ctrl">
						<svg width="11" height="11" viewBox="0 0 10 10"><path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" stroke-width="1" /></svg>
					</span>
				</div>
			</div>
		</div>

		<!-- Body: Sidebar + Note Canvas -->
		<div class="window-body">
			<aside
				class={['sidebar', { collapsed: !sidebarOpen, 'mobile-open': mobileSidebarOpen }]}
				aria-label="Komma sidebar"
			>
				<div class="sidebar-nav">
					<div class="sb-row">
						<span class="svg-icon icon-17 sb-nav-icon" aria-hidden="true">{@html KOMMA_ICONS.home}</span>
						<span>Home</span>
					</div>
					<div class="sb-row">
						<span class="svg-icon icon-17 sb-nav-icon" aria-hidden="true">{@html KOMMA_ICONS.models}</span>
						<span>Models</span>
					</div>
					<div class="sb-row">
						<span class="svg-icon icon-17 sb-nav-icon" aria-hidden="true">{@html KOMMA_ICONS.speakers}</span>
						<span>Speakers</span>
					</div>
				</div>

				<div class="sb-section-label">Spaces</div>

				<div class="sb-spaces">
					{#each MOCK_SPACES as space, idx (space.id)}
						<div class={['sb-row', 'sb-space-row', { indented: idx > 0 }]}>
							{#if idx === 0}
								<span class="space-icon-box" aria-hidden="true">
									<span class="svg-icon icon-12">{@html spaceSvg(space.icon)}</span>
								</span>
							{:else}
								<span
									class="svg-icon icon-15 space-icon"
									style="--space-color: {space.color}; --space-color-dark: {space.darkColor};"
									aria-hidden="true"
								>
									{@html spaceSvg(space.icon)}
								</span>
							{/if}
							<span class="sb-label">{space.name}</span>
						</div>
					{/each}
				</div>
			</aside>

			{#if mobileSidebarOpen}
				<button
					type="button"
					class="mobile-drawer-backdrop"
					aria-label="Close sidebar"
					onclick={() => (mobileSidebarOpen = false)}
				></button>
			{/if}

			<!-- Note Canvas -->
			<div class="note-canvas">
				<div class="note-manuscript">
					<div class="note-fixed-header">
						<h2 class="note-title">Fault-Tolerant Quantum Computing</h2>

						<!-- Note Toolbar -->
						<div class="note-toolbar">
							<div class="toolbar-left">
								<div class="view-toggle" role="tablist" aria-label="Note view">
									<button
										type="button"
										role="tab"
										aria-selected={activeView === 'notes'}
										class={['vtab-btn', { active: activeView === 'notes' }]}
										onclick={() => switchView('notes')}
									>
										<span class="vtab-icon-box">
											<span class="svg-icon icon-14" aria-hidden="true">{@html KOMMA_ICONS.notesLines}</span>
										</span>
										<span class={['vtab-label', { open: activeView === 'notes' }]}>Notes</span>
									</button>

									<button
										type="button"
										role="tab"
										aria-selected={activeView === 'summary'}
										class={['vtab-btn', { active: activeView === 'summary' }]}
										onclick={() => switchView('summary')}
									>
										<span class="vtab-icon-box">
											<span class="svg-icon icon-16" aria-hidden="true">{@html KOMMA_ICONS.templateMedia}</span>
										</span>
										<span class={['vtab-label', { open: activeView === 'summary' }]}>
											<span>Media Interview</span>
											<span class="svg-icon icon-10 vtab-chevron" aria-hidden="true">{@html KOMMA_ICONS.chevronDown}</span>
										</span>
									</button>

									<button
										type="button"
										role="tab"
										aria-selected={activeView === 'transcript'}
										class={['vtab-btn', { active: activeView === 'transcript' }]}
										onclick={() => switchView('transcript')}
									>
										<span class="vtab-icon-box">
											<span class="svg-icon icon-16" aria-hidden="true">{@html KOMMA_ICONS.transcript}</span>
										</span>
										<span class={['vtab-label', { open: activeView === 'transcript' }]}>Transcript</span>
									</button>
								</div>

								<span class="space-badge-static" aria-hidden="true">
									<span
										class="svg-icon icon-16 space-icon"
										style="--space-color: {activeSpace.color}; --space-color-dark: {activeSpace.darkColor};"
									>
										{@html spaceSvg(activeSpace.icon)}
									</span>
								</span>
							</div>

							<div class="toolbar-right" aria-hidden="true">
								{#if activeView === 'transcript'}
									<span class="tb-action-static diarize-accent">
										<span class="svg-icon icon-18">{@html KOMMA_ICONS.diarize}</span>
									</span>
								{/if}

								<span class="tb-action-static">
									<span class="svg-icon icon-17">{@html KOMMA_ICONS.search}</span>
								</span>
								<span class="tb-action-static">
									<span class="svg-icon icon-17">{@html KOMMA_ICONS.copy}</span>
								</span>
								<span class="tb-action-static">
									<span class="svg-icon icon-16">{@html KOMMA_ICONS.play}</span>
								</span>
							</div>
						</div>
					</div>

					<!-- Scrollable Note Content Region -->
					<div class="note-scroll-stage">
						{#key activeView}
							{#if activeView === 'transcript'}
								<div class={['transcript-stage', slideDir > 0 ? 'slide-from-right' : 'slide-from-left']}>
									<div class="fade-overlay top" aria-hidden="true"></div>

									<!-- Sticky pushing timestamp pinned in left gutter (exact transcript_card.rs behavior) -->
									{#if pinnedTs}
										<div class="pinned-ts-clip" aria-hidden="true">
											<span
												class={['tr-ts-pinned', accentClass(pinnedTs.accent)]}
												style="transform: translateY({pinnedTs.top}px);"
											>
												{pinnedTs.label}
											</span>
										</div>
									{/if}

									<div
										bind:this={transcriptScrollEl}
										class="transcript-scroll"
										onscroll={updateStickyTimestamp}
									>
										<div class="transcript-view">
											{#each MOCK_TRANSCRIPT as group, gIdx (group.id)}
												<div class={['tr-group', { 'has-prev': gIdx > 0 }]}>
													<div class={['tr-speaker-header', accentClass(getSpeaker(group.speakerId).accent)]}>
														{#if getSpeaker(group.speakerId).accent !== 'unknown'}
															<span class="svg-icon icon-14" aria-hidden="true">
																{@html speakerSvg(getSpeaker(group.speakerId).avatar)}
															</span>
														{/if}
														<span>{getSpeaker(group.speakerId).name}</span>
													</div>

													{#each group.messages as msg, mIdx (mIdx)}
														<div class="tr-row">
															{#if mIdx === 0 && hasVisibleTimestamp(group.id)}
																<span
																	class={[
																		'tr-ts',
																		accentClass(getSpeaker(group.speakerId).accent),
																		{ hidden: pinnedTs?.groupId === group.id }
																	]}
																	data-ts-group={group.id}
																	data-ts-label={group.timestamp}
																	data-ts-accent={getSpeaker(group.speakerId).accent}
																>
																	{group.timestamp}
																</span>
															{/if}
															<div class={['tr-bubble', accentClass(getSpeaker(group.speakerId).accent)]}>
																{msg}
															</div>
														</div>
													{/each}
												</div>
											{/each}
										</div>
									</div>
									<div class="fade-overlay bottom" aria-hidden="true"></div>
								</div>
							{:else if activeView === 'summary'}
								<div class={['summary-stage', slideDir > 0 ? 'slide-from-right' : 'slide-from-left']}>
									<div class="fade-overlay top" aria-hidden="true"></div>
									<div class="content-scroll">
									{#if enhanceBannerState !== 'done'}
										<div
											class={[
												'enhance-timeline',
												{
													fading: enhanceBannerState === 'fading',
													collapsing: enhanceBannerState === 'collapsing'
												}
											]}
											aria-live="polite"
										>
											<div class="enhance-timeline-inner">
												{#each enhanceSteps as step, sIdx (step.kind)}
													<div class="enhance-step-block">
														{#if sIdx > 0}
															<div class="enhance-connector" aria-hidden="true">
																<span class="enhance-connector-line"></span>
															</div>
														{/if}
														<div class="enhance-step-row">
															<span class={['enhance-step-icon', { active: step.active }]} aria-hidden="true">
																<span class="svg-icon icon-14">{@html enhanceSvg(step.kind)}</span>
															</span>
															<span class="enhance-step-text">
																<span class={['enhance-step-label', { shimmer: step.active }]}>
																	{step.label}
																</span>
																{#if step.detail}
																	<span class="enhance-step-detail">{step.detail}</span>
																{/if}
															</span>
														</div>
													</div>
												{/each}
											</div>
										</div>
									{/if}

									{#if streamedChars > 0}
										<div class="summary-view">
											{#each ENHANCED_BLOCKS as blk (blk.id)}
												{#if streamedChars > blk.start}
													{#if blk.kind === 'heading'}
														<h3
															class={[
																'summary-heading',
																blk.fromNotes ? 'from-notes-heading' : 'ai-heading',
																{ 'second-heading': blk.id === 'h2' }
															]}
														>
															{#each blk.segments as seg, sIdx (sIdx)}{segText(seg)}{/each}
														</h3>
													{:else}
														<!-- svelte-ignore a11y_no_static_element_interactions -->
														<div
															class={[
																'cite-block',
																{
																	'from-notes': blk.fromNotes,
																	hovered: !isEnhancing && blk.citationKey && hoveredCitation === blk.citationKey
																}
															]}
															onmouseenter={() => {
																if (!isEnhancing && blk.citationKey) hoveredCitation = blk.citationKey;
															}}
															onmouseleave={() => (hoveredCitation = null)}
														>
															<span class="cite-bullet" aria-hidden="true"></span>
															<span class="cite-text">
																{#each blk.segments as seg, sIdx (sIdx)}
																	{#if streamedChars > seg.start}
																		{#if seg.kind === 'bold'}
																			<strong>{segText(seg)}</strong>
																		{:else if seg.kind === 'speaker'}
																			<span
																				class={[
																					'speaker-inline',
																					seg.accent ? `accent-${seg.accent}` : '',
																					{ hydrated: chipsHydrated }
																				]}
																			>
																				{#if chipsHydrated && seg.avatar}
																					<span class="chip-icon-fade svg-icon icon-12" aria-hidden="true">
																						{@html speakerSvg(seg.avatar)}
																					</span>
																				{/if}
																				<span>{segText(seg)}</span>
																			</span>
																		{:else}
																			{segText(seg)}
																		{/if}
																	{/if}
																{/each}
															</span>
															{#if !isEnhancing && blk.citationKey && hoveredCitation === blk.citationKey && ENHANCED_CITATIONS[blk.citationKey]}
																<div class="verbatim-popover" role="tooltip">
																	<div class="verbatim-meta">
																		{ENHANCED_CITATIONS[blk.citationKey].speaker} · {ENHANCED_CITATIONS[blk.citationKey].timestamp}
																	</div>
																	<div class="verbatim-quote">
																		"{ENHANCED_CITATIONS[blk.citationKey].quote}"
																	</div>
																</div>
															{/if}
														</div>
													{/if}
												{/if}
											{/each}
										</div>
									{/if}
									</div>
									<div class="fade-overlay bottom" aria-hidden="true"></div>
								</div>
							{:else}
								<div class={['content-scroll', slideDir > 0 ? 'slide-from-right' : 'slide-from-left']}>
									<div class="notes-view">
										{#each INITIAL_NOTES_BLOCKS as block (block.id)}
											{#if block.kind === 'heading'}
												<div class="note-block heading-block">
													<span class="block-hash">#</span>
													<span class="heading-text">{block.text}</span>
												</div>
											{:else if block.kind === 'bullet'}
												<div class="note-block bullet-block">
													<span class="bullet-dot" aria-hidden="true"></span>
													<span>{block.text}</span>
												</div>
											{:else}
												<div class="note-block paragraph-block">{block.text}</div>
											{/if}
										{/each}
									</div>
								</div>
							{/if}
						{/key}
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	/* Exact color.rs LIGHT ("Warm Ivory Paper") */
	.mockup-frame {
		--k-font-ui: 'Geist Variable', system-ui, -apple-system, sans-serif;
		--k-sunken: #f3f2ec;
		--k-canvas: #f8f7f2;
		--k-elevated: #ffffff;
		--k-hover: #f1efe7;
		--k-active: #ebe9e0;
		--k-active-hover: #e2e0d6;
		--k-border-subtle: #eae8df;
		--k-border: #dfddd3;
		--k-border-strong: #cbc9be;
		--k-text-primary: #1e1d19;
		--k-text-secondary: #636159;
		--k-text-muted: #86847b;
		--k-text-faint: #a8a69c;
		--k-accent: #5798d7;
		--k-shadow-sm: 0 1px 2px rgba(36, 30, 20, 0.05);
		--k-shadow-lg: 0 6px 24px rgba(36, 30, 20, 0.095);

		/* Exact Cornflower TagColor (#17 from color.rs LIGHT) for Space icon container */
		--spbox-bg: #ecedf5;
		--spbox-border: #dcddea;
		--spbox-fg: #8894b7;
		--spbox-outer: var(--spbox-border);
		--spbox-rim: color-mix(in srgb, #ffffff 80%, var(--spbox-bg));
		--spbox-top: color-mix(in srgb, #ffffff 50%, var(--spbox-bg));
		--spbox-bottom: color-mix(in srgb, var(--spbox-border) 24%, var(--spbox-bg));

		/* Exact speaker_accents from color.rs LIGHT: Slate Blue, Olive/Pistachio, Apricot */
		--sp-slate-bg: #dce7f0;
		--sp-slate-border: #b8cde0;
		--sp-slate-text: #526d85;
		--sp-slate-muted: #3b7cb3;

		--sp-olive-bg: #e4e7d1;
		--sp-olive-border: #c9d0a7;
		--sp-olive-text: #757c5a;
		--sp-olive-muted: #788c15;

		--sp-apricot-bg: #f2e5d7;
		--sp-apricot-border: #dec6ad;
		--sp-apricot-text: #876447;
		--sp-apricot-muted: #cc7426;

		--sp-unknown-bg: #efede6;
		--sp-unknown-border: #d4d2ca;
		--sp-unknown-text: #41403c;
		--sp-unknown-muted: #a7a5a0;

		/* Exact tinted_bevel_colors LIGHT formula */
		--chip-slate-outer: var(--sp-slate-border);
		--chip-slate-rim: color-mix(in srgb, #ffffff 80%, var(--sp-slate-bg));
		--chip-slate-top: color-mix(in srgb, #ffffff 50%, var(--sp-slate-bg));
		--chip-slate-bottom: color-mix(in srgb, var(--sp-slate-border) 24%, var(--sp-slate-bg));

		--chip-olive-outer: var(--sp-olive-border);
		--chip-olive-rim: color-mix(in srgb, #ffffff 80%, var(--sp-olive-bg));
		--chip-olive-top: color-mix(in srgb, #ffffff 50%, var(--sp-olive-bg));
		--chip-olive-bottom: color-mix(in srgb, var(--sp-olive-border) 24%, var(--sp-olive-bg));

		--chip-apricot-outer: var(--sp-apricot-border);
		--chip-apricot-rim: color-mix(in srgb, #ffffff 80%, var(--sp-apricot-bg));
		--chip-apricot-top: color-mix(in srgb, #ffffff 50%, var(--sp-apricot-bg));
		--chip-apricot-bottom: color-mix(in srgb, var(--sp-apricot-border) 24%, var(--sp-apricot-bg));

		width: 100%;
		margin: 0;
		padding: 0;
		border-radius: 0;
		overflow: visible;
		background: none;
		border: none;
	}

	/* Exact color.rs DARK ("Warm Paper Dark") */
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .mockup-frame {
			--k-sunken: #201f1d;
			--k-canvas: #282724;
			--k-elevated: #302f2b;
			--k-hover: #393733;
			--k-active: #2b2a27;
			--k-active-hover: #3a3834;
			--k-border-subtle: #3d3b37;
			--k-border: #474540;
			--k-border-strong: #54514b;
			--k-text-primary: #e8e3d9;
			--k-text-secondary: #a8a399;
			--k-text-muted: #858178;
			--k-text-faint: #66635c;
			--k-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.25);
			--k-shadow-lg: 0 6px 24px rgba(0, 0, 0, 0.36);

			--spbox-bg: #262936;
			--spbox-border: #343849;
			--spbox-fg: #a2aecf;
			--spbox-outer: color-mix(in srgb, var(--spbox-fg) 34%, var(--spbox-border));
			--spbox-rim: color-mix(in srgb, #000000 56%, var(--spbox-bg));
			--spbox-top: color-mix(in srgb, var(--spbox-fg) 18%, var(--spbox-bg));
			--spbox-bottom: color-mix(in srgb, #000000 20%, var(--spbox-bg));

			--sp-slate-bg: #243442;
			--sp-slate-border: #384e63;
			--sp-slate-text: #baccdb;
			--sp-slate-muted: #3b7cb3;

			--sp-olive-bg: #393d25;
			--sp-olive-border: #555c38;
			--sp-olive-text: #c8cbb0;
			--sp-olive-muted: #788c15;

			--sp-apricot-bg: #423223;
			--sp-apricot-border: #634d38;
			--sp-apricot-text: #dbc9b8;
			--sp-apricot-muted: #cc7426;

			--sp-unknown-bg: #363636;
			--sp-unknown-border: #4f4e4b;
			--sp-unknown-text: #d6d5d2;
			--sp-unknown-muted: #838079;

			--chip-slate-outer: color-mix(in srgb, var(--sp-slate-text) 34%, var(--sp-slate-border));
			--chip-slate-rim: color-mix(in srgb, #000000 56%, var(--sp-slate-bg));
			--chip-slate-top: color-mix(in srgb, var(--sp-slate-text) 18%, var(--sp-slate-bg));
			--chip-slate-bottom: color-mix(in srgb, #000000 20%, var(--sp-slate-bg));

			--chip-olive-outer: color-mix(in srgb, var(--sp-olive-text) 34%, var(--sp-olive-border));
			--chip-olive-rim: color-mix(in srgb, #000000 56%, var(--sp-olive-bg));
			--chip-olive-top: color-mix(in srgb, var(--sp-olive-text) 18%, var(--sp-olive-bg));
			--chip-olive-bottom: color-mix(in srgb, #000000 20%, var(--sp-olive-bg));

			--chip-apricot-outer: color-mix(in srgb, var(--sp-apricot-text) 34%, var(--sp-apricot-border));
			--chip-apricot-rim: color-mix(in srgb, #000000 56%, var(--sp-apricot-bg));
			--chip-apricot-top: color-mix(in srgb, var(--sp-apricot-text) 18%, var(--sp-apricot-bg));
			--chip-apricot-bottom: color-mix(in srgb, #000000 20%, var(--sp-apricot-bg));
		}
	}

	:global(:root[data-theme='dark']) .mockup-frame {
		--k-sunken: #201f1d;
		--k-canvas: #282724;
		--k-elevated: #302f2b;
		--k-hover: #393733;
		--k-active: #2b2a27;
		--k-active-hover: #3a3834;
		--k-border-subtle: #3d3b37;
		--k-border: #474540;
		--k-border-strong: #54514b;
		--k-text-primary: #e8e3d9;
		--k-text-secondary: #a8a399;
		--k-text-muted: #858178;
		--k-text-faint: #66635c;
		--k-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.25);
		--k-shadow-lg: 0 6px 24px rgba(0, 0, 0, 0.36);

		--spbox-bg: #262936;
		--spbox-border: #343849;
		--spbox-fg: #a2aecf;
		--spbox-outer: color-mix(in srgb, var(--spbox-fg) 34%, var(--spbox-border));
		--spbox-rim: color-mix(in srgb, #000000 56%, var(--spbox-bg));
		--spbox-top: color-mix(in srgb, var(--spbox-fg) 18%, var(--spbox-bg));
		--spbox-bottom: color-mix(in srgb, #000000 20%, var(--spbox-bg));

		--sp-slate-bg: #243442;
		--sp-slate-border: #384e63;
		--sp-slate-text: #baccdb;
		--sp-slate-muted: #3b7cb3;

		--sp-olive-bg: #393d25;
		--sp-olive-border: #555c38;
		--sp-olive-text: #c8cbb0;
		--sp-olive-muted: #788c15;

		--sp-apricot-bg: #423223;
		--sp-apricot-border: #634d38;
		--sp-apricot-text: #dbc9b8;
		--sp-apricot-muted: #cc7426;

		--sp-unknown-bg: #363636;
		--sp-unknown-border: #4f4e4b;
		--sp-unknown-text: #d6d5d2;
		--sp-unknown-muted: #838079;

		--chip-slate-outer: color-mix(in srgb, var(--sp-slate-text) 34%, var(--sp-slate-border));
		--chip-slate-rim: color-mix(in srgb, #000000 56%, var(--sp-slate-bg));
		--chip-slate-top: color-mix(in srgb, var(--sp-slate-text) 18%, var(--sp-slate-bg));
		--chip-slate-bottom: color-mix(in srgb, #000000 20%, var(--sp-slate-bg));

		--chip-olive-outer: color-mix(in srgb, var(--sp-olive-text) 34%, var(--sp-olive-border));
		--chip-olive-rim: color-mix(in srgb, #000000 56%, var(--sp-olive-bg));
		--chip-olive-top: color-mix(in srgb, var(--sp-olive-text) 18%, var(--sp-olive-bg));
		--chip-olive-bottom: color-mix(in srgb, #000000 20%, var(--sp-olive-bg));

		--chip-apricot-outer: color-mix(in srgb, var(--sp-apricot-text) 34%, var(--sp-apricot-border));
		--chip-apricot-rim: color-mix(in srgb, #000000 56%, var(--sp-apricot-bg));
		--chip-apricot-top: color-mix(in srgb, var(--sp-apricot-text) 18%, var(--sp-apricot-bg));
		--chip-apricot-bottom: color-mix(in srgb, #000000 20%, var(--sp-apricot-bg));
	}

	/* SVG helper sizing */
	.svg-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		line-height: 1;
		flex-shrink: 0;
	}
	.svg-icon :global(svg) {
		width: 1em;
		height: 1em;
		display: block;
	}
	.icon-10 { font-size: 10px; }
	.icon-12 { font-size: 12px; }
	.icon-13 { font-size: 13px; }
	.icon-14 { font-size: 14px; }
	.icon-15 { font-size: 15px; }
	.icon-16 { font-size: 16px; }
	.icon-17 { font-size: 17px; }
	.icon-18 { font-size: 18px; }
	.icon-22 { font-size: 22px; }

	.komma-window {
		position: relative;
		display: flex;
		flex-direction: column;
		width: 100%;
		height: 660px;
		border-radius: 12px 12px 0 0;
		overflow: hidden;
		background-color: var(--k-canvas);
		color: var(--k-text-primary);
		border: 1px solid var(--k-border);
		border-bottom: none;
		box-shadow: 0 18px 48px rgba(24, 20, 14, 0.16), 0 2px 10px rgba(24, 20, 14, 0.08);
		text-align: left;
		font-family: var(--k-font-ui);
		-webkit-font-smoothing: antialiased;
	}

	/* Top Chrome Bar */
	.top-chrome {
		height: 40px;
		flex-shrink: 0;
		display: flex;
		align-items: stretch;
		background-color: var(--k-sunken);
		user-select: none;
		position: relative;
	}

	.chrome-left {
		width: 240px;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 3px;
		padding-left: 10px;
		border-right: 1px solid var(--k-border);
		position: relative;
		transition:
			width 220ms cubic-bezier(0.22, 1, 0.36, 1),
			border-color 180ms ease;
	}

	.chrome-left.collapsed {
		width: 108px;
		border-right-color: transparent;
	}

	.chrome-left.collapsed::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 1px;
		background-color: var(--k-border);
	}

	.chrome-sep {
		width: 1px;
		height: 16px;
		margin-left: 6px;
		background-color: var(--k-border);
	}

	.tb-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 27px;
		height: 27px;
		border-radius: 9px;
		color: var(--k-text-muted);
		transition:
			background-color 140ms ease,
			color 140ms ease;
	}

	.tb-btn:not(.passive):hover {
		background-color: var(--k-active-hover);
		color: var(--k-text-primary);
	}

	.tb-btn.passive {
		cursor: default;
	}

	.mobile-sidebar-btn {
		display: none;
	}

	/* Chrome Folder Tab Strip */
	.tab-bar {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		padding-left: 14px;
		position: relative;
	}

	.tab-bar-baseline {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 1px;
		background-color: var(--k-border);
		z-index: 25;
		pointer-events: none;
	}

	.tabs-track {
		display: flex;
		align-items: flex-end;
		min-width: 0;
		flex: 1;
		height: 40px;
		padding-top: 6px;
		padding-left: 10px;
		margin-left: -10px;
		overflow: hidden;
	}

	.folder-tab {
		--tab-bg: var(--k-sunken);
		position: relative;
		height: 34px;
		min-width: 84px;
		max-width: 224px;
		padding: 0 22px 0 20px;
		margin-left: -1px;
		display: inline-flex;
		align-items: center;
		flex-shrink: 1;
		border-radius: 10px 10px 0 0;
		background-color: var(--tab-bg);
		border-top: 1px solid var(--k-border);
		border-left: 1px solid var(--k-border);
		border-right: 1px solid var(--k-border);
		border-bottom: none;
		font-family: var(--k-font-ui);
		font-size: 13.5px;
		font-weight: 450;
		color: var(--k-text-secondary);
		cursor: default;
		pointer-events: none;
	}

	.folder-tab:first-child {
		margin-left: 0;
	}

	.folder-tab.active {
		--tab-bg: var(--k-canvas);
		color: var(--k-text-primary);
		font-weight: 500;
		flex-shrink: 0;
	}

	.folder-tab.active::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: -1px;
		height: 2px;
		background-color: var(--k-canvas);
	}

	.folder-tab.faded {
		opacity: 0.65;
		mask-image: linear-gradient(to right, black 35%, transparent 100%);
		-webkit-mask-image: linear-gradient(to right, black 35%, transparent 100%);
	}

	.tab-title {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.tab-foot {
		position: absolute;
		bottom: -1px;
		width: 10px;
		height: 11px;
		pointer-events: none;
		overflow: visible;
	}

	.tab-foot.left {
		left: -10px;
	}

	.tab-foot.right {
		right: -10px;
	}

	.tab-foot-fill {
		fill: var(--tab-bg);
	}

	.tab-foot-stroke {
		stroke: var(--k-border);
	}

	.window-controls {
		display: flex;
		align-items: center;
		height: 40px;
		flex-shrink: 0;
		color: var(--k-text-secondary);
		background-color: var(--k-sunken);
		position: relative;
		z-index: 22;
	}

	.win-ctrl {
		width: 44px;
		height: 40px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	/* Window Body */
	.window-body {
		position: relative;
		flex: 1;
		min-height: 0;
		display: flex;
	}

	/* Sidebar */
	.sidebar {
		width: 240px;
		flex-shrink: 0;
		background-color: var(--k-sunken);
		border-right: 1px solid var(--k-border);
		padding: 10px 6px;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		user-select: none;
		transition:
			width 220ms cubic-bezier(0.22, 1, 0.36, 1),
			padding 220ms cubic-bezier(0.22, 1, 0.36, 1),
			opacity 160ms ease;
	}

	.sidebar.collapsed {
		width: 0;
		padding-left: 0;
		padding-right: 0;
		border-right-color: transparent;
		opacity: 0;
	}

	.sidebar-nav {
		display: flex;
		flex-direction: column;
		gap: 3px;
	}

	.sb-spaces {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.sb-row {
		width: 100%;
		height: 31px;
		padding: 0 9px;
		border-radius: 9px;
		display: flex;
		align-items: center;
		gap: 9px;
		font-size: 14px;
		font-weight: 450;
		color: var(--k-text-secondary);
		white-space: nowrap;
		cursor: default;
	}

	.sb-space-row {
		height: 30px;
		font-size: 13.5px;
		gap: 8px;
	}

	.sb-space-row.indented {
		padding-left: 20px;
	}

	.space-icon-box {
		width: 22px;
		height: 22px;
		border-radius: 6.5px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		border: 1px solid var(--spbox-outer);
		box-shadow: inset 0 0 0 1px var(--spbox-rim);
		background: linear-gradient(180deg, var(--spbox-top), var(--spbox-bottom));
		color: var(--spbox-fg);
	}

	.sb-nav-icon {
		color: var(--k-text-secondary);
	}

	.sb-section-label {
		margin: 18px 0 6px;
		padding: 0 8px;
		font-size: 12.5px;
		font-weight: 500;
		color: var(--k-text-secondary);
	}

	.space-icon {
		color: var(--space-color);
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .space-icon {
			color: var(--space-color-dark);
		}
	}

	:global(:root[data-theme='dark']) .space-icon {
		color: var(--space-color-dark);
	}

	.sb-label {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.mobile-drawer-backdrop {
		display: none;
	}

	/* Note Canvas */
	.note-canvas {
		flex: 1;
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		padding: 36px 56px 0 72px;
		background-color: var(--k-canvas);
	}

	.note-manuscript {
		width: 100%;
		max-width: 660px;
		margin: 0 auto;
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}

	.note-fixed-header {
		flex-shrink: 0;
	}

	.note-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.65rem, 3vw, 2.3rem);
		font-weight: 400;
		line-height: 1.22;
		letter-spacing: -0.015em;
		color: var(--k-text-primary);
	}

	/* Note Toolbar */
	.note-toolbar {
		margin-top: 14px;
		margin-bottom: 14px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		flex-wrap: wrap;
	}

	.toolbar-left,
	.toolbar-right {
		display: flex;
		align-items: center;
		gap: 7px;
	}

	.view-toggle {
		height: 32px;
		border-radius: 10px;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border-subtle);
		display: inline-flex;
		align-items: center;
	}

	.vtab-btn {
		height: 30px;
		border-radius: 9px;
		display: inline-flex;
		align-items: center;
		justify-content: flex-start;
		color: var(--k-text-faint);
		background-color: transparent;
		transition:
			background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
			color 150ms ease,
			box-shadow 180ms ease;
	}

	.vtab-btn:hover {
		color: var(--k-text-secondary);
	}

	.vtab-btn.active {
		background-color: var(--k-elevated);
		color: var(--k-text-secondary);
		box-shadow: var(--k-shadow-sm);
	}

	.vtab-icon-box {
		width: 32px;
		height: 30px;
		flex-shrink: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	.vtab-label {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		max-width: 0;
		opacity: 0;
		padding-right: 0;
		overflow: hidden;
		white-space: nowrap;
		font-size: 14px;
		font-weight: 500;
		color: var(--k-text-secondary);
		transition:
			max-width 230ms cubic-bezier(0.22, 1, 0.36, 1),
			padding-right 230ms cubic-bezier(0.22, 1, 0.36, 1),
			opacity 160ms ease;
	}

	.vtab-label.open {
		max-width: 160px;
		padding-right: 11px;
		opacity: 1;
	}

	.vtab-chevron {
		color: var(--k-text-muted);
	}

	.space-badge-static {
		width: 32px;
		height: 32px;
		border-radius: 10px;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border-subtle);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		pointer-events: none;
	}

	.tb-action-static {
		height: 32px;
		width: 32px;
		border-radius: 10px;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border-subtle);
		color: var(--k-text-secondary);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		pointer-events: none;
		user-select: none;
	}

	.tb-action-static.diarize-accent {
		color: var(--k-accent);
	}

	/* Heavier stroke on the right toolbar icons (2.0) */
	.toolbar-right .svg-icon :global([stroke-width]) {
		stroke-width: 2;
	}

	/* Scrollable Content Stage */
	.note-scroll-stage {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		position: relative;
	}

	.content-scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		scrollbar-width: none;
		-ms-overflow-style: none;
		margin: 0 -36px;
		padding: 12px 36px 96px;
	}

	.content-scroll::-webkit-scrollbar {
		display: none;
	}

	/* Transcript & Enhanced Scroll Stages with Fade Overlays */
	.transcript-stage,
	.summary-stage {
		position: relative;
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}

	.summary-stage .fade-overlay {
		left: -36px;
		right: -36px;
	}

	.summary-stage .fade-overlay.top {
		height: 28px;
	}

	.summary-stage .content-scroll {
		padding-top: 28px;
	}

	.pinned-ts-clip {
		position: absolute;
		top: 0;
		left: -58px;
		width: 48px;
		height: 64px;
		overflow: hidden;
		pointer-events: none;
		z-index: 15;
	}

	.tr-ts-pinned {
		position: absolute;
		top: 0;
		left: 0;
		width: 48px;
		text-align: right;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 13.5px;
		line-height: 16px;
		font-variant-numeric: tabular-nums;
	}

	.transcript-scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		scrollbar-width: none;
		-ms-overflow-style: none;
		padding: 20px 0 32px;
		margin-left: -62px;
		padding-left: 62px;
	}

	.transcript-scroll::-webkit-scrollbar {
		display: none;
	}

	.fade-overlay {
		position: absolute;
		left: -62px;
		right: 0;
		height: 38px;
		pointer-events: none;
		z-index: 10;
	}

	.fade-overlay.top {
		top: 0;
		background: linear-gradient(to bottom, var(--k-canvas) 10%, transparent 100%);
	}

	.fade-overlay.bottom {
		bottom: 0;
		background: linear-gradient(to top, var(--k-canvas) 10%, transparent 100%);
	}

	.slide-from-right {
		animation: slide-right 210ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.slide-from-left {
		animation: slide-left 210ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	@keyframes slide-right {
		from { opacity: 0; transform: translateX(12px); }
		to { opacity: 1; transform: translateX(0); }
	}

	@keyframes slide-left {
		from { opacity: 0; transform: translateX(-12px); }
		to { opacity: 1; transform: translateX(0); }
	}

	@keyframes cite-in {
		from { opacity: 0; transform: translateY(-4px); }
		to { opacity: 1; transform: translateY(0); }
	}

	@keyframes step-enter {
		from { opacity: 0; transform: translateY(-3px); }
		to { opacity: 1; transform: translateY(0); }
	}

	@keyframes connector-grow {
		from {
			opacity: 0;
			transform: scaleY(0);
		}
		to {
			opacity: 1;
			transform: scaleY(1);
		}
	}

	@keyframes shimmer-sweep {
		0% { background-position: 150% 0; }
		100% { background-position: -50% 0; }
	}

	/* Exact Komma Enhance Timeline (render_enhance_timeline from note_editor.rs) */
	.enhance-timeline {
		display: grid;
		grid-template-rows: 1fr;
		opacity: 1;
		margin-bottom: 12px;
		transition:
			opacity 220ms ease,
			grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1),
			margin-bottom 260ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.enhance-timeline.fading {
		opacity: 0;
	}

	.enhance-timeline.collapsing {
		opacity: 0;
		grid-template-rows: 0fr;
		margin-bottom: 0;
	}

	.enhance-timeline-inner {
		overflow: hidden;
		display: flex;
		flex-direction: column;
		padding-bottom: 4px;
	}

	.enhance-step-block {
		display: flex;
		flex-direction: column;
	}

	.enhance-connector {
		width: 16px;
		height: 10px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.enhance-connector-line {
		width: 1px;
		height: 8px;
		background-color: var(--k-border);
		transform-origin: top center;
		animation: connector-grow 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.enhance-step-row {
		height: 20px;
		display: flex;
		align-items: center;
		gap: 8px;
		animation: step-enter 240ms cubic-bezier(0.22, 1, 0.36, 1) 60ms both;
	}

	.enhance-step-icon {
		width: 16px;
		height: 16px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--k-text-muted);
		flex-shrink: 0;
	}

	.enhance-step-icon.active {
		color: var(--k-text-secondary);
	}

	.enhance-step-text {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-width: 0;
	}

	.enhance-step-label {
		font-size: 13px;
		font-weight: 400;
		color: var(--k-text-secondary);
	}

	.enhance-step-label.shimmer {
		color: transparent;
		background-image: linear-gradient(
			90deg,
			var(--k-text-faint) 0%,
			var(--k-text-faint) 35%,
			var(--k-text-primary) 50%,
			var(--k-text-faint) 65%,
			var(--k-text-faint) 100%
		);
		background-size: 250% 100%;
		background-clip: text;
		-webkit-background-clip: text;
		animation: shimmer-sweep 1.75s linear infinite;
	}

	.enhance-step-detail {
		font-size: 12.5px;
		color: var(--k-text-faint);
	}

	.stream-in {
		animation: step-enter 240ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	/* Plain text speaker name while streaming -> fades cleanly into Komma glossy double-bevel chip */
	.speaker-inline {
		display: inline;
		border-radius: 7.5px;
		border: 1px solid transparent;
		transition:
			background 320ms ease,
			border-color 320ms ease,
			box-shadow 320ms ease,
			color 320ms ease,
			padding 280ms ease;
	}

	.speaker-inline.hydrated {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		height: 22px;
		padding: 0 6.5px;
		margin: 0 2px;
		font-family: var(--k-font-ui);
		font-size: 13.5px;
		font-weight: 500;
		line-height: 18px;
		vertical-align: -1px;
		animation: chip-hydrate 340ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.speaker-inline.hydrated.accent-slate {
		border-color: var(--chip-slate-outer);
		box-shadow: inset 0 0 0 1px var(--chip-slate-rim);
		background: linear-gradient(180deg, var(--chip-slate-top), var(--chip-slate-bottom));
		color: var(--sp-slate-text);
	}

	.speaker-inline.hydrated.accent-olive {
		border-color: var(--chip-olive-outer);
		box-shadow: inset 0 0 0 1px var(--chip-olive-rim);
		background: linear-gradient(180deg, var(--chip-olive-top), var(--chip-olive-bottom));
		color: var(--sp-olive-text);
	}

	.speaker-inline.hydrated.accent-apricot {
		border-color: var(--chip-apricot-outer);
		box-shadow: inset 0 0 0 1px var(--chip-apricot-rim);
		background: linear-gradient(180deg, var(--chip-apricot-top), var(--chip-apricot-bottom));
		color: var(--sp-apricot-text);
	}

	.chip-icon-fade {
		animation: chip-hydrate 340ms ease;
	}

	@keyframes chip-hydrate {
		from { opacity: 0.2; }
		to { opacity: 1; }
	}

	/* Enhanced Summary View + Verbatim Hover Citations */
	.summary-view {
		display: flex;
		flex-direction: column;
		gap: 1px;
	}

	.summary-heading {
		margin: 0 0 6px;
		font-size: 16.5px;
		font-weight: 600;
	}

	.summary-heading.second-heading {
		margin-top: 16px;
	}

	.summary-heading.ai-heading {
		color: var(--k-text-secondary);
	}

	.summary-heading.from-notes-heading {
		color: var(--k-text-primary);
	}

	.cite-block {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: 10px;
		padding: 6px 14px;
		margin: 0 -14px;
		border-radius: 11px;
		font-size: 14.5px;
		line-height: 1.48;
		color: var(--k-text-secondary);
		transition: background-color 130ms ease;
	}

	.cite-block.hovered {
		background-color: var(--k-hover);
	}

	.cite-block strong {
		font-weight: 600;
		color: inherit;
	}

	.cite-block.from-notes {
		color: var(--k-text-primary);
	}

	.cite-bullet {
		width: 4.5px;
		height: 4.5px;
		border-radius: 999px;
		background-color: var(--k-text-muted);
		margin-top: 9.5px;
		flex-shrink: 0;
	}

	.cite-text {
		flex: 1;
	}

	.verbatim-popover {
		position: absolute;
		top: calc(100% + 4px);
		left: 18px;
		z-index: 30;
		max-width: 460px;
		padding: 10px 13px;
		border-radius: 10px;
		background-color: var(--k-canvas);
		border: 1px solid var(--k-border);
		box-shadow: var(--k-shadow-lg);
		pointer-events: none;
		animation: cite-in 130ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.verbatim-meta {
		font-size: 12px;
		font-weight: 450;
		color: var(--k-text-muted);
		margin-bottom: 4px;
	}

	.verbatim-quote {
		font-size: 13.5px;
		line-height: 1.48;
		color: var(--k-text-primary);
	}

	/* Transcript View */
	.transcript-view {
		display: flex;
		flex-direction: column;
		gap: 7px;
	}

	.tr-group {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
	}

	.tr-group.has-prev {
		padding-top: 12px;
	}

	.tr-speaker-header {
		padding: 0 0 3px 4px;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 13.5px;
		font-weight: 450;
		line-height: 16px;
	}

	.tr-row {
		position: relative;
		width: 100%;
		display: flex;
		align-items: flex-start;
	}

	.tr-ts {
		position: absolute;
		left: -58px;
		top: 11px;
		width: 48px;
		text-align: right;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 13.5px;
		line-height: 16px;
		font-variant-numeric: tabular-nums;
	}

	.tr-ts.hidden {
		opacity: 0;
	}

	.tr-bubble {
		max-width: 100%;
		padding: 8px 13px;
		border-radius: 12px;
		border: 2px solid transparent;
		font-family: var(--k-font-ui);
		font-size: 14.5px;
		font-weight: 400;
		line-height: 1.5;
		text-align: left;
	}

	.tr-bubble.accent-slate { background-color: var(--sp-slate-bg); border-color: var(--sp-slate-bg); color: var(--sp-slate-text); }
	.tr-speaker-header.accent-slate, .tr-ts.accent-slate, .tr-ts-pinned.accent-slate { color: var(--sp-slate-muted); }

	.tr-bubble.accent-olive { background-color: var(--sp-olive-bg); border-color: var(--sp-olive-bg); color: var(--sp-olive-text); }
	.tr-speaker-header.accent-olive, .tr-ts.accent-olive, .tr-ts-pinned.accent-olive { color: var(--sp-olive-muted); }

	.tr-bubble.accent-apricot { background-color: var(--sp-apricot-bg); border-color: var(--sp-apricot-bg); color: var(--sp-apricot-text); }
	.tr-speaker-header.accent-apricot, .tr-ts.accent-apricot, .tr-ts-pinned.accent-apricot { color: var(--sp-apricot-muted); }

	.tr-bubble.accent-unknown { background-color: var(--sp-unknown-bg); border-color: var(--sp-unknown-bg); color: var(--sp-unknown-text); }
	.tr-speaker-header.accent-unknown, .tr-ts.accent-unknown, .tr-ts-pinned.accent-unknown { color: var(--sp-unknown-muted); }

	/* Read-only Jotted Notes View */
	.notes-view {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.note-block {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: 10px;
		font-size: 14.5px;
		line-height: 1.44;
		color: var(--k-text-primary);
		text-align: left;
	}

	.block-hash {
		position: absolute;
		left: -22px;
		color: var(--k-text-faint);
		font-weight: 500;
		user-select: none;
	}

	.heading-text {
		font-size: 16.5px;
		font-weight: 600;
	}

	.bullet-dot {
		width: 5px;
		height: 5px;
		border-radius: 999px;
		background-color: var(--k-text-muted);
		margin-top: 9px;
		margin-left: 4px;
		flex-shrink: 0;
	}

	/* iPhone & Mobile Adaptations */
	@media (max-width: 768px) {
		.mockup-frame {
			padding: 8px 8px 0;
			border-radius: 16px;
			margin-top: 28px;
		}

		.komma-window {
			height: 560px;
			border-radius: 10px 10px 0 0;
		}

		.chrome-left,
		.chrome-left.collapsed {
			width: auto;
			border-right: none;
			padding-left: 6px;
		}

		.chrome-left::after {
			content: '';
			position: absolute;
			left: 0;
			right: 0;
			bottom: 0;
			height: 1px;
			background-color: var(--k-border);
		}

		.desktop-sidebar-btn,
		.chrome-sep,
		.window-controls {
			display: none;
		}

		.folder-tab {
			min-width: 48px;
			padding: 0 10px;
			font-size: 12.5px;
		}

		.folder-tab.active {
			flex-shrink: 0;
			min-width: 152px;
			max-width: 210px;
			padding: 0 13px;
		}

		.folder-tab:not(.active) {
			min-width: 0;
			flex: 1 2 52px;
		}

		.mobile-sidebar-btn {
			display: inline-flex;
		}

		.sidebar,
		.sidebar.collapsed {
			position: absolute;
			inset: 0 auto 0 0;
			z-index: 40;
			width: 236px;
			padding: 10px 6px;
			opacity: 1;
			border-right: 1px solid var(--k-border);
			transform: translateX(-100%);
			box-shadow: var(--k-shadow-lg);
			transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
		}

		.sidebar.mobile-open {
			transform: translateX(0);
		}

		.mobile-drawer-backdrop {
			display: block;
			position: absolute;
			inset: 0;
			z-index: 35;
			background: rgba(0, 0, 0, 0.25);
		}

		.note-canvas {
			padding: 18px 14px 0 14px;
		}

		.note-title {
			font-size: clamp(1.375rem, 5.2vw, 1.75rem);
		}

		.note-toolbar {
			flex-wrap: nowrap;
			gap: 6px;
		}

		.toolbar-left,
		.toolbar-right {
			gap: 4px;
		}

		.view-toggle {
			height: 28px;
			border-radius: 8px;
		}

		.vtab-btn {
			height: 26px;
			border-radius: 7px;
		}

		.vtab-icon-box {
			width: 26px;
			height: 26px;
		}

		.vtab-label {
			font-size: 12px;
			gap: 3px;
		}

		.vtab-label.open {
			padding-right: 7px;
		}

		.space-badge-static,
		.tb-action-static {
			width: 27px;
			height: 27px;
			border-radius: 8px;
		}

		.tb-action-static .icon-18 {
			font-size: 15px;
		}

		.tb-action-static .icon-17 {
			font-size: 14px;
		}

		.content-scroll {
			margin: 0 -10px;
			padding: 10px 10px 88px;
		}

		.summary-stage .content-scroll {
			padding-top: 26px;
		}

		.transcript-scroll {
			margin-left: 0;
			padding-left: 42px;
		}

		.fade-overlay {
			left: 0;
		}

		.pinned-ts-clip {
			left: 2px;
			width: 36px;
		}

		.tr-ts {
			left: -40px;
			width: 36px;
			font-size: 11px;
		}

		.tr-ts-pinned {
			left: 0;
			width: 36px;
			font-size: 11px;
		}

		.verbatim-popover {
			left: 0;
			right: 0;
			max-width: none;
		}
	}

	@media (max-width: 520px) {
		.chrome-left,
		.chrome-left.collapsed {
			gap: 1px;
			padding-left: 4px;
		}

		.tb-btn {
			width: 26px;
			height: 26px;
		}

		.tab-bar {
			padding-left: 6px;
		}

		.folder-tab:first-child,
		.folder-tab:last-child {
			display: none;
		}

		.folder-tab:nth-child(2) {
			margin-left: 0;
		}

		.folder-tab.active {
			min-width: 148px;
			max-width: 196px;
			padding: 0 12px;
		}

		.folder-tab:not(.active) {
			min-width: 56px;
			padding: 0 9px;
			font-size: 11.5px;
		}

		.toolbar-left,
		.toolbar-right {
			gap: 3px;
		}

		.view-toggle {
			height: 24px;
			border-radius: 7px;
		}

		.vtab-btn {
			height: 22px;
			border-radius: 6px;
		}

		.vtab-icon-box {
			width: 22px;
			height: 22px;
		}

		.vtab-icon-box .svg-icon {
			font-size: 12px;
		}

		.vtab-label {
			font-size: 11px;
			gap: 3px;
		}

		.vtab-label.open {
			padding-right: 6px;
		}

		.space-badge-static,
		.tb-action-static {
			width: 24px;
			height: 24px;
			border-radius: 7px;
		}

		.space-badge-static .svg-icon,
		.tb-action-static .svg-icon {
			font-size: 12.5px;
		}
	}
</style>
