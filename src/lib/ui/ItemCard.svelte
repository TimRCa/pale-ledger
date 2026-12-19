<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';
	import { CATEGORY_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { maxLevel } from '#lib/logic/progress.ts';
	import type { ItemStatus } from '#lib/logic/evaluate.ts';
	import { displayName, itemKnown } from '#lib/logic/guide.ts';
	import Icon from './Icon.svelte';
	import Silhouette from './Silhouette.svelte';
	import Pips from './Pips.svelte';
	import { markLabel, nextLevel } from './mark.ts';
	import { to } from './nav.ts';

	/**
	 * A thing as a picture card: its plate and name, and a mark across the foot. The mark says what
	 * a tap does: Got it, Done, or for a thing with levels the level it marks next ("+ Level 2"), so
	 * it never reads as finished while levels remain: the plus says it is to come, the pips what is
	 * done. `short`: as ItemRow's.
	 */
	let { item, status, points, short }: { item: ItemDef; status: ItemStatus; points?: number; short?: string } = $props();
	const lvl = $derived(app.level(item.id));
	const max = $derived(maxLevel(item));
	const name = $derived(displayName(item, spoil.level, app.profile));
	const label = $derived(short && name === item.name ? short : name);
	const act = $derived(lvl >= max ? 'Done' : max > 1 ? `Level ${lvl + 1}` : 'Got it');
</script>

<div class="card-item" class:done={lvl >= max} class:dim={status === 'excluded' || status === 'missed'} class:locked={status === 'locked'}>
	<a class="art" href={to.item(item.id)} aria-label={`Open ${name}`}>
		<Silhouette {item} size={64} known={itemKnown(item, spoil.level, app.profile)} found={lvl > 0} lit={lvl >= max} />
		<span class="name">{label}</span>
		{#if item.charm}<span class="num">#{item.charm.number}</span>{/if}
		{#if points}<span class="pts" title="Counts toward 112%">{points}%</span>{/if}
	</a>
	<button data-mark class="label" onclick={() => app.toggle(item.id)} aria-pressed={lvl >= max} aria-label={markLabel(name, item, lvl, max)} title={max > 1 && lvl < max ? nextLevel(item, lvl) : undefined}>
		<span class="tick" class:part={lvl > 0 && lvl < max}>{#if lvl >= max}<Icon name="check" size={14} />{:else if max > 1}<Pips level={lvl} {max} />{/if}</span>
		<span class="act">{#if max > 1 && lvl < max}<Icon name="plus" size={10} />{/if}{act}</span>
	</button>
</div>

<style>
	.card-item {
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}
	.art {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		padding: 14px 8px 10px;
		color: var(--text);
		flex: 1;
	}
	.num {
		position: absolute;
		top: 6px;
		left: 8px;
		font-size: 0.7rem;
		color: var(--faint);
	}
	/* What it counts toward 112%: plain until done, then gold, since it is earned. */
	.pts {
		position: absolute;
		top: 6px;
		right: 6px;
		font-size: 0.66rem;
		font-weight: 700;
		line-height: 1;
		padding: 3px 6px;
		border-radius: 999px;
		color: var(--muted);
		background: var(--surface-3);
	}
	.done .pts {
		background: var(--gold);
		color: var(--on-gold);
	}
	/* Snug enough that a three-level mark ("+ Level 1" beside three pips) fits a 360px phone's card. */
	.label {
		display: flex;
		align-items: center;
		gap: 4px;
		min-height: 48px;
		padding: 6px 6px;
		text-align: left;
		border-top: 1px solid var(--line);
	}
	.label:active {
		background: var(--surface-2);
	}
	.tick {
		flex: 0 0 auto;
		min-width: 22px;
		height: 22px;
		padding: 0 2px;
		border-radius: 8px;
		border: 2px solid var(--locked);
		display: grid;
		place-items: center;
	}
	.tick.part {
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line-2));
		background: color-mix(in srgb, var(--essence) 9%, transparent);
	}
	.act {
		display: inline-flex;
		align-items: center;
		gap: 1px;
		white-space: nowrap;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--muted);
	}
	.act :global(svg) {
		flex: 0 0 auto;
	}
	.done .act {
		color: var(--essence);
	}
	.done .name {
		color: var(--muted);
	}
	.done .tick {
		background: var(--done);
		border-color: var(--done);
		color: var(--on-light);
	}
	.name {
		font-size: 0.8rem;
		line-height: 1.2;
		text-align: center;
		max-width: 100%;
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		hyphens: auto;
	}
	.dim {
		opacity: 0.5;
	}
	.locked .art :global(.plate) {
		opacity: 0.72;
	}
</style>
