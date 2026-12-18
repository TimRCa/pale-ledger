<script lang="ts">
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { CATEGORIES, ITEMS_BY_CATEGORY } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { tally, COMPLETION_ITEM_IDS } from '#lib/logic/evaluate.ts';
	import { categoryKnown, categoryName } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import TrackScope from '#lib/ui/TrackScope.svelte';
	import ChecklistView from '#lib/ui/ChecklistView.svelte';
	import { listFocus, focusItems } from '#lib/ui/track.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';

	const focus = $derived(listFocus());
	const scope = (list: ItemDef[] = []) => focusItems(app.settings.onlyCompletion ? list.filter((i) => COMPLETION_ITEM_IDS.has(i.id)) : list, focus);
	const cats = $derived(CATEGORIES.map((c) => ({ c, t: tally(app.profile, scope(ITEMS_BY_CATEGORY.get(c.id))) })).filter((x) => x.t.total > 0));
</script>

<TopBar title="Checklist" />

<main class="page">
	<TrackScope />
	<div class="spoil-row"><SpoilerToggle bind:level={spoil.level} /></div>
	<div class="view-row"><ChecklistView view="category" /></div>

	<div class="list">
		{#each cats as { c, t } (c.id)}
			<a class="link-row" href={to.category(c.id)}>
				<span class="ico" class:complete={t.done === t.total}><Icon name={categoryKnown(c.id, app.profile, spoil.level) ? c.icon : 'unknown'} size={20} /></span>
				<span class="grow">
					<span class="row between"><span>{categoryName(c.id, spoil.level, app.profile)}</span><span class="muted small">{t.done}/{t.total}</span></span>
					<span class="bar"><span style:width="{(t.done / t.total) * 100}%"></span></span>
				</span>
			</a>
		{/each}
	</div>
</main>

<style>
	.spoil-row {
		margin-bottom: 10px;
	}
	.view-row {
		margin-bottom: 12px;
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
	.between {
		justify-content: space-between;
		margin-bottom: 6px;
	}
</style>
