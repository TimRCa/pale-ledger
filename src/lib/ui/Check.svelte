<script lang="ts">
	import Icon from './Icon.svelte';
	import Pips from './Pips.svelte';

	/**
	 * The list checkbox: a 28px box in a 56px-wide column the full height of the row. Empty is a Locked
	 * outline; part done (some levels) is the essence hairline with pips; done is solid essence with
	 * a check. Achievements use the gold tone in a circle: a gold hairline while it only looks earned
	 * (`ready`), solid gold once confirmed. `label` is the full accessible name ("Mark Grubsong").
	 */
	let {
		level,
		max = 1,
		label,
		tone = 'essence',
		ready = false,
		onclick
	}: { level: number; max?: number; label: string; tone?: 'essence' | 'gold'; ready?: boolean; onclick: () => void } = $props();
	const on = $derived(level >= max);
</script>

<button data-mark class="check {tone}" class:on class:part={level > 0 && !on} class:ready aria-label={label} aria-pressed={on} {onclick}>
	<span class="box press">
		{#if on}<Icon name="check" size={tone === 'gold' ? 20 : 22} />{:else if max > 1}<Pips {level} {max} />{/if}
	</span>
</button>

<style>
	.check {
		flex: 0 0 56px;
		display: grid;
		place-items: center;
		min-height: var(--tap);
	}
	.box {
		width: 28px;
		height: 28px;
		display: grid;
		place-items: center;
		border-radius: 8px;
		border: 2px solid var(--locked);
		color: var(--on-light);
	}
	.gold .box {
		border-radius: 50%;
		color: var(--on-gold);
	}
	/* Part done: an essence hairline, the solid fill waits for done. */
	.part .box {
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line-2));
		background: color-mix(in srgb, var(--essence) 9%, transparent);
	}
	.on .box {
		background: var(--done);
		border-color: var(--done);
	}
	.gold.ready .box {
		border-color: color-mix(in srgb, var(--gold) 60%, transparent);
	}
	.gold.on .box {
		background: var(--gold);
		border-color: var(--gold);
	}
	@media (prefers-reduced-motion: no-preference) {
		.check:active .box {
			transform: scale(0.9);
			transition-duration: 60ms;
		}
	}
	@media (hover: hover) and (pointer: fine) {
		.check:not(.on):hover .box {
			border-color: var(--muted);
		}
	}
</style>
