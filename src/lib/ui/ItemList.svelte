<script lang="ts">
	import type { ItemDef } from '#lib/data/types.ts';
	import { AREA_BY_ID, CATEGORY_BY_ID, AREAS, CATEGORIES } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { itemStatus, matchesFilter, COMPLETION_ITEM_IDS, completionFor, tally } from '#lib/logic/evaluate.ts';
	import type { StatusFilter } from '#lib/logic/progress.ts';
	import ItemRow from './ItemRow.svelte';
	import ItemCard from './ItemCard.svelte';
	import Icon from './Icon.svelte';
	import SpoilerToggle from './SpoilerToggle.svelte';
	import { spoil } from './spoil.svelte.ts';
	import { areaKnown, categoryKnown, categoryName } from '#lib/logic/guide.ts';

	let {
		items,
		groupBy = 'group',
		controls = true,
		emptyText = 'Nothing here with the current filters.'
	}: { items: ItemDef[]; groupBy?: 'group' | 'area' | 'category' | 'none'; controls?: boolean; emptyText?: string } = $props();

	const FILTERS: { id: StatusFilter; label: string }[] = [
		{ id: 'all', label: 'All' },
		{ id: 'missing', label: 'Missing' },
		{ id: 'available', label: 'Reachable' },
		{ id: 'unavailable', label: 'Not yet' },
		{ id: 'done', label: 'Done' }
	];

	const points = (id: string) => completionFor(id).reduce((s, c) => (c.rule.kind === 'count' ? s : s + c.percent), 0);

	const rows = $derived.by(() => {
		const p = app.profile;
		const s = app.settings;
		return items
			.filter((i) => !controls || !s.onlyCompletion || COMPLETION_ITEM_IDS.has(i.id))
			.map((item) => ({ item, status: itemStatus(p, item) }))
			.filter((r) => !controls || matchesFilter(r.status, s.filter))
			.filter((r) => s.showExcluded || (r.status !== 'excluded' && r.status !== 'missed'));
	});

	const groups = $derived.by(() => {
		const map = new Map<string, typeof rows>();
		const key = (i: ItemDef) =>
			groupBy === 'area' ? (AREA_BY_ID.get(i.area)?.name ?? i.area) : groupBy === 'category' ? CATEGORY_BY_ID.get(i.category)!.name : groupBy === 'group' ? (i.group ?? '') : '';
		for (const r of rows) {
			const k = key(r.item);
			if (!map.has(k)) map.set(k, []);
			map.get(k)!.push(r);
		}
		const order = groupBy === 'area' ? AREAS.map((a) => a.name) : groupBy === 'category' ? CATEGORIES.map((c) => c.name) : [];
		// Headings never name an area or a category the player has not come across.
		const label = (name: string, first: ItemDef) => {
			const p = app.profile;
			if (groupBy === 'area') return areaKnown(AREA_BY_ID.get(first.area)!, spoil.level, p) ? name : 'Undiscovered area';
			if (groupBy === 'category') return categoryName(first.category, spoil.level, p);
			return categoryKnown(first.category, p, spoil.level) ? name : name && 'Undiscovered';
		};
		return [...map.entries()]
			.sort((a, b) => (order.length ? order.indexOf(a[0]) - order.indexOf(b[0]) : 0))
			.map(([name, list]) => ({ name, label: label(name, list[0].item), list, t: tally(app.profile, list.map((r) => r.item)) }));
	});

	const total = $derived(tally(app.profile, items));
</script>

{#if controls}
	<div class="controls">
		<div class="chips" role="group" aria-label="Filter">
			{#each FILTERS as f (f.id)}
				<button class="chip" aria-pressed={app.settings.filter === f.id} onclick={() => app.updateSettings({ filter: f.id })}>{f.label}</button>
			{/each}
		</div>
		<div class="spoil-row"><SpoilerToggle bind:level={spoil.level} /></div>
		<div class="row tools">
			<span class="muted small">{total.done} / {total.total} done</span>
			<span class="grow"></span>
			<button class="chip" aria-pressed={app.settings.onlyCompletion} onclick={() => app.updateSettings({ onlyCompletion: !app.settings.onlyCompletion })}>112% only</button>
			<button
				class="chip icon"
				aria-label={app.settings.view === 'list' ? 'Switch to image view' : 'Switch to list view'}
				onclick={() => app.updateSettings({ view: app.settings.view === 'list' ? 'grid' : 'list' })}
			>
				<Icon name={app.settings.view === 'list' ? 'grid' : 'rows'} size={18} />
			</button>
		</div>
	</div>
{/if}

{#if rows.length === 0}
	<div class="empty card">{emptyText}</div>
{:else}
	{#each groups as g (g.name)}
		{#if g.name}
			<div class="section-title"><span>{g.label}</span><span>{g.t.done}/{g.t.total}</span></div>
		{/if}
		{#if app.settings.view === 'grid'}
			<div class="grid">
				{#each g.list as r (r.item.id)}
					<ItemCard item={r.item} status={r.status} points={points(r.item.id) || undefined} />
				{/each}
			</div>
		{:else}
			<div class="list">
				{#each g.list as r (r.item.id)}
					<ItemRow item={r.item} status={r.status} points={points(r.item.id) || undefined} />
				{/each}
			</div>
		{/if}
	{/each}
{/if}

<style>
	.spoil-row {
		margin: 2px 0 4px;
	}
	.controls {
		position: sticky;
		top: calc(var(--top-h) + var(--safe-t));
		z-index: 5;
		background: color-mix(in srgb, var(--bg) 92%, transparent);
		backdrop-filter: blur(8px);
		margin: 0 -14px 4px;
		padding: 8px 14px 6px;
	}
	.tools {
		gap: 8px;
	}
	.grow {
		flex: 1;
	}
	.chip.icon {
		padding: 0 10px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
		gap: 10px;
	}
</style>
