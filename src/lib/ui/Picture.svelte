<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';
	import { CATEGORY_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { revealed } from '#lib/logic/guide.ts';
	import { itemPicture } from './art.ts';
	import Icon from './Icon.svelte';

	/** Item artwork, or the category's line icon when there is none. Unrevealed items only get the category picture. */
	let { item, size = 32, show = false }: { item: ItemDef; size?: number; show?: boolean } = $props();
	const own = $derived(show || revealed(item, spoil.level, app.level(item.id) > 0));
	const src = $derived(itemPicture(item, own));
	let failed = $state(false);
</script>

{#if src && !failed}
	<img class="pic" {src} alt="" width={size} height={size} loading="lazy" decoding="async" onerror={() => (failed = true)} />
{:else}
	<Icon name={CATEGORY_BY_ID.get(item.category)!.icon} {size} />
{/if}

<style>
	.pic {
		object-fit: contain;
		display: block;
	}
</style>
