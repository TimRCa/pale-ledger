<script lang="ts">
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { page } from '$app/state';
	import { AREA_BY_ID, ITEMS_BY_AREA, POINTS_OF_NO_RETURN, CHOICES, ITEM_BY_ID } from '#lib/data/index.ts';
	import type { AreaId } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { missingReqs, reqMet, tally, choiceTaken } from '#lib/logic/evaluate.ts';
	import { areaKnown, areaMapUrl, wikiUrl } from '#lib/logic/guide.ts';
	import { isDone } from '#lib/logic/progress.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import ItemList from '#lib/ui/ItemList.svelte';
	import ItemMap from '#lib/ui/ItemMap.svelte';
	import Missing from '#lib/ui/Missing.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import TrackScope from '#lib/ui/TrackScope.svelte';
	import WarningCard from '#lib/ui/WarningCard.svelte';
	import { listFocus, focusItems } from '#lib/ui/track.svelte.ts';

	const area = $derived(AREA_BY_ID.get(page.params.area as AreaId));
	const allItems = $derived(area ? (ITEMS_BY_AREA.get(area.id) ?? []) : []);
	const items = $derived(focusItems(allItems, listFocus()));
	const t = $derived(tally(app.profile, items));
	const known = $derived(area ? areaKnown(area, spoil.level, app.profile) : false);
	const open = $derived(area ? reqMet(area.requires, app.profile) : true);
	// Warnings are about the whole area, whatever is tracked.
	const ids = $derived(new Set(allItems.map((i) => i.id)));
	const pnrs = $derived(
		POINTS_OF_NO_RETURN.filter((p) => !p.triggers.some((x) => isDone(app.profile, ITEM_BY_ID.get(x)!)) && [...p.triggers, ...p.doFirst].some((x) => ids.has(x)))
	);
	const choices = $derived(CHOICES.filter((c) => choiceTaken(app.profile, c.id) < 0 && (c.area === area?.id || c.options.some((o) => ids.has(o.item)))));

	$effect(() => {
		if (area) app.remember('lastArea', area.id);
	});
</script>

<TopBar title={area ? (known ? area.name : 'Undiscovered area') : 'Not found'} back={to.areas()} />

<main class="page">
	{#if area}
		<section class="head stack" aria-label="About this area">
			<h1 class="area-name" class:dream-name={known}>{known ? area.name : 'Undiscovered area'}</h1>
			{#if known}<p class="summary">{area.summary}</p>{/if}
			<div class="row count"><span class="grow small"><strong>{t.done}</strong> of {t.total} done</span><span class="badge">{#if !open}<Icon name="lock" size={12} />{/if}{open ? 'Probably reachable' : 'Probably locked'}</span></div>
			<div class="bar"><span style:width="{t.total ? (t.done / t.total) * 100 : 0}%"></span></div>
			{#if !open}
				<div class="small">
					<strong>Usual way in:</strong>
					<Missing list={missingReqs(area.requires, app.profile)} />
					<p class="muted">{area.accessNote}</p>
				</div>
			{/if}
			<div class="row">
				<a class="btn grow" href={areaMapUrl(area)} target="_blank" rel="noopener"><Icon name="map" size={18} />Interactive map<Icon name="external" size={14} /></a>
				<a class="btn" href={wikiUrl(area.wiki)} target="_blank" rel="noopener">Wiki<Icon name="external" size={14} /></a>
			</div>
		</section>

		{#if items.some((i) => i.markers?.length)}
			<div class="map-block"><ItemMap {items} zoomTo label={`Map of ${known ? area.name : 'this area'}`} /></div>
		{/if}

		{#if pnrs.length || choices.length}
			<div class="section-title"><span>Mind before going further</span></div>
			<div class="list">
				{#each pnrs as p (p.id)}<WarningCard pnr={p} level={spoil.level} />{/each}
				{#each choices as c (c.id)}<WarningCard choice={c} level={spoil.level} />{/each}
			</div>
		{/if}

		<TrackScope hidden={allItems.length - items.length} />
		<ItemList {items} groupBy="category" emptyText={items.length ? undefined : 'Nothing you track is in this area. Choose Everything to see it all.'} />
	{:else}
		<div class="card empty">Unknown area.</div>
	{/if}
</main>

<style>
	.head {
		margin: 4px 2px 8px;
		gap: 8px;
	}
	.area-name {
		margin: 0;
		font-size: 1.4rem;
		line-height: 1.1;
		text-wrap: balance;
	}
	.area-name.dream-name {
		font-size: 1.9rem;
		color: var(--accent-strong);
	}
	.summary {
		margin: 0;
		color: var(--muted);
		max-width: 60ch;
	}
	.count {
		margin-top: 4px;
	}
	.count strong {
		font-variant-numeric: tabular-nums;
	}
	.head .bar {
		height: 4px;
	}
	.map-block {
		margin: 12px 0;
	}
	.grow {
		flex: 1;
	}
</style>
