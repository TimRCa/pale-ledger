<script lang="ts">
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { AREAS, ITEMS, ITEMS_BY_AREA, CATEGORY_BY_ID } from '#lib/data/index.ts';
	import type { AreaDef, CategoryId } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { tally, reqMet, COMPLETION_ITEM_IDS } from '#lib/logic/evaluate.ts';
	import { areaKnown, categoryKnown } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import ItemMap from '#lib/ui/ItemMap.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import TrackScope from '#lib/ui/TrackScope.svelte';
	import ChecklistView from '#lib/ui/ChecklistView.svelte';
	import type { ItemDef } from '#lib/data/types.ts';
	import { listFocus, focusItems } from '#lib/ui/track.svelte.ts';

	const FILTER_CATS: CategoryId[] = ['grub', 'charm', 'mask', 'vessel', 'ore', 'notch', 'root', 'boss', 'warrior', 'relic', 'key', 'bench', 'stag', 'secret'];
	let cats = $state<CategoryId[]>([]);
	const focus = $derived(listFocus());
	let hideDone = $state(false);
	const toggleCat = (c: CategoryId) => (cats = cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]);
	// Like the category view: the tracked subset, the 112% only switch, then the chosen kinds.
	const scope = (list: ItemDef[] = []) =>
		focusItems(app.settings.onlyCompletion ? list.filter((i) => COMPLETION_ITEM_IDS.has(i.id)) : list, focus).filter((i) => cats.length === 0 || cats.includes(i.category));

	// Back to this view keeps the chosen kinds and Hide done (never the spoiler level, see +layout).
	export const snapshot = {
		capture: () => ({ cats: $state.snapshot(cats), hideDone }),
		restore: (v: { cats: CategoryId[]; hideDone: boolean }) => {
			cats = v.cats;
			hideDone = v.hideDone;
		}
	};

	const rows = $derived(
		AREAS.map((a) => {
			const items = scope(ITEMS_BY_AREA.get(a.id));
			return { a, t: tally(app.profile, items), open: reqMet(a.requires, app.profile) };
		}).filter((r) => r.t.total > 0)
	);
	const mapItems = $derived(scope(ITEMS));
	const name = (a: AreaDef) => (areaKnown(a, spoil.level, app.profile) ? a.name : 'Undiscovered area');
</script>

<TopBar title="Checklist" />

<main class="page stack">
	<TrackScope />
	<div><SpoilerToggle bind:level={spoil.level} /></div>
	<ChecklistView view="area" />
	<div class="chips" role="group" aria-label="Filter by category">
		<button class="chip" aria-pressed={cats.length === 0} onclick={() => (cats = [])}>Everything</button>
		{#each FILTER_CATS.filter((c) => categoryKnown(c, app.profile, spoil.level)) as c (c)}
			<button class="chip" aria-pressed={cats.includes(c)} onclick={() => toggleCat(c)}>{CATEGORY_BY_ID.get(c)!.name}</button>
		{/each}
	</div>

	<div class="list">
		{#each rows as r (r.a.id)}
			{@const left = r.t.total - r.t.done}
			{@const named = areaKnown(r.a, spoil.level, app.profile)}
			<a class="link-row place" class:locked={!r.open} href={to.area(r.a.id)}>
				<span class="grow">
					<span class="row between">
						<span class="name" class:dream-name={named}>{name(r.a)}</span>
						<span class="left small" class:all={!left}>{left ? `${left} left` : 'All done'}</span>
					</span>
					<span class="bar"><span style:width="{(r.t.done / r.t.total) * 100}%"></span></span>
				</span>
				{#if !r.open}<span class="lock" title="Probably locked for now"><Icon name="lock" size={16} /></span>{/if}
			</a>
		{/each}
	</div>

	<!-- The places come first; the whole map, busy with pins, waits one scroll below. -->
	<section class="stack map" aria-label="World map">
		<div class="row map-head">
			<h2 class="grow">World map</h2>
			<button class="chip" aria-pressed={hideDone} onclick={() => (hideDone = !hideDone)}><Icon name="check" size={16} />Hide done</button>
		</div>
		<ItemMap items={mapItems} {hideDone} />
	</section>
</main>

<style>
	.grow {
		flex: 1;
		min-width: 0;
	}
	.map {
		margin-top: 12px;
	}
	.map-head {
		align-items: center;
	}
	.map-head h2 {
		margin: 0;
	}
	.between {
		justify-content: space-between;
		align-items: baseline;
		margin-bottom: 8px;
	}
	.name {
		font-size: 1rem;
	}
	.name.dream-name {
		font-size: 1.14rem;
		line-height: 1.2;
	}
	.left {
		color: var(--muted);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.left.all {
		color: var(--essence);
	}
	.place.locked .name {
		color: var(--muted);
	}
	.lock {
		display: grid;
		color: var(--faint);
	}
</style>
