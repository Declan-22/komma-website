<script lang="ts">
	import kommaCelebration from '#lib/assets/kommagraphiccelebration.png';
	import kommaLogo from '#lib/assets/kommatransparent.png';
	import Tooltip from '#lib/components/Tooltip.svelte';
	import {
		DOWNLOADS_LIVE,
		detectDesktopOs,
		type DesktopOs
	} from '#lib/data/downloads.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let receipt = $derived(data.receipt);

	let os = $state<DesktopOs>('windows');
	let copiedKey = $state(false);
	let confettiCanvas = $state<HTMLCanvasElement | null>(null);

	$effect(() => {
		os = detectDesktopOs();
	});

	async function copyKey() {
		if (!receipt.licenseKey) return;
		try {
			await navigator.clipboard.writeText(receipt.licenseKey);
			copiedKey = true;
			setTimeout(() => {
				copiedKey = false;
			}, 1800);
		} catch {
			// Ignore clipboard failures
		}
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
	<meta
		name="description"
		content="Your Komma license receipt and activation key. Activate Komma on up to 2 personal computers."
	/>
</svelte:head>

<canvas bind:this={confettiCanvas} class="confetti-canvas" aria-hidden="true"></canvas>

<section class="receipt-page">
	<div class="celebration-header">
		<img
			src={kommaCelebration}
			alt="Komma celebrating mascot"
			class="celebration-graphic"
		/>
	</div>

	<article class="paper-sheet" aria-label="Komma license receipt">
		<div class="paper-body">
			<p class="paper-intro">
				Thank you for supporting independent, offline-first software. Your license covers up to
				{receipt.activationsLimit} personal computers across Windows, macOS, and Linux, with a copy sent to
				your inbox from billing@komma.so.
			</p>

			<div class="paper-emblem">
				<img src={kommaLogo} alt="Komma" class="receipt-logo" />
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
					<dd>{receipt.activationsLimit} personal computers (Windows, macOS &amp; Linux)</dd>
				</div>
				{#if receipt.customerEmail}
					<div class="ledger-row">
						<dt>EMAIL</dt>
						<dd>{receipt.customerEmail}</dd>
					</div>
				{/if}
			</dl>

			<div class="key-section">
				<div class="key-head">
					<span class="key-label">LICENSE KEY</span>
					{#if !receipt.licenseKey && receipt.checkoutId}
						<button type="button" class="refresh-key-btn" onclick={refreshReceipt}>
							Refresh key
						</button>
					{/if}
				</div>

				{#if receipt.licenseKey}
					<div class="inline-copy-row key-value-row">
						<code class="key-value">{receipt.licenseKey}</code>
						<button
							type="button"
							class="inline-copy-btn"
							aria-label={copiedKey ? 'Copied license key' : 'Copy license key'}
							title={copiedKey ? 'Copied' : 'Copy license key'}
							onclick={copyKey}
						>
							{#if copiedKey}
								<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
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
								<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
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
				{:else if receipt.checkoutId}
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
		padding: 3px;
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
