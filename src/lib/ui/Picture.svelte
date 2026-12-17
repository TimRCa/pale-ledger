<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';
	import { CATEGORY_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { categoryKnown, itemKnown } from '#lib/logic/guide.ts';
	import { itemPicture } from './art.ts';
	import Icon from './Icon.svelte';

	/**
	 * Item artwork, or the category's line icon when there is none. Unrevealed items only get the
	 * category picture, and not even that while the category itself is unknown.
	 */
	let { item, size = 32, show = false, generic = false }: { item: ItemDef; size?: number; show?: boolean; generic?: boolean } = $props();
	// `generic`: only the category picture, even for a known item (when the name is withheld).
	const own = $derived(!generic && (show || itemKnown(item, spoil.level, app.profile)));
	const veiled = $derived(!own && !categoryKnown(item.category, app.profile, Math.max(spoil.level, app.reveal(item.id)) as 0 | 1 | 2));
	const src = $derived(veiled ? undefined : itemPicture(item, own));
	let failed = $state(false);
</script>

{#if src && !failed}
	<img class="pic" {src} alt="" width={size} height={size} loading="lazy" decoding="async" onerror={() => (failed = true)} />
{:else}
	<Icon name={veiled ? 'unknown' : CATEGORY_BY_ID.get(item.category)!.icon} {size} />
{/if}

<style>
	.pic {
		object-fit: contain;
		display: block;
	}
</style>
