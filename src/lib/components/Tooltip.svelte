<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		text: string;
		position?: 'top' | 'bottom' | 'left' | 'right';
		delay?: number;
		children: Snippet;
	}

	let { text, position = 'bottom', delay = 200, children }: Props = $props();

	let rootEl: HTMLSpanElement | undefined = $state();
	let open = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	const id = `tooltip-${Math.random().toString(36).slice(2, 9)}`;

	function show() {
		clearTimeout(timer);
		timer = setTimeout(() => {
			const el = rootEl;
			if (!el) return;
			if (el.matches(':hover') || el.querySelector(':focus-visible')) {
				open = true;
			}
		}, delay);
	}

	function hide() {
		clearTimeout(timer);
		open = false;
	}

	function handleFocusIn(event: FocusEvent) {
		const target = event.target;
		if (target instanceof Element && target.matches(':focus-visible')) {
			show();
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			hide();
		}
	}

	$effect(() => {
		const el = rootEl;
		if (!el) return;

		el.addEventListener('mouseenter', show);
		el.addEventListener('mouseleave', hide);
		el.addEventListener('pointerdown', hide);
		el.addEventListener('click', hide);
		el.addEventListener('focusin', handleFocusIn);
		el.addEventListener('focusout', hide);
		el.addEventListener('keydown', handleKeydown);
		window.addEventListener('blur', hide);

		return () => {
			clearTimeout(timer);
			el.removeEventListener('mouseenter', show);
			el.removeEventListener('mouseleave', hide);
			el.removeEventListener('pointerdown', hide);
			el.removeEventListener('click', hide);
			el.removeEventListener('focusin', handleFocusIn);
			el.removeEventListener('focusout', hide);
			el.removeEventListener('keydown', handleKeydown);
			window.removeEventListener('blur', hide);
		};
	});
</script>

<span bind:this={rootEl} class="tooltip-root" aria-describedby={open ? id : undefined}>
	{@render children()}
	<span {id} role="tooltip" class={['tooltip-content', position, { open }]} aria-hidden={!open}>
		{text}
	</span>
</span>

<style>
	.tooltip-root {
		position: relative;
		display: inline-flex;
		align-items: center;
	}

	.tooltip-content {
		position: absolute;
		z-index: 100;
		padding: 5px 9px;
		border-radius: 6px;
		background-color: var(--text-primary);
		color: var(--bg-primary);
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1.25;
		white-space: nowrap;
		pointer-events: none;
		user-select: none;
		opacity: 0;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);
		transition:
			opacity 130ms ease,
			transform 130ms ease;
	}

	.tooltip-content.bottom {
		top: calc(100% + 8px);
		left: 50%;
		transform: translate(-50%, -4px);
	}

	.tooltip-content.bottom.open {
		opacity: 1;
		transform: translate(-50%, 0);
	}

	.tooltip-content.top {
		bottom: calc(100% + 8px);
		left: 50%;
		transform: translate(-50%, 4px);
	}

	.tooltip-content.top.open {
		opacity: 1;
		transform: translate(-50%, 0);
	}

	.tooltip-content.left {
		right: calc(100% + 8px);
		top: 50%;
		transform: translate(4px, -50%);
	}

	.tooltip-content.left.open {
		opacity: 1;
		transform: translate(0, -50%);
	}

	.tooltip-content.right {
		left: calc(100% + 8px);
		top: 50%;
		transform: translate(-4px, -50%);
	}

	.tooltip-content.right.open {
		opacity: 1;
		transform: translate(0, -50%);
	}
</style>
