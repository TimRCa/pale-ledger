<script lang="ts">
	import { ITEM_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import ItemList from '#lib/ui/ItemList.svelte';
	import { to } from '#lib/ui/nav.ts';

	let tab = $state<'favorites' | 'later' | 'notes'>('favorites');
	const ids = $derived(tab === 'notes' ? Object.keys(app.profile.notes) : app.profile[tab]);
	const items = $derived(ids.map((id) => ITEM_BY_ID.get(id)).filter((x) => !!x));
</script>

<TopBar title="Saved" back={to.more()} />

<main class="page">
	<div class="chips">
		<button class="chip" aria-pressed={tab === 'favorites'} onclick={() => (tab = 'favorites')}>Favourites ({app.profile.favorites.length})</button>
		<button class="chip" aria-pressed={tab === 'later'} onclick={() => (tab = 'later')}>Later ({app.profile.later.length})</button>
		<button class="chip" aria-pressed={tab === 'notes'} onclick={() => (tab = 'notes')}>With notes ({Object.keys(app.profile.notes).length})</button>
	</div>
	<ItemList {items} groupBy="category" controls={false} emptyText="Nothing saved yet. Use the star or bookmark on any item." />
</main>
