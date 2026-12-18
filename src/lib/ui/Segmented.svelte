<script lang="ts" generics="T extends string | number">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';

	/**
	 * One choice out of two or three, side by side: the spoiler level, a view, Full · Light · Off, a
	 * list style. The chosen one is the essence hairline. 48px tall, each segment a 48px target.
	 * `tabs`: the segments switch between screens (role tab) instead of setting a value (role radio).
	 * `lead`: an icon before the segments, saying what they set.
	 */
	let {
		value,
		options,
		label,
		onchange,
		tabs = false,
		lead,
		children
	}: {
		value: T;
		options: { value: T; label: string; icon?: string }[];
		label: string;
		onchange: (v: T) => void;
		tabs?: boolean;
		lead?: string;
		children?: Snippet;
	} = $props();

	let root: HTMLDivElement;
	// Arrow keys move between segments, as in any radio group or tab list.
	function key(e: KeyboardEvent, i: number) {
		const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
		if (!step) return;
		e.preventDefault();
		const next = options[(i + step + options.length) % options.length];
		onchange(next.value);
		queueMicrotask(() => root.querySelector<HTMLButtonElement>(`[data-i="${options.indexOf(next)}"]`)?.focus());
	}
</script>

<div class="seg" bind:this={root} role={tabs ? 'tablist' : 'radiogroup'} aria-label={label}>
	{#if lead}<span class="lead" aria-hidden="true"><Icon name={lead} size={16} /></span>{/if}
	{#each options as o, i (o.value)}
		{@const on = o.value === value}
		<button
			class="hit press"
			data-i={i}
			role={tabs ? 'tab' : 'radio'}
			aria-checked={tabs ? undefined : on}
			aria-selected={tabs ? on : undefined}
			tabindex={on ? 0 : -1}
			onclick={() => on || onchange(o.value)}
			onkeydown={(e) => key(e, i)}
		>
			{#if o.icon}<Icon name={o.icon} size={16} />{/if}{o.label}
		</button>
	{/each}
	{@render children?.()}
</div>

<style>
	.seg {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		min-height: var(--tap);
		max-width: 100%;
		padding: 4px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--surface);
		color: var(--muted);
	}
	.lead {
		display: grid;
		flex: 0 0 auto;
		padding: 0 4px 0 7px;
	}
	button {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 38px;
		padding: 0 12px;
		border-radius: 999px;
		font-size: 0.82rem;
		color: var(--muted);
		white-space: nowrap;
	}
	button :global(svg) {
		flex: 0 0 auto;
	}
	/* The chosen one is an essence hairline, like a pressed chip: never a fill. */
	[aria-checked='true'],
	[aria-selected='true'] {
		background: color-mix(in srgb, var(--essence) 9%, var(--surface-2));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--essence) 55%, var(--line-2));
		color: var(--essence);
		font-weight: 600;
	}
	@media (hover: hover) and (pointer: fine) {
		button:hover:not([aria-checked='true'], [aria-selected='true']) {
			color: var(--text);
		}
	}
</style>
