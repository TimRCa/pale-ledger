<script lang="ts">
	import type { SpoilerLevel } from '#lib/logic/progress.ts';
	import Icon from './Icon.svelte';

	/**
	 * Three-way spoiler switch: Spoiler-free · Hints · Full guide. Bind `level`.
	 * `max` limits the choices (e.g. 1 for a field that only has a hint).
	 */
	let { level = $bindable(0), label = 'Spoilers', max = 2 }: { level?: SpoilerLevel; label?: string; max?: SpoilerLevel } = $props();
	const OPTS: { v: SpoilerLevel; text: string }[] = [
		{ v: 0, text: 'Spoiler-free' },
		{ v: 1, text: 'Hint' },
		{ v: 2, text: 'Full guide' }
	];
</script>

<div class="spoil" role="radiogroup" aria-label={label}>
	<Icon name={level ? 'eye' : 'eyeoff'} size={16} />
	{#each OPTS.filter((o) => o.v <= max) as o (o.v)}
		<button role="radio" aria-checked={level === o.v} onclick={() => (level = o.v)}>{o.text}</button>
	{/each}
</div>

<style>
	.spoil {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		padding: 3px 3px 3px 10px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--surface);
		color: var(--muted);
		max-width: 100%;
	}
	.spoil :global(svg) {
		flex: 0 0 auto;
		margin-right: 4px;
	}
	button {
		min-height: 36px;
		padding: 0 11px;
		border-radius: 999px;
		font-size: 0.8rem;
		color: var(--muted);
		white-space: nowrap;
	}
	/* The chosen level is an essence hairline, like a pressed chip: never a fill. */
	button[aria-checked='true'] {
		background: color-mix(in srgb, var(--essence) 9%, var(--surface-2));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--essence) 55%, var(--line-2));
		color: var(--essence);
		font-weight: 600;
	}
</style>
