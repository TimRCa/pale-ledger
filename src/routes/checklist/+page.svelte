<script lang="ts">
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { CATEGORIES, AREAS, ITEMS_BY_CATEGORY, ITEMS_BY_AREA } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { tally, COMPLETION_ITEM_IDS } from '#lib/logic/evaluate.ts';
	import { areaKnown, categoryKnown, categoryName } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import TrackScope from '#lib/ui/TrackScope.svelte';
	import { listFocus, focusItems } from '#lib/ui/track.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';

	const focus = $derived(listFocus());
	const scope = (list: ItemDef[] = []) => focusItems(app.settings.onlyCompletion ? list.filter((i) => COMPLETION_ITEM_IDS.has(i.id)) : list, focus);
	const cats = $derived(CATEGORIES.map((c) => ({ c, t: tally(app.profile, scope(ITEMS_BY_CATEGORY.get(c.id))) })).filter((x) => x.t.total > 0));
	const areas = $derived(
		AREAS.map((a) => ({ a, t: tally(app.profile, scope(ITEMS_BY_AREA.get(a.id))) })).filter((x) => x.t.total > 0)
	);
</script>

<TopBar title="Checklist" />

<main class="page">
	<TrackScope />
	<div class="spoil-row"><SpoilerToggle bind:level={spoil.level} /></div>
	<div class="row seg-row">
		<div class="seg" role="tablist" aria-label="Group by">
			<button role="tab" aria-selected={app.settings.groupBy === 'category'} onclick={() => app.updateSettings({ groupBy: 'category' })}>By category</button>
			<button role="tab" aria-selected={app.settings.groupBy === 'area'} onclick={() => app.updateSettings({ groupBy: 'area' })}>By area</button>
		</div>
		<button class="chip" aria-pressed={app.settings.onlyCompletion} onclick={() => app.updateSettings({ onlyCompletion: !app.settings.onlyCompletion })}>112% only</button>
	</div>

	<div class="list">
		{#if app.settings.groupBy === 'category'}
			{#each cats as { c, t } (c.id)}
				<a class="link-row" href={to.category(c.id)}>
					<span class="ico" class:complete={t.done === t.total}><Icon name={categoryKnown(c.id, app.profile, spoil.level) ? c.icon : 'unknown'} size={20} /></span>
					<span class="grow">
						<span class="row between"><span>{categoryName(c.id, spoil.level, app.profile)}</span><span class="muted small">{t.done}/{t.total}</span></span>
						<span class="bar"><span style:width="{(t.done / t.total) * 100}%"></span></span>
					</span>
				</a>
			{/each}
		{:else}
			{#each areas as { a, t } (a.id)}
				<a class="link-row" href={to.area(a.id)}>
					<span class="ico" class:complete={t.done === t.total}><Icon name="map" size={20} /></span>
					<span class="grow">
						<span class="row between"><span>{areaKnown(a, spoil.level, app.profile) ? a.name : 'Undiscovered area'}</span><span class="muted small">{t.done}/{t.total}</span></span>
						<span class="bar"><span style:width="{(t.done / t.total) * 100}%"></span></span>
					</span>
				</a>
			{/each}
		{/if}
	</div>
</main>

<style>
	.spoil-row {
		margin-bottom: 10px;
	}
	.seg-row {
		justify-content: space-between;
		margin-bottom: 12px;
	}
	.seg {
		display: inline-flex;
		background: var(--surface-2);
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: 3px;
	}
	.seg button {
		min-height: 38px;
		padding: 0 14px;
		border-radius: 999px;
		font-size: 0.85rem;
		color: var(--muted);
	}
	/* The chosen grouping is an essence hairline, like a pressed chip. */
	.seg button[aria-selected='true'] {
		background: color-mix(in srgb, var(--essence) 9%, var(--surface-2));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--essence) 55%, var(--line-2));
		color: var(--essence);
		font-weight: 650;
	}
	/* Each group on a small dream plate; a finished group is lit. */
	.ico {
		flex: 0 0 40px;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		color: var(--muted);
		background: radial-gradient(circle at 50% 42%, var(--surface-3), var(--surface) 72%);
		border: 1px solid var(--line-2);
	}
	.ico.complete {
		color: var(--essence);
		border-color: color-mix(in srgb, var(--essence) 30%, var(--line-2));
		background: radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--essence) 16%, var(--surface-3)), var(--surface) 74%);
		box-shadow: 0 6px 20px -8px var(--essence-glow);
	}
	.link-row .bar {
		height: 4px;
	}
	.between {
		justify-content: space-between;
		margin-bottom: 6px;
	}
</style>
