<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';
	import { ITEM_BY_ID, AREA_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { itemStatus, STATUS_LABEL } from '#lib/logic/evaluate.ts';
	import { displayName, itemKnown, areaShown } from '#lib/logic/guide.ts';
	import { maxLevel } from '#lib/logic/progress.ts';
	import { itemPoints } from './art.ts';
	import WorldMap, { type MapPoint } from './WorldMap.svelte';
	import Silhouette from './Silhouette.svelte';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';

	/**
	 * The world map with a dot for every item that has a known position.
	 * `zoomTo`: the view starts framed around these items (otherwise the whole map).
	 * `showAll`: also plot items not revealed at the spoiler level (as unnamed dots).
	 * `card`: show a card for the tapped item under the map.
	 * `cooperative`: one finger scrolls the page past the map; two fingers move it (see WorldMap).
	 */
	let {
		items,
		zoomTo = false,
		hideDone = false,
		showAll = false,
		card = true,
		label,
		cooperative = false
	}: { items: ItemDef[]; zoomTo?: boolean; hideDone?: boolean; showAll?: boolean; card?: boolean; label?: string; cooperative?: boolean } = $props();

	// A map of a single item starts with that item highlighted.
	let selected = $state<string | null>(null);
	$effect.pre(() => {
		selected = items.length === 1 ? items[0].id : null;
	});

	const points = $derived.by(() => {
		const out: MapPoint[] = [];
		for (const item of items) {
			const pts = itemPoints(item);
			if (!pts.length) continue;
			const st = itemStatus(app.profile, item);
			if (st === 'excluded' || st === 'missed') continue;
			if (hideDone && st === 'done') continue;
			if (!showAll && !itemKnown(item, spoil.level, app.profile)) continue;
			const state = st === 'done' ? 'done' : st === 'locked' ? 'locked' : 'open';
			const name = displayName(item, spoil.level, app.profile);
			pts.forEach(([x, y], i) => out.push({ key: `${item.id}#${i}`, id: item.id, x, y, state, label: name }));
		}
		return out;
	});

	const focus = $derived.by((): [number, number, number, number] | null => {
		if (!zoomTo) return null;
		const pts = items.flatMap(itemPoints);
		if (!pts.length) return null;
		const xs = pts.map((p) => p[0]);
		const ys = pts.map((p) => p[1]);
		return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
	});

	const sel = $derived(selected ? ITEM_BY_ID.get(selected) : undefined);
	const selLvl = $derived(sel ? app.level(sel.id) : 0);
	const selMax = $derived(sel ? maxLevel(sel) : 1);
	const total = $derived(new Set(points.map((p) => p.id)).size);
	const unplaced = $derived(items.filter((i) => !itemPoints(i).length).length);
</script>

<div class="stack">
	<WorldMap {points} {focus} bind:selected {label} {cooperative} />

	<div class="legend tiny">
		<span><i class="done"></i>Done</span>
		<span><i class="open"></i>To do</span>
		<span><i class="locked"></i>Locked</span>
		<span class="faint">{total} on the map{unplaced ? ` · ${unplaced} without a position` : ''}</span>
	</div>

	{#if sel && card}
		<div class="card sel" aria-live="polite">
			<Silhouette item={sel} size={44} known={itemKnown(sel, spoil.level, app.profile)} found={selLvl > 0} lit={selLvl >= selMax} />
			<a class="text" href={to.item(sel.id)}>
				<span class="name">{displayName(sel, spoil.level, app.profile)}</span>
				<span class="sub">{areaShown(sel, spoil.level, app.profile) ? AREA_BY_ID.get(sel.area)?.name : 'Undiscovered area'}{itemKnown(sel, spoil.level, app.profile) && areaShown(sel, spoil.level, app.profile) && sel.place ? ` · ${sel.place}` : ''} · {STATUS_LABEL[itemStatus(app.profile, sel)]}</span>
			</a>
			{#if selMax === 1}
				<button data-mark class="btn" class:primary={!selLvl} aria-label={selLvl ? 'Mark as not done' : 'Mark as done'} onclick={() => app.toggle(sel!.id)}>
					<Icon name={selLvl ? 'undo' : 'check'} size={18} />
				</button>
			{/if}
			<a class="btn" href={to.item(sel.id)} aria-label="Open details"><Icon name="chevron" size={18} /></a>
		</div>
	{/if}

	<p class="tiny faint">
		Map: Hollow Knight Wiki "Updated_Map.png" via hollowknightinteractivemap.com, CC BY-SA 3.0. Hollow Knight © Team Cherry.
	</p>
</div>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 14px;
		color: var(--muted);
		align-items: center;
	}
	.legend i {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		margin-right: 5px;
		border: 1px solid #000;
		vertical-align: -1px;
	}
	.legend .done {
		background: var(--done);
	}
	.legend .open {
		background: var(--accent);
	}
	.legend .locked {
		background: var(--locked);
	}
	.sel {
		display: flex;
		align-items: center;
		gap: 10px;
		border-color: var(--accent);
		padding: 8px 10px;
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		color: var(--text);
	}
	.name {
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.sub {
		font-size: 0.78rem;
		color: var(--muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.sel .btn {
		min-width: 44px;
		padding: 0 10px;
	}
</style>
