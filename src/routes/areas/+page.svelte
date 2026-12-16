<script lang="ts">
	import { AREAS, ITEMS_BY_AREA, CATEGORY_BY_ID } from '#lib/data/index.ts';
	import type { AreaDef, CategoryId } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { tally, reqMet } from '#lib/logic/evaluate.ts';
	import { revealed, areaMapUrl } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import AreaMap from '#lib/ui/AreaMap.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';

	const FILTER_CATS: CategoryId[] = ['grub', 'charm', 'mask', 'vessel', 'ore', 'root', 'boss', 'relic', 'egg', 'bench', 'journal', 'chest', 'secret'];
	let cats = $state<CategoryId[]>([]);
	let selected = $state<AreaDef | null>(null);
	const toggleCat = (c: CategoryId) => (cats = cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]);

	const rows = $derived(
		AREAS.map((a) => {
			const items = (ITEMS_BY_AREA.get(a.id) ?? []).filter((i) => cats.length === 0 || cats.includes(i.category));
			return { a, t: tally(app.profile, items), open: reqMet(a.requires, app.profile) };
		}).filter((r) => r.t.total > 0)
	);
	const sel = $derived(selected ? rows.find((r) => r.a.id === selected!.id) : undefined);
	const name = (a: AreaDef, done: number) => (revealed(a, app.settings.spoiler, done > 0) ? a.name : 'Undiscovered area');
</script>

<TopBar title="Areas" />

<main class="page stack">
	<div class="chips" role="group" aria-label="Show categories on the map">
		<button class="chip" aria-pressed={cats.length === 0} onclick={() => (cats = [])}>Everything</button>
		{#each FILTER_CATS as c (c)}
			<button class="chip" aria-pressed={cats.includes(c)} onclick={() => toggleCat(c)}>{CATEGORY_BY_ID.get(c)!.name}</button>
		{/each}
	</div>

	<AreaMap categories={cats} bind:selected />
	<p class="tiny faint">Schematic overview, not to scale. Dashed outline: the usual way in needs abilities you have not marked yet. Greener means more done.</p>

	{#if sel}
		<div class="card sel">
			<div class="row"><h2 class="grow">{name(sel.a, sel.t.done)}</h2><span class="muted small">{sel.t.done}/{sel.t.total}</span></div>
			{#if revealed(sel.a, app.settings.spoiler, sel.t.done > 0)}<p class="muted small">{sel.a.summary}</p>{/if}
			{#if !sel.open}<p class="small warn"><Icon name="lock" size={14} /> {sel.a.accessNote}</p>{/if}
			<div class="row">
				<a class="btn primary grow" href={to.area(sel.a.id)}>Open area</a>
				<a class="btn" href={areaMapUrl(sel.a)} target="_blank" rel="noopener">Map <Icon name="external" size={16} /></a>
			</div>
		</div>
	{/if}

	<div class="list">
		{#each rows as r (r.a.id)}
			<a class="link-row" href={to.area(r.a.id)}>
				<span class="grow">
					<span class="row between"><span>{name(r.a, r.t.done)}</span><span class="muted small">{r.t.total - r.t.done ? `${r.t.total - r.t.done} left` : 'Done'}</span></span>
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
	.sel {
		display: flex;
		flex-direction: column;
		gap: 8px;
		border-color: var(--accent);
	}
	.warn {
		color: var(--warn);
	}
</style>
