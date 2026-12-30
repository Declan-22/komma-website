<script lang="ts">
	import type { FaqItem } from '#lib/data/seo.js';

	interface Props {
		heading?: string;
		idPrefix?: string;
		items: FaqItem[];
	}

	let { heading = 'Frequently asked questions', idPrefix = 'page-faq', items }: Props = $props();

	let toggledMap = $state<Record<string, boolean>>({});

	function isOpen(item: FaqItem, index: number): boolean {
		if (item.id in toggledMap) {
			return toggledMap[item.id];
		}
		return index === 0;
	}

	function toggle(item: FaqItem, index: number) {
		const currentlyOpen = isOpen(item, index);
		toggledMap = {
			...toggledMap,
			[item.id]: !currentlyOpen
		};
	}
</script>

<section class="page-faq" aria-labelledby="{idPrefix}-heading">
	<h2 id="{idPrefix}-heading" class="faq-heading">{heading}</h2>

	<div class="faq-list">
		{#each items as item, index (item.id)}
			<div class={['faq-item', { open: isOpen(item, index) }]}>
				<button
					type="button"
					class="faq-trigger"
					aria-expanded={isOpen(item, index)}
					aria-controls="{idPrefix}-panel-{item.id}"
					onclick={() => toggle(item, index)}
				>
					<span class="faq-question">{item.question}</span>
					<span class={['faq-chevron', { open: isOpen(item, index) }]} aria-hidden="true">
						<svg width="16" height="16" viewBox="0 0 20 20" fill="none">
							<path
								d="M5.5 7.75L10 12.25L14.5 7.75"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</svg>
					</span>
				</button>

				<div id="{idPrefix}-panel-{item.id}" class={['faq-panel', { open: isOpen(item, index) }]}>
					<div class="faq-panel-inner">
						<p class="faq-answer">{item.answer}</p>
					</div>
				</div>
			</div>
		{/each}
	</div>
</section>

<style>
	.page-faq {
		width: 100%;
	}

	.faq-heading {
		margin: 0 0 16px;
		font-family: var(--font-sans);
		font-size: clamp(1.25rem, 2.2vw, 1.5rem);
		font-weight: 700;
		line-height: 1.25;
		letter-spacing: -0.025em;
		color: var(--text-primary);
	}

	.faq-list {
		border-top: 1px solid var(--border-subtle);
	}

	.faq-item {
		border-bottom: 1px solid var(--border-subtle);
	}

	.faq-trigger {
		width: 100%;
		padding: 16px 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		text-align: left;
		color: var(--text-primary);
	}

	.faq-question {
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		font-weight: 550;
		line-height: 1.45;
		letter-spacing: -0.01em;
		color: var(--text-primary);
	}

	.faq-chevron {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		color: var(--text-muted);
		transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.faq-chevron.open {
		transform: rotate(180deg);
	}

	.faq-panel {
		display: grid;
		grid-template-rows: 0fr;
		opacity: 0;
		transition:
			grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1),
			opacity 160ms ease;
	}

	.faq-panel.open {
		grid-template-rows: 1fr;
		opacity: 1;
	}

	.faq-panel-inner {
		overflow: hidden;
	}

	.faq-answer {
		margin: 0;
		padding: 0 28px 18px 0;
		font-family: var(--font-sans);
		font-size: 0.90625rem;
		font-weight: 450;
		line-height: 1.62;
		color: var(--text-secondary);
	}
</style>
