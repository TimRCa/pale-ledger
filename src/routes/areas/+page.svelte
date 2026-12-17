<script lang="ts">
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { AREAS, ITEMS, ITEMS_BY_AREA, CATEGORY_BY_ID } from '#lib/data/index.ts';
	import type { AreaDef, CategoryId } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { tally, reqMet } from '#lib/logic/evaluate.ts';
	import { areaKnown, categoryKnown } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import ItemMap from '#lib/ui/ItemMap.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import TrackScope from '#lib/ui/TrackScope.svelte';
	import { listFocus, focusItems } from '#lib/ui/track.svelte.ts';

	const FILTER_CATS: CategoryId[] = ['grub', 'charm', 'mask', 'vessel', 'ore', 'notch', 'root', 'boss', 'warrior', 'relic', 'key', 'bench', 'stag', 'secret'];
	let cats = $state<CategoryId[]>([]);
	const focus = $derived(listFocus());
	let hideDone = $state(false);
	const toggleCat = (c: CategoryId) => (cats = cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]);

	const rows = $derived(
		AREAS.map((a) => {
			const items = focusItems(ITEMS_BY_AREA.get(a.id) ?? [], focus).filter((i) => cats.length === 0 || cats.includes(i.category));
			return { a, t: tally(app.profile, items), open: reqMet(a.requires, app.profile) };
		}).filter((r) => r.t.total > 0)
	);
	const mapItems = $derived(focusItems(ITEMS, focus).filter((i) => cats.length === 0 || cats.includes(i.category)));
	const name = (a: AreaDef) => (areaKnown(a, spoil.level, app.profile) ? a.name : 'Undiscovered area');
</script>

<TopBar title="Areas" />

<main class="page stack">
	<TrackScope />
	<div><SpoilerToggle bind:level={spoil.level} /></div>
	<div class="chips" role="group" aria-label="Show categories on the map">
		<button class="chip" aria-pressed={cats.length === 0} onclick={() => (cats = [])}>Everything</button>
		{#each FILTER_CATS.filter((c) => categoryKnown(c, app.profile, spoil.level)) as c (c)}
			<button class="chip" aria-pressed={cats.includes(c)} onclick={() => toggleCat(c)}>{CATEGORY_BY_ID.get(c)!.name}</button>
		{/each}
	</div>

	<div class="row"><button class="chip" aria-pressed={hideDone} onclick={() => (hideDone = !hideDone)}><Icon name="check" size={16} />Hide done</button></div>

	<ItemMap items={mapItems} {hideDone} />

	<div class="list">
		{#each rows as r (r.a.id)}
			<a class="link-row" href={to.area(r.a.id)}>
				<span class="grow">
					<span class="row between"><span>{name(r.a)}</span><span class="muted small">{r.t.total - r.t.done ? `${r.t.total - r.t.done} left` : 'Done'}</span></span>
					<span class="bar"><span style:width="{(r.t.done / r.t.total) * 100}%"></span></span>
				</span>
				{#if !r.open}<Icon name="lock" size={16} />{/if}
			</a>
		{/each}
	</div>
</main>

<style>
	.grow {
		flex: 1;
		min-width: 0;
	}
	.between {
		justify-content: space-between;
		margin-bottom: 6px;
	}
</style>
