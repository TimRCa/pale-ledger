<script lang="ts">
	import { page } from '$app/state';
	import { CATEGORY_BY_ID, ITEMS_BY_CATEGORY, inGameOrder, hasInGameOrder } from '#lib/data/index.ts';
	import type { CategoryId } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import ItemList from '#lib/ui/ItemList.svelte';
	import { to } from '#lib/ui/nav.ts';
	import { listFocus, focusItems } from '#lib/ui/track.svelte.ts';
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { categoryKnown } from '#lib/logic/guide.ts';

	const id = $derived(page.params.category as CategoryId);
	const cat = $derived(CATEGORY_BY_ID.get(id));
	// Charms and fights follow the game's own list, so headings would only break it up.
	const all = $derived(inGameOrder(id, ITEMS_BY_CATEGORY.get(id) ?? []));
	const groupBy = $derived(app.settings.areaGroups ? 'area' : hasInGameOrder(id) ? 'none' : 'group');
	const items = $derived(focusItems(all, listFocus()));
	let showInfo = $state(false);
	const known = $derived(cat ? categoryKnown(cat.id, app.profile, spoil.level) : false);

	$effect(() => {
		if (cat) app.remember('lastCategory', cat.id);
	});
</script>

<TopBar title={cat ? (known ? cat.name : 'Undiscovered category') : 'Not found'} back={to.checklist()} />

<main class="page">
	{#if cat}
		{#if known}
			<button class="info" onclick={() => (showInfo = !showInfo)} aria-expanded={showInfo}>
				<span class="muted small">{cat.description}</span>
				{#if showInfo}<span class="small scope">{cat.scope}</span>{:else}<span class="tiny faint more">Scope<Icon name="down" size={12} /></span>{/if}
			</button>
		{:else}
			<p class="muted small">You have not come across this in the game yet. Switch to Hint below to see what it is.</p>
		{/if}
		<ItemList {items} {groupBy} groups category hidden={all.length - items.length} emptyText={items.length ? undefined : 'Nothing here is tracked. Choose Everything under List options to see this category.'} />
	{:else}
		<div class="card empty">Unknown category.</div>
	{/if}
</main>

<style>
	.info {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 4px;
		min-height: var(--tap);
		text-align: left;
		width: 100%;
		margin-bottom: 4px;
	}
	.more {
		display: inline-flex;
		align-items: center;
		gap: 2px;
	}
	.scope {
		color: var(--text);
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		padding: 8px 10px;
	}
</style>
