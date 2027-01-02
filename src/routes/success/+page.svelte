<script module lang="ts">
	export const COPY_SUCCESS_MESSAGE = 'License key copied to clipboard.';
	export const COPY_ERROR_MESSAGE =
		'Could not copy automatically. Select the license key to copy it manually.';
	export const COPY_SUCCESS_RESET_MS = 1800;
	export const COPY_ERROR_RESET_MS = 4000;

	export interface CopyKeyControllerOptions {
		writeText: (text: string) => Promise<void>;
		setCopiedKey: (value: boolean) => void;
		getStatusMessage: () => string;
		setStatusMessage: (message: string) => void;
		scheduleTimeout?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
		clearScheduledTimeout?: (handle: ReturnType<typeof setTimeout>) => void;
		scheduleFrame?: (fn: () => void) => number;
		cancelFrame?: (handle: number) => void;
	}

	export function createCopyKeyController(options: CopyKeyControllerOptions) {
		const scheduleTimeout =
			options.scheduleTimeout ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
		const clearScheduledTimeout =
			options.clearScheduledTimeout ??
			((handle: ReturnType<typeof setTimeout>) => clearTimeout(handle));
		const scheduleFrame =
			options.scheduleFrame ??
			((fn: () => void) => {
				if (typeof requestAnimationFrame === 'function') {
					return requestAnimationFrame(fn);
				}
				fn();
				return 0;
			});
		const cancelFrame =
			options.cancelFrame ??
			((handle: number) => {
				if (typeof cancelAnimationFrame === 'function') {
					cancelAnimationFrame(handle);
				}
			});

		let resetTimer: ReturnType<typeof setTimeout> | null = null;
		let frameHandle: number | null = null;
		let attemptId = 0;
		let disposed = false;

		function clearPendingReset() {
			if (resetTimer !== null) {
				clearScheduledTimeout(resetTimer);
				resetTimer = null;
			}
		}

		function clearPendingFrame() {
			if (frameHandle !== null) {
				cancelFrame(frameHandle);
				frameHandle = null;
			}
		}

		function announceStatus(message: string) {
			clearPendingFrame();
			if (options.getStatusMessage() !== '') {
				options.setStatusMessage('');
				frameHandle = scheduleFrame(() => {
					frameHandle = null;
					if (disposed) return;
					options.setStatusMessage(message);
				});
			} else {
				options.setStatusMessage(message);
			}
		}

		async function copyKey(licenseKey: string | null) {
			if (!licenseKey || disposed) return;

			const currentAttempt = ++attemptId;
			clearPendingReset();
			clearPendingFrame();

			try {
				await options.writeText(licenseKey);
				if (disposed || currentAttempt !== attemptId) return;

				options.setCopiedKey(true);
				announceStatus(COPY_SUCCESS_MESSAGE);
				resetTimer = scheduleTimeout(() => {
					resetTimer = null;
					if (disposed) return;
					options.setCopiedKey(false);
					options.setStatusMessage('');
				}, COPY_SUCCESS_RESET_MS);
			} catch {
				if (disposed || currentAttempt !== attemptId) return;

				options.setCopiedKey(false);
				announceStatus(COPY_ERROR_MESSAGE);
				resetTimer = scheduleTimeout(() => {
					resetTimer = null;
					if (disposed) return;
					options.setStatusMessage('');
				}, COPY_ERROR_RESET_MS);
			}
		}

		function dispose() {
			disposed = true;
			clearPendingReset();
			clearPendingFrame();
		}

		return { copyKey, dispose };
	}

	export const LICENSE_READY_MESSAGE = 'Your license key is ready.';
	export const LICENSE_RETRY_MESSAGE =
		'License key is still being generated. Select Refresh key in a moment, or check your email from billing@komma.so.';
	export const LICENSE_RETRY_NO_REFRESH_MESSAGE =
		'License key is still being generated. Check your email from billing@komma.so.';

	export interface LicenseStatusPayload {
		licenseKey: string | null;
	}

	export interface LicenseStatusControllerOptions {
		setPending: (pending: boolean) => void;
		setStatusMessage: (message: string) => void;
		scheduleFrame?: (fn: () => void) => number;
		cancelFrame?: (handle: number) => void;
	}

	export function createLicenseStatusController(options: LicenseStatusControllerOptions) {
		const scheduleFrame =
			options.scheduleFrame ??
			((fn: () => void) => {
				if (typeof requestAnimationFrame === 'function') {
					return requestAnimationFrame(fn);
				}
				fn();
				return 0;
			});
		const cancelFrame =
			options.cancelFrame ??
			((handle: number) => {
				if (typeof cancelAnimationFrame === 'function') {
					cancelAnimationFrame(handle);
				}
			});

		let frameHandle: number | null = null;
		let observationId = 0;
		let disposed = false;

		function clearPendingFrame() {
			if (frameHandle !== null) {
				cancelFrame(frameHandle);
				frameHandle = null;
			}
		}

		function announce(message: string, currentObservation: number) {
			clearPendingFrame();
			frameHandle = scheduleFrame(() => {
				frameHandle = null;
				if (disposed || currentObservation !== observationId) return;
				options.setStatusMessage(message);
			});
		}

		function observe(params: {
			status: 'paid' | 'pending' | 'preview';
			checkoutId: string | null;
			licensePromise: Promise<LicenseStatusPayload>;
		}) {
			const currentObservation = ++observationId;
			clearPendingFrame();

			if (disposed || params.status !== 'paid') {
				options.setPending(false);
				options.setStatusMessage('');
				return;
			}

			options.setPending(true);
			options.setStatusMessage('');

			const fallbackMessage = params.checkoutId
				? LICENSE_RETRY_MESSAGE
				: LICENSE_RETRY_NO_REFRESH_MESSAGE;

			params.licensePromise.then(
				(license) => {
					if (disposed || currentObservation !== observationId) return;
					options.setPending(false);
					announce(
						license?.licenseKey ? LICENSE_READY_MESSAGE : fallbackMessage,
						currentObservation
					);
				},
				() => {
					if (disposed || currentObservation !== observationId) return;
					options.setPending(false);
					announce(fallbackMessage, currentObservation);
				}
			);
		}

		function dispose() {
			disposed = true;
			observationId++;
			clearPendingFrame();
		}

		return { observe, dispose };
	}
</script>

<script lang="ts">
	import kommaCelebration from '#lib/assets/kommagraphiccelebration.png?w=320;160&enhanced';
	import kommaLogo from '#lib/assets/kommatransparent.png?w=128;64&enhanced';
	import Tooltip from '#lib/components/Tooltip.svelte';
	import {
		DOWNLOADS_LIVE,
		detectDesktopOs,
		type DesktopOs
	} from '#lib/data/downloads.ts';
	import type { PageProps } from './$types';

	const DEFAULT_ACTIVATIONS_LIMIT = 2;

	let { data }: PageProps = $props();
	let receipt = $derived(data.receipt);

	let os = $state<DesktopOs>('windows');
	let copiedKey = $state(false);
	let copyStatusMessage = $state('');
	let licensePendingOverride = $state<boolean | null>(null);
	let licensePending = $derived(licensePendingOverride ?? receipt.status === 'paid');
	let licenseStatusMessage = $state('');
	let confettiCanvas = $state<HTMLCanvasElement | null>(null);

	$effect(() => {
		os = detectDesktopOs();
	});

	const copyController = createCopyKeyController({
		writeText: async (text) => {
			if (typeof navigator === 'undefined' || typeof navigator.clipboard?.writeText !== 'function') {
				throw new Error('Clipboard API unavailable');
			}
			await navigator.clipboard.writeText(text);
		},
		setCopiedKey: (value) => {
			copiedKey = value;
		},
		getStatusMessage: () => copyStatusMessage,
		setStatusMessage: (message) => {
			copyStatusMessage = message;
		}
	});

	$effect(() => {
		return () => {
			copyController.dispose();
		};
	});

	$effect(() => {
		const licenseStatusController = createLicenseStatusController({
			setPending: (pending) => {
				licensePendingOverride = pending;
			},
			setStatusMessage: (message) => {
				licenseStatusMessage = message;
			}
		});

		licenseStatusController.observe({
			status: receipt.status,
			checkoutId: receipt.checkoutId,
			licensePromise: data.license
		});

		return () => {
			licenseStatusController.dispose();
		};
	});

	function copyKey(licenseKey: string | null) {
		return copyController.copyKey(licenseKey);
	}

	function refreshReceipt() {
		window.location.reload();
	}

	$effect(() => {
		const canvas = confettiCanvas;
		if (!canvas) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const width = window.innerWidth;
		const height = window.innerHeight;
		canvas.width = Math.floor(width * dpr);
		canvas.height = Math.floor(height * dpr);
		ctx.scale(dpr, dpr);

		const colors = ['#89c4e6', '#9ec97c', '#dd88c1', '#e8c574', '#7ab7d9'];
		const particles = Array.from({ length: 68 }, (_, i) => {
			const fromLeft = i % 2 === 0;
			const angle = fromLeft
				? -Math.PI / 3 + (Math.random() - 0.5) * 0.75
				: (-2 * Math.PI) / 3 + (Math.random() - 0.5) * 0.75;
			const speed = 6 + Math.random() * 7.5;
			return {
				x: fromLeft ? width * 0.2 : width * 0.8,
				y: height * 0.28 + (Math.random() - 0.5) * 40,
				vx: Math.cos(angle) * speed,
				vy: Math.sin(angle) * speed - 2,
				w: 5 + Math.random() * 5,
				h: 3 + Math.random() * 4,
				rot: Math.random() * Math.PI * 2,
				vrot: (Math.random() - 0.5) * 0.18,
				color: colors[i % colors.length],
				life: 1
			};
		});

		let rafId = 0;
		let frame = 0;

		const tick = () => {
			frame++;
			ctx.clearRect(0, 0, width, height);
			let alive = false;
			for (const p of particles) {
				p.x += p.vx;
				p.y += p.vy;
				p.vy += 0.21;
				p.vx *= 0.992;
				p.rot += p.vrot;
				if (frame > 75) p.life = Math.max(0, p.life - 0.02);
				if (p.life <= 0 || p.y > height + 30) continue;
				alive = true;
				ctx.save();
				ctx.globalAlpha = p.life * 0.88;
				ctx.translate(p.x, p.y);
				ctx.rotate(p.rot);
				ctx.fillStyle = p.color;
				ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
				ctx.restore();
			}
			if (alive && frame < 190) {
				rafId = requestAnimationFrame(tick);
			} else {
				ctx.clearRect(0, 0, width, height);
			}
		};

		rafId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(rafId);
	});
</script>

<svelte:head>
	<title>Receipt | Komma</title>
	<meta name="robots" content="noindex, nofollow" />
	<meta name="referrer" content="no-referrer" />
	<meta
		name="description"
		content="Your Komma license receipt and activation key. Activate Komma on up to 2 personal computers."
	/>
</svelte:head>

<canvas bind:this={confettiCanvas} class="confetti-canvas" aria-hidden="true"></canvas>

<section class="receipt-page">
	<div class="celebration-header">
		<enhanced:img
			src={kommaCelebration}
			alt="Komma celebrating mascot"
			sizes="(max-width: 768px) 120px, 144px"
			class="celebration-graphic"
		/>
	</div>

	<article class="paper-sheet" aria-label="Komma license receipt">
		<div class="paper-body">
			<p class="paper-intro">
				Thank you for supporting independent, offline-first software. Your license covers up to
				{#await data.license}{DEFAULT_ACTIVATIONS_LIMIT}{:then license}{license.activationsLimit}{:catch}{DEFAULT_ACTIVATIONS_LIMIT}{/await}
				personal computers across Windows, macOS, and Linux, with a copy sent to your inbox from
				billing@komma.so.
			</p>

			<div class="paper-emblem">
				<enhanced:img src={kommaLogo} alt="Komma" sizes="32px" class="receipt-logo" />
			</div>

			<h1 class="paper-headline">
				Thank you for<br />purchasing Komma.
			</h1>

			<div class="paper-tear-line" aria-hidden="true"></div>

			<div class="receipt-meta-bar">
				<span class="receipt-no">RECEIPT Nº {receipt.receiptNumber}</span>
				<span class="receipt-status">
					{receipt.status === 'paid' ? 'ACTIVATED' : 'CONFIRMED'}
				</span>
			</div>

			<dl class="receipt-ledger">
				<div class="ledger-row">
					<dt>ITEM</dt>
					<dd>Komma Desktop · License key</dd>
				</div>
				<div class="ledger-row">
					<dt>TOTAL</dt>
					<dd>{receipt.amountFormatted} {receipt.currency}</dd>
				</div>
				<div class="ledger-row">
					<dt>DATE</dt>
					<dd>{receipt.dateFormatted}</dd>
				</div>
				<div class="ledger-row">
					<dt>SEATS</dt>
					<dd>
						{#await data.license}{DEFAULT_ACTIVATIONS_LIMIT}{:then license}{license.activationsLimit}{:catch}{DEFAULT_ACTIVATIONS_LIMIT}{/await}
						personal computers (Windows, macOS &amp; Linux)
					</dd>
				</div>
				{#if receipt.customerEmail}
					<div class="ledger-row">
						<dt>EMAIL</dt>
						<dd>{receipt.customerEmail}</dd>
					</div>
				{/if}
			</dl>

			<div class="key-section">
				<p class="sr-only" role="status" aria-live="polite" aria-atomic="true">
					{copyStatusMessage}
				</p>
				<p class="sr-only" role="status" aria-live="polite" aria-atomic="true">
					{licenseStatusMessage}
				</p>
				{#if receipt.status === 'paid'}
					<div class="key-content" aria-busy={licensePending}>
						{#await data.license}
							<div class="key-head">
								<span class="key-label">LICENSE KEY</span>
							</div>
							<p class="key-pending">
								Loading your license key… You can also check your email from billing@komma.so.
							</p>
						{:then license}
							<div class="key-head">
								<span class="key-label">LICENSE KEY</span>
								{#if !license.licenseKey && receipt.checkoutId}
									<button type="button" class="refresh-key-btn" onclick={refreshReceipt}>
										Refresh key
									</button>
								{/if}
							</div>

							{#if license.licenseKey}
								<div class="inline-copy-row key-value-row">
									<code class="key-value">{license.licenseKey}</code>
									<button
										type="button"
										class="inline-copy-btn"
										aria-label={copiedKey ? 'Copied license key' : 'Copy license key'}
										title={copiedKey ? 'Copied' : 'Copy license key'}
										onclick={() => copyKey(license.licenseKey)}
									>
										{#if copiedKey}
											<svg
												xmlns="http://www.w3.org/2000/svg"
												width="1em"
												height="1em"
												viewBox="0 0 24 24"
												aria-hidden="true"
												focusable="false"
											>
												<path
													fill="none"
													stroke="currentColor"
													stroke-linecap="round"
													stroke-linejoin="round"
													stroke-width="1.75"
													d="m5 13.26l2.586 2.697C8.252 16.652 8.586 17 9 17s.748-.348 1.414-1.043L19 7"
												/>
											</svg>
										{:else}
											<svg
												xmlns="http://www.w3.org/2000/svg"
												width="1em"
												height="1em"
												viewBox="0 0 24 24"
												aria-hidden="true"
												focusable="false"
											>
												<path d="M0 0h24v24H0z" fill="none" />
												<g
													fill="none"
													stroke="currentColor"
													stroke-linecap="round"
													stroke-linejoin="round"
													stroke-width="1.5"
												>
													<path
														d="M7 11V9c0-3.3 0-4.95 1.025-5.975S10.7 2 14 2s4.95 0 5.975 1.025S21 5.7 21 9v2c0 3.3 0 4.95-1.025 5.975S17.3 18 14 18s-4.95 0-5.975-1.025S7 14.3 7 11"
													/>
													<path d="M3 6v9c0 3.3 0 4.95 1.025 5.975S6.7 22 10 22h7" />
												</g>
											</svg>
										{/if}
									</button>
								</div>
							{:else}
								<p class="key-pending">
									Generating your license key now. Click Refresh key in a moment, or check your
									email from billing@komma.so.
								</p>
							{/if}
						{:catch}
							<div class="key-head">
								<span class="key-label">LICENSE KEY</span>
								{#if receipt.checkoutId}
									<button type="button" class="refresh-key-btn" onclick={refreshReceipt}>
										Refresh key
									</button>
								{/if}
							</div>
							<p class="key-pending">
								Generating your license key now. Click Refresh key in a moment, or check your email
								from billing@komma.so.
							</p>
						{/await}
					</div>
				{:else}
					<div class="key-head">
						<span class="key-label">LICENSE KEY</span>
						{#if receipt.checkoutId}
							<button type="button" class="refresh-key-btn" onclick={refreshReceipt}>
								Refresh key
							</button>
						{/if}
					</div>

					{#if receipt.checkoutId}
						<p class="key-pending">
							Generating your license key now. Click Refresh key in a moment, or check your email
							from billing@komma.so.
						</p>
					{:else}
						<p class="key-pending">
							Your license key appears right here immediately after checkout and is emailed to you
							automatically.
						</p>
					{/if}
				{/if}
			</div>

			<div class="paper-tear-line paper-tear-line-footer" aria-hidden="true"></div>

			<div class="paper-footer">
				{#snippet receiptOsIcon()}
					<span class="os-icon" aria-hidden="true">
						{#if os === 'macos'}
							<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 1024 1024">
								<path d="M0 0h1024v1024H0z" fill="none" />
								<path
									fill="currentColor"
									d="M747.4 535.7c-.4-68.2 30.5-119.6 92.9-157.5c-34.9-50-87.7-77.5-157.3-82.8c-65.9-5.2-138 38.4-164.4 38.4c-27.9 0-91.7-36.6-141.9-36.6C273.1 298.8 163 379.8 163 544.6c0 48.7 8.9 99 26.7 150.8c23.8 68.2 109.6 235.3 199.1 232.6c46.8-1.1 79.9-33.2 140.8-33.2c59.1 0 89.7 33.2 141.9 33.2c90.3-1.3 167.9-153.2 190.5-221.6c-121.1-57.1-114.6-167.2-114.6-170.7m-105.1-305c50.7-60.2 46.1-115 44.6-134.7c-44.8 2.6-96.6 30.5-126.1 64.8c-32.5 36.8-51.6 82.3-47.5 133.6c48.4 3.7 92.6-21.2 129-63.7"
								/>
							</svg>
						{:else if os === 'linux'}
							<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 2048 2048">
								<path d="M0 0h2048v2048H0z" fill="none" />
								<path
									fill="currentColor"
									d="M1700 1428q32 14 48 38t23 58q4 20 9 37t12 32t16 29t24 31q13 14 23 36t10 42q0 23-12 39t-30 28q-23 16-48 28t-50 25q-41 20-71 42t-60 56q-16 18-36 35t-44 32t-49 22t-50 9q-58 0-96-20t-66-73q-8-15-16-19t-26-7q-51-4-101-8t-102-4q-42 0-86 7t-87 17q-9 2-18 15t-25 29t-43 28t-71 13q-33 0-71-7t-68-23q-62-31-122-42t-127-20q-23-3-44-8t-37-17t-25-28t-10-45q0-31 8-60t9-61q0-22-3-43t-4-45q0-51 24-75t70-38q22-7 38-19t30-26t26-31t27-34q3-4 3-9q0-12-1-23t-2-24q0-68 21-137t55-135t76-127t83-113q58-74 87-154t30-174q0-40-4-79t-4-80q0-80 18-144t56-110t99-69t146-25q101 0 161 40t92 105t41 145t10 162v17q0 41 1 73t8 63t21 62t42 67q48 63 98 127t91 132t67 142t27 160q0 69-21 133M861 386q14 0 23 7t14 19t7 24t2 25q0 10-3 16t-9 11t-12 10t-12 12q-7 11-19 18t-23 15t-20 17t-9 25q0 9 9 15q24 16 34 39t22 45t31 37t59 15h6q40-2 76-21t72-40q5-3 13-6t13-7l73-57q2-7 3-13t2-14q0-11-5-18t-12-12t-17-7t-18-5q-24-5-45-18t-44-20q-4-1-6-6t-4-12t-1-13t-1-10q0-12 2-25t9-25t16-18t26-7q31 0 45 23t15 50q0 13-5 23t-5 22q0 8 5 11t13 4q23 0 30-11t8-33q0-23-4-51t-16-52t-31-40t-49-16q-52 0-75 26t-24 78q0 15 2 30t2 30q0 5-1 5t-6-2t-12-5t-15-5t-16-2q-2 0-10 1t-16 1q-14 0-14-5q0-15-2-38t-10-46t-20-38t-36-16q-17 0-29 11t-21 26t-11 34t-4 32q0 6 2 21t7 31t11 28t14 12q5 0 13-7t8-13q0-3-3-4t-6-1q-7 0-12-7t-8-16t-6-19t-2-15q0-20 9-36t33-17M643 1943q24 0 47-4t43-16t30-31t12-48q0-18-6-35t-17-32q-12-19-26-36t-26-36q-19-28-37-55t-36-57q-16-26-30-52t-34-51q-12-15-28-27t-37-12q-22 0-38 14t-33 34t-38 39t-54 30q-26 8-40 22t-14 43q0 20 3 40t4 40q0 27-8 51t-8 47q0 27 19 38t43 15q30 5 57 8t53 9t52 13t55 22q6 3 18 7t27 9t28 8t19 3m366-120q28 0 60-6t64-17t61-26t52-33q2-2 4-6t3-8v-1q6-22 10-48t7-53t7-53t7-51q4-27 10-52t16-47t27-39t44-32v-2l-1-3q0-9 6-19t15-21t19-17t21-10q-6-24-13-48t-12-48q-6-36-12-61t-14-46t-23-41t-37-48q-11-13-15-20t-6-25q-1-7-6-26t-13-44t-18-52t-22-49t-22-37t-21-15q-24 0-57 19t-70 42t-72 43t-63 19q-30 0-55-19t-46-44t-35-43t-21-20q-8 0-9 12t-1 27v17q0 6-2 8q-11 23-24 45t-26 45t-20 47t-8 50q0 15 2 30t10 29l-2 4q-8 11-17 20t-17 21q-37 55-52 119t-16 130q0 17 2 34t2 34q0 5-1 11t-1 11q17 1 40 14t50 33t51 46t46 51t32 50t13 41q0 26-16 42t-40 26q17 30 42 51t54 34t63 19t66 6m401 142q21 0 41-6q31-9 57-26t48-42q27-31 57-54t68-42q17-8 33-15t33-17q11-7 21-17t10-24q0-8-3-15t-9-15q-15-21-26-39t-19-38t-16-40t-14-45q-1-5-7-13q-21-30-59-30q-18 0-34 9t-34 19t-36 19t-38 9t-33-10t-22-27t-15-33t-12-33q-8 13-18 24t-16 26q-13 30-16 67q-5 58-13 113t-27 110q-5 16-8 35t-4 37q0 49 30 81t81 32"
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
				{/snippet}

				{#if DOWNLOADS_LIVE}
					<a href="/download" class="download-cta">
						{@render receiptOsIcon()}
						<span>Download Komma</span>
					</a>
				{:else}
					<Tooltip text="Komma is almost ready for download" delay={80}>
						<button type="button" class="download-cta blocked" aria-disabled="true">
							{@render receiptOsIcon()}
							<span>Download Komma</span>
						</button>
					</Tooltip>
				{/if}
			</div>
		</div>
	</article>
</section>

<style>
	.confetti-canvas {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 90;
	}

	.receipt-page {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(24px, 4.5vh, 52px) clamp(16px, 3vw, 32px) clamp(48px, 8vh, 88px);
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.celebration-header {
		margin-bottom: clamp(16px, 2.5vh, 24px);
		display: flex;
		justify-content: center;
	}

	.celebration-graphic {
		height: clamp(6.6rem, 13vw, 8.8rem);
		width: auto;
		display: block;
		user-select: none;
		pointer-events: none;
	}

	.paper-sheet {
		position: relative;
		width: 100%;
		max-width: 560px;
		background-color: var(--bg-elevated);
		border: 1px solid var(--border-default);
		border-radius: 20px;
		overflow: hidden;
		box-shadow:
			0 10px 26px -12px rgba(20, 20, 19, 0.045),
			0 2px 5px rgba(20, 20, 19, 0.025);
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .paper-sheet {
			background-color: var(--bg-secondary);
			box-shadow:
				0 12px 28px -12px rgba(0, 0, 0, 0.24),
				0 2px 5px rgba(0, 0, 0, 0.14);
		}
	}

	:global(:root[data-theme='dark']) .paper-sheet {
		background-color: var(--bg-secondary);
		box-shadow:
			0 12px 28px -12px rgba(0, 0, 0, 0.24),
			0 2px 5px rgba(0, 0, 0, 0.14);
	}

	.paper-body {
		padding: clamp(28px, 4.5vw, 44px) clamp(24px, 4.5vw, 44px) clamp(28px, 4vw, 40px);
		display: flex;
		flex-direction: column;
	}

	.paper-intro {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		font-weight: 450;
		line-height: 1.58;
		color: var(--text-secondary);
		max-width: 48ch;
	}

	.paper-emblem {
		margin: clamp(22px, 3.2vh, 32px) 0 clamp(18px, 2.6vh, 26px);
		padding-top: 50px;
		padding-bottom: 120px;
		display: flex;
		justify-content: center;
	}

	.receipt-logo {
		height: 39px;
		width: auto;
		max-width: 100%;
		object-fit: contain;
		display: block;
		filter: var(--logo-filter);
		user-select: none;
		pointer-events: none;
	}

	.paper-headline {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1.85rem, 4.2vw, 2.65rem);
		font-weight: 400;
		line-height: 1.06;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.paper-tear-line {
		margin: clamp(24px, 3.6vh, 34px) 0 18px;
		height: 1px;
		width: 100%;
		background-image: repeating-linear-gradient(
			to right,
			var(--text-primary) 0 5px,
			transparent 5px 9px
		);
	}

	.receipt-meta-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 14px;
	}

	.inline-copy-row {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-width: 0;
	}

	.inline-copy-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 24px;
		min-height: 24px;
		padding: 4px;
		border-radius: 6px;
		color: var(--text-muted);
		font-size: 0.9375rem;
		line-height: 1;
		flex-shrink: 0;
		transition:
			color 140ms ease,
			background-color 140ms ease;
	}

	.inline-copy-btn:hover {
		color: var(--text-primary);
		background-color: var(--bg-hover);
	}

	.receipt-no {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		color: var(--text-primary);
	}

	.receipt-status {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.71875rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		color: #5b9949;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .receipt-status {
			color: #8fd179;
		}
	}

	:global(:root[data-theme='dark']) .receipt-status {
		color: #8fd179;
	}

	.receipt-ledger {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 7px;
	}

	.ledger-row {
		display: grid;
		grid-template-columns: 76px minmax(0, 1fr);
		gap: 12px;
		align-items: baseline;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.78125rem;
		line-height: 1.45;
	}

	.ledger-row dt {
		color: var(--text-primary);
		font-weight: 600;
		letter-spacing: 0.03em;
	}

	.ledger-row dd {
		margin: 0;
		color: var(--text-primary);
		opacity: 0.9;
		word-break: break-word;
	}

	.key-section {
		margin-top: 22px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.key-content {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.key-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.key-label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		color: var(--text-primary);
	}

	.refresh-key-btn {
		font-family: var(--font-sans);
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--text-primary);
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-default);
		border-radius: 7px;
		padding: 3px 10px;
		transition: background-color 140ms ease;
	}

	.refresh-key-btn:hover {
		background-color: var(--bg-hover);
	}

	.key-value-row {
		max-width: 100%;
	}

	.key-value {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.9375rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		color: var(--text-primary);
		opacity: 0.9;
		word-break: break-all;
		user-select: all;
	}

	.key-pending {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 0.8125rem;
		line-height: 1.5;
		color: var(--text-secondary);
	}

	.paper-tear-line-footer {
		margin: 24px 0 22px;
	}

	.paper-footer {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.download-cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		height: 38px;
		padding: 0 18px;
		border-radius: 12px;
		background-color: var(--accent);
		color: var(--text-primary);
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 500;
		transition: background-color 140ms ease;
	}

	.download-cta.blocked {
		opacity: 0.72;
		cursor: not-allowed;
	}

	.download-cta.blocked:hover,
	.download-cta.blocked:active {
		background-color: var(--accent);
		opacity: 0.72;
	}

	.os-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 1rem;
		line-height: 1;
	}

	@media (max-width: 600px) {
		.receipt-page {
			padding: 20px 12px 44px;
		}

		.ledger-row {
			grid-template-columns: 64px minmax(0, 1fr);
			gap: 8px;
		}
	}
</style>
