<script lang="ts">
	import Tooltip from '#lib/components/Tooltip.svelte';

	let { standalone = false }: { standalone?: boolean } = $props();

	type FeatureIcon = 'voice' | 'notes' | 'diarization' | 'calendar' | 'platform' | 'updates';

	const INCLUDED_FEATURES: { label: string; icon: FeatureIcon }[] = [
		{ label: 'System-wide offline voice typing', icon: 'voice' },
		{ label: 'Unlimited local meeting notes', icon: 'notes' },
		{ label: 'Live speaker diarization & memory', icon: 'diarization' },
		{ label: 'Calendar feed sync & .ics export', icon: 'calendar' },
		{ label: 'Native Windows & macOS app', icon: 'platform' },
		{ label: '1 year of updates, yours forever', icon: 'updates' }
	];
</script>

<section id="pricing" class={['pricing-section', { standalone }]} aria-labelledby="pricing-heading">
	<div class="pricing-inner">
		<!-- Left Column: Editorial One-Time Pitch -->
		<div class="pricing-pitch">
			{#if standalone}
				<h1 id="pricing-heading" class="pricing-heading">
					Pay once. <em class="serif-italic">Own</em> it.
				</h1>
			{:else}
				<h2 id="pricing-heading" class="pricing-heading">
					Pay once. <em class="serif-italic">Own</em> it.
				</h2>
			{/if}
			<p class="pricing-lead">
				No monthly subscriptions, no per-minute transcription limits, and no cloud fees.
				Because Komma runs locally on your own hardware, you pay once and use it offline
				forever.
			</p>

			<div class="pitch-points">
				<div class="pitch-point">
					<span class="pitch-title">7-day free trial</span>
					<span class="pitch-desc">
						Download Komma and use it free for 7 days before a license key is required, or
						enter your license key right away in app settings.
					</span>
				</div>
				<div class="pitch-point">
					<span class="pitch-title">Instant emailed license key</span>
					<span class="pitch-desc">
						Checkout securely via Polar and receive your key by email immediately. Activate
						once, then work completely offline.
					</span>
				</div>
				<div class="pitch-point">
					<span class="pitch-title">Windows &amp; macOS included</span>
					<span class="pitch-desc">
						One license covers up to 2 personal computers across both Windows and macOS.
					</span>
				</div>
			</div>
		</div>

		<!-- Right Column: Single Card with Blurred Elliptical Arc Blue/Green/Pink Gradient + Noise -->
		<div class="pricing-card-wrap">
			<div class="pricing-card">
				<!-- Elliptical arc-union gradient backdrop (blue -> green -> pink) + blur -->
				<svg
					class="card-aura-svg"
					viewBox="0 0 320 250"
					preserveAspectRatio="none"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
					aria-hidden="true"
				>
					<defs>
						<!-- Blue -> Pistachio Green -> Soft Pink linear gradient -->
						<linearGradient id="komma-card-grad" x1="160" y1="0" x2="160" y2="215" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style="stop-color: var(--aura-blue)" />
							<stop offset="32%" style="stop-color: var(--aura-blue-mid)" stop-opacity="0.35" />
							<stop offset="56%" style="stop-color: var(--aura-green)" />
							<stop offset="82%" style="stop-color: var(--aura-pink)" />
							<stop offset="100%" style="stop-color: var(--aura-pink)" stop-opacity="0" />
						</linearGradient>

						<!-- Mask that carves the lower concave elliptical arc out of the gradient band -->
						<mask id="komma-arc-union-mask">
							<rect x="0" y="0" width="320" height="250" fill="black" />
							<!-- Top blue crown ellipse -->
							<ellipse cx="160" cy="6" rx="150" ry="38" fill="white" />
							<!-- Lower band behind button -->
							<rect x="-20" y="102" width="360" height="118" fill="white" />
							<!-- Concave bottom ellipse punched out to form the glowing arch -->
							<ellipse cx="160" cy="238" rx="152" ry="62" fill="black" />
						</mask>

						<filter id="komma-aura-blur" x="-30%" y="-30%" width="160%" height="160%">
							<feGaussianBlur stdDeviation="20" />
						</filter>
					</defs>

					<g filter="url(#komma-aura-blur)">
						<rect
							x="-20"
							y="-20"
							width="360"
							height="260"
							fill="url(#komma-card-grad)"
							mask="url(#komma-arc-union-mask)"
						/>
					</g>
				</svg>

				<!-- Tactile grain overlay over the blurred gradient -->
				<div class="card-aura-grain" aria-hidden="true"></div>

				<div class="card-content">
					<h3 class="card-plan">Komma</h3>

					<div class="card-price-row">
						<span class="card-price">$39</span>
						<span class="card-price-meta">
							<span>one-time license</span>
							<span>2 personal computers</span>
						</span>
					</div>

					<div class="card-cta-wrap">
						<Tooltip text="Komma is almost ready for download" delay={80}>
							<button type="button" class="card-cta blocked" aria-disabled="true">Purchase</button>
						</Tooltip>
					</div>

					<ul class="features-list">
						{#each INCLUDED_FEATURES as feat (feat.label)}
							<li class="feature-item">
								<span class="feat-icon" aria-hidden="true">
									{#if feat.icon === 'voice'}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
											<path d="M0 0h24v24H0z" fill="none" />
											<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16.5 10.5v1a4.5 4.5 0 1 1-9 0v-5A4.5 4.5 0 0 1 12 2m0 17h-.417A7.18 7.18 0 0 1 4.5 13m7.5 6h.417a7.18 7.18 0 0 0 7.083-6M12 19v3m5-19.062V4.5m0 0v1.563M17 4.5h-1.25m1.25 0h1.25m1.25 0l-1.084-.361a1.67 1.67 0 0 1-1.055-1.055L17 2l-.361 1.084a1.67 1.67 0 0 1-1.055 1.055L14.5 4.5l1.084.361c.498.166.889.557 1.055 1.055L17 7l.361-1.084a1.67 1.67 0 0 1 1.055-1.055z" />
										</svg>
									{:else if feat.icon === 'notes'}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
											<path d="M0 0h24v24H0z" fill="none" />
											<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2">
												<path d="m12.88 7.017l4.774 1.271m-5.796 2.525l2.386.636m-2.267 6.517l.954.255c2.7.72 4.05 1.079 5.114.468c1.063-.61 1.425-1.953 2.148-4.637l1.023-3.797c.724-2.685 1.085-4.027.471-5.085s-1.963-1.417-4.664-2.136l-.954-.255c-2.7-.72-4.05-1.079-5.113-.468c-1.064.61-1.426 1.953-2.15 4.637l-1.022 3.797c-.724 2.685-1.086 4.027-.471 5.085c.614 1.057 1.964 1.417 4.664 2.136Z" />
												<path d="m12 20.946l-.952.26c-2.694.733-4.04 1.1-5.102.477c-1.06-.622-1.422-1.991-2.143-4.728l-1.021-3.872c-.722-2.737-1.083-4.106-.47-5.184C2.842 6.966 4 7 5.5 7" />
											</g>
										</svg>
									{:else if feat.icon === 'diarization'}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
											<path d="M0 0h24v24H0z" fill="none" />
											<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
												<path d="M4.222 21.995v-3.55c0-1.271-.333-1.932-.987-3.037A8.888 8.888 0 0 1 10.889 2a8.89 8.89 0 0 1 8.889 8.887c0 .58 0 .87.024 1.032c.058.388.24.722.417 1.068L22 16.441l-1.4.7c-.405.202-.608.303-.749.49s-.181.399-.26.82l-.008.042c-.183.968-.384 2.036-.95 2.71c-.2.237-.448.43-.727.567c-.461.225-1.028.225-2.162.225c-.525 0-1.051.012-1.576 0c-1.243-.031-2.168-1.077-2.168-2.29" />
												<path d="M14.388 10.532c-.426 0-.815-.162-1.11-.427m1.11.426c0 1.146-.664 2.235-1.942 2.235S10.504 13.854 10.504 15m3.884-4.469c2.15 0 2.15-3.35 0-3.35q-.294.001-.557.095c.105-2.498-3.496-3.176-4.312-.836m.985 1.857c0-.774-.39-1.456-.985-1.857m0 0c-1.852-1.25-4.32.993-3.146 2.993c-1.97.295-1.76 3.333.247 3.333a1.66 1.66 0 0 0 1.362-.712" />
											</g>
										</svg>
									{:else if feat.icon === 'calendar'}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
											<path d="M0 0h24v24H0z" fill="none" />
											<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
												<path d="M16 2v4M8 2v4m4 16h-1c-3.771 0-5.657 0-6.828-1.172S3 17.771 3 14v-2c0-3.771 0-5.657 1.172-6.828S7.229 4 11 4h2c3.771 0 5.657 0 6.828 1.172C20.892 6.235 20.99 7.886 21 11M3 10h18" />
												<path d="M14.385 15.786a4 4 0 0 1 7.08-.286m-7.08.286C14.683 16 15.15 16 16 16h1m-2.615-.214a1 1 0 0 1-.092-.079C14 15.414 14 14.943 14 14v-1m7.615 6.215a4 4 0 0 1-7.08.285m7.08-.285C21.317 19 20.85 19 20 19h-1m2.615.215a1 1 0 0 1 .092.078C22 19.586 22 20.057 22 21v1" />
											</g>
										</svg>
									{:else if feat.icon === 'platform'}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
											<path d="M0 0h24v24H0z" fill="none" />
											<g fill="none" stroke="currentColor" stroke-width="2">
												<circle cx="12" cy="12" r="10" />
												<path stroke-linejoin="round" d="M8 12c0 6 4 10 4 10s4-4 4-10s-4-10-4-10s-4 4-4 10Z" />
												<path stroke-linecap="round" stroke-linejoin="round" d="M21 15H3m18-6H3" />
											</g>
										</svg>
									{:else}
										<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
											<path d="M0 0h24v24H0z" fill="none" />
											<g fill="none" stroke="currentColor" stroke-width="2">
												<path stroke-linecap="round" d="M22 18c0 1.886 0 2.828-.586 3.414S19.886 22 18 22H6c-1.886 0-2.828 0-3.414-.586S2 19.886 2 18" />
												<path d="m5.427 11.14l-.749 1.21a1.19 1.19 0 0 0-.013 1.23l.502.85a1.22 1.22 0 0 0 1.076.595l1.402-.029c.19-.004.375.06.528.171q.552.399 1.182.678c.172.076.318.2.409.362l.661 1.175c.215.382.621.618 1.063.618h1.024a1.22 1.22 0 0 0 1.063-.617l.661-1.176a.87.87 0 0 1 .409-.362q.631-.279 1.181-.678a.88.88 0 0 1 .529-.17l1.402.028a1.22 1.22 0 0 0 1.076-.596l.502-.85c.225-.38.22-.853-.014-1.23l-.748-1.209a.85.85 0 0 1-.118-.529a6.5 6.5 0 0 0 0-1.222a.85.85 0 0 1 .118-.529l.749-1.21c.233-.376.238-.849.013-1.23l-.502-.85a1.22 1.22 0 0 0-1.075-.595l-1.403.029a.88.88 0 0 1-.529-.172a6.5 6.5 0 0 0-1.181-.677a.87.87 0 0 1-.409-.362l-.661-1.176A1.22 1.22 0 0 0 12.512 2h-1.024a1.22 1.22 0 0 0-1.063.617l-.661 1.176a.87.87 0 0 1-.409.362q-.631.279-1.181.678a.88.88 0 0 1-.529.17l-1.402-.028a1.22 1.22 0 0 0-1.076.596l-.502.85c-.225.38-.22.853.013 1.23l.75 1.21a.85.85 0 0 1 .117.528a6.5 6.5 0 0 0 0 1.222a.85.85 0 0 1-.118.529Z" />
												<path d="M14.75 10a2.75 2.75 0 1 1-5.5 0a2.75 2.75 0 0 1 5.5 0Z" />
											</g>
										</svg>
									{/if}
								</span>
								<span>{feat.label}</span>
							</li>
						{/each}
					</ul>

					<p class="card-footnote">
						Or <a href="/download" class="card-footnote-link">download the app</a> to start your
						7-day free trial
					</p>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.pricing-section {
		position: relative;
		width: 100%;
		padding: clamp(56px, 8vh, 96px) 0 clamp(56px, 8vh, 96px);
		scroll-margin-top: 69px;
	}

	.pricing-section.standalone {
		padding-top: clamp(44px, 7vh, 80px);
		padding-bottom: clamp(48px, 7vh, 84px);
	}

	.pricing-inner {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: 0 clamp(16px, 3vw, 32px);
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 316px);
		align-items: center;
		gap: clamp(32px, 5vw, 72px);
	}

	/* Left Editorial Column */
	.pricing-pitch {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 14px;
	}

	.pricing-heading {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2rem, 4vw, 2.85rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: var(--text-primary);
	}

	.serif-italic {
		font-style: italic;
		font-weight: 400;
	}

	.pricing-lead {
		margin: 0;
		font-family: var(--font-sans);
		font-size: clamp(0.875rem, 0.8rem + 0.25vw, 0.96875rem);
		font-weight: 450;
		line-height: 1.6;
		color: var(--text-secondary);
		max-width: 46ch;
	}

	.pitch-points {
		margin-top: 10px;
		width: 100%;
		max-width: 460px;
		display: flex;
		flex-direction: column;
	}

	.pitch-point {
		padding: 15px 0;
		border-bottom: 1px solid var(--border-subtle);
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.pitch-point:last-child {
		border-bottom: none;
		padding-bottom: 0;
	}

	.pitch-title {
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 550;
		color: var(--text-primary);
	}

	.pitch-desc {
		font-family: var(--font-sans);
		font-size: 0.84375rem;
		font-weight: 450;
		line-height: 1.52;
		color: var(--text-secondary);
	}

	/* Right Single Gradient-Aura Pricing Card */
	.pricing-card-wrap {
		width: 100%;
		display: flex;
		justify-content: flex-end;
	}

	.pricing-card {
		--aura-blue: #89c4e6;
		--aura-blue-mid: #9fd2ed;
		--aura-green: #b9d399;
		--aura-pink: #dd88c1;
		position: relative;
		width: 100%;
		max-width: 316px;
		border-radius: 26px;
		overflow: hidden;
		background-color: var(--bg-elevated);
		border: 3px solid var(--bg-elevated);
		box-shadow:
			0 4px 12px -2px rgba(20, 20, 19, 0.055),
			0 1px 3px rgba(20, 20, 19, 0.035);
		font-family: 'Geist Variable', system-ui, -apple-system, sans-serif;
	}

	.pricing-card::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 23px;
		pointer-events: none;
		z-index: 4;
		box-shadow:
			inset 0 0 12px rgba(20, 20, 19, 0.065),
			inset 0 0 0 1px rgba(20, 20, 19, 0.045);
	}

	.card-aura-svg {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 248px;
		pointer-events: none;
		user-select: none;
		z-index: 0;
		opacity: 0.92;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .pricing-card {
			--aura-blue: #46a0e6;
			--aura-blue-mid: #5cb3f2;
			--aura-green: #6cc264;
			--aura-pink: #e06bb8;
			box-shadow:
				0 6px 16px -2px rgba(0, 0, 0, 0.28),
				0 1px 4px rgba(0, 0, 0, 0.18);
		}

		:global(:root:not([data-theme='light'])) .pricing-card::after {
			box-shadow:
				inset 0 0 14px rgba(0, 0, 0, 0.34),
				inset 0 0 0 1px rgba(255, 255, 255, 0.055);
		}

		:global(:root:not([data-theme='light'])) .card-aura-svg {
			opacity: 0.72;
			mix-blend-mode: screen;
		}
	}

	:global(:root[data-theme='dark']) .pricing-card {
		--aura-blue: #46a0e6;
		--aura-blue-mid: #5cb3f2;
		--aura-green: #6cc264;
		--aura-pink: #e06bb8;
		box-shadow:
			0 6px 16px -2px rgba(0, 0, 0, 0.28),
			0 1px 4px rgba(0, 0, 0, 0.18);
	}

	:global(:root[data-theme='dark']) .pricing-card::after {
		box-shadow:
			inset 0 0 14px rgba(0, 0, 0, 0.34),
			inset 0 0 0 1px rgba(255, 255, 255, 0.055);
	}

	:global(:root[data-theme='dark']) .card-aura-svg {
		opacity: 0.72;
		mix-blend-mode: screen;
	}

	.card-aura-grain {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 260px;
		pointer-events: none;
		z-index: 1;
		opacity: 0.14;
		mix-blend-mode: var(--grain-blend);
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");
		background-repeat: repeat;
		background-size: 160px 160px;
		-webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%);
		mask-image: linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%);
	}

	.card-content {
		position: relative;
		z-index: 2;
		padding: 26px 24px 24px;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	.card-plan {
		margin: 0;
		font-size: 1.1875rem;
		font-weight: 600;
		letter-spacing: -0.02em;
		line-height: 1.2;
		color: var(--text-primary);
	}

	.card-price-row {
		margin-top: 12px;
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.card-price {
		font-size: 2.625rem;
		font-weight: 700;
		letter-spacing: -0.04em;
		line-height: 1;
		color: var(--text-primary);
		font-variant-numeric: tabular-nums;
	}

	.card-price-meta {
		display: flex;
		flex-direction: column;
		gap: 1px;
		font-size: 0.78125rem;
		font-weight: 450;
		line-height: 1.35;
		color: var(--text-primary);
	}

	.card-cta-wrap {
		margin-top: 26px;
		width: 100%;
	}

	.card-cta-wrap :global(.tooltip-root) {
		width: 100%;
	}

	.card-cta {
		width: 100%;
		height: 44px;
		border-radius: 13px;
		background: linear-gradient(to top, #171716 0%, #343431 100%);
		color: #fefdf9;
		font-size: 0.9375rem;
		font-weight: 500;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition:
			filter 160ms ease,
			transform 160ms ease;
	}

	.card-cta.blocked {
		opacity: 0.72;
		cursor: not-allowed;
	}

	.card-cta.blocked:hover,
	.card-cta.blocked:active {
		filter: none;
		transform: none;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .card-cta {
			background: linear-gradient(to top, #deded8 0%, #ffffff 100%);
			color: #141413;
		}

		:global(:root:not([data-theme='light'])) .card-cta:hover {
			filter: brightness(0.95);
		}
	}

	:global(:root[data-theme='dark']) .card-cta {
		background: linear-gradient(to top, #deded8 0%, #ffffff 100%);
		color: #141413;
	}

	:global(:root[data-theme='dark']) .card-cta:hover {
		filter: brightness(0.95);
	}

	.features-list {
		list-style: none;
		margin: 34px 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
		width: 100%;
	}

	.feature-item {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 0.875rem;
		font-weight: 450;
		line-height: 1.4;
		color: var(--text-primary);
	}

	.feat-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 16px;
		color: var(--text-primary);
		flex-shrink: 0;
	}

	.feat-icon :global(svg) {
		width: 1em;
		height: 1em;
		display: block;
	}

	.card-footnote {
		margin: 22px 0 0;
		font-size: 0.65625rem;
		font-weight: 450;
		line-height: 1.45;
		color: var(--text-muted);
	}

	.card-footnote-link {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 2px;
		transition: color 140ms ease;
	}

	.card-footnote-link:hover {
		color: var(--text-secondary);
	}

	@media (max-width: 860px) {
		.pricing-inner {
			grid-template-columns: 1fr;
			gap: 32px;
		}

		.pitch-points {
			max-width: none;
		}

		.pricing-card-wrap {
			justify-content: center;
		}
	}

	@media (max-width: 768px) {
		.pricing-inner {
			padding: 0 12px;
		}

		.pricing-card {
			max-width: 340px;
		}
	}
</style>
