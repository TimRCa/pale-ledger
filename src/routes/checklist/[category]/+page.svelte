<script lang="ts">
	import { page } from '$app/state';
	import { CATEGORY_BY_ID, ITEMS_BY_CATEGORY } from '#lib/data/index.ts';
	import type { CategoryId } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import ItemList from '#lib/ui/ItemList.svelte';
	import { to } from '#lib/ui/nav.ts';
	import TrackScope from '#lib/ui/TrackScope.svelte';
	import { listFocus, focusItems } from '#lib/ui/track.svelte.ts';

	const id = $derived(page.params.category as CategoryId);
	const cat = $derived(CATEGORY_BY_ID.get(id));
	const all = $derived(ITEMS_BY_CATEGORY.get(id) ?? []);
	const items = $derived(focusItems(all, listFocus()));
	let showInfo = $state(false);

	$effect(() => {
		if (cat) app.remember('lastCategory', cat.id);
	});
</script>

<TopBar title={cat?.name ?? 'Not found'} back={to.checklist()} />

<main class="page">
	{#if cat}
		<button class="info" onclick={() => (showInfo = !showInfo)} aria-expanded={showInfo}>
			<span class="muted small">{cat.description}</span>
			{#if showInfo}<span class="small scope">{cat.scope}</span>{:else}<span class="tiny faint">Scope ▾</span>{/if}
		</button>
		<TrackScope hidden={all.length - items.length} />
		<ItemList {items} groupBy={app.settings.groupBy === 'area' ? 'area' : 'group'} emptyText={items.length ? undefined : 'Nothing here is tracked. Choose Everything to see this category.'} />
	{:else}
		<div class="card empty">Unknown category.</div>
	{/if}
</main>

<style>
	.info {
		display: flex;
		flex-direction: column;
		gap: 4px;
		text-align: left;
		width: 100%;
		margin-bottom: 4px;
	}
	.scope {
		color: var(--text);
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		padding: 8px 10px;
	}
</style>
