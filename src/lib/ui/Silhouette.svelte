<script lang="ts">
	import type { ItemDef } from '#lib/data/types.ts';
	import { CATEGORY_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { categoryKnown } from '#lib/logic/guide.ts';
	import { spoil } from './spoil.svelte.ts';
	import Picture from './Picture.svelte';
	import Icon from './Icon.svelte';

	/**
	 * A thing on a round dream plate, as the Hunter's Journal draws it. Found things show their
	 * picture in full. Things not found yet stay in shadow: their own shape once their name is
	 * known, otherwise the shadow of their kind (the category's line icon, drawn heavy); a secret
	 * category is only a question. `lit`: the thing you are listening to, or one you found, glows
	 * with essence.
	 */
	let { item, size = 104, known, found = false, lit = false }: { item: ItemDef; size?: number; known: boolean; found?: boolean; lit?: boolean } = $props();
	const veiled = $derived(!known && !categoryKnown(item.category, app.profile, Math.max(spoil.level, app.reveal(item.id)) as 0 | 1 | 2));
	const glyph = $derived(Math.round(size * 0.5));
</script>

<span class="plate" class:lit style:--s="{size}px" aria-hidden="true">
	{#if known && found}
		<Picture {item} size={glyph} show />
	{:else if known}
		<span class="shade shape"><Picture {item} size={glyph} show /></span>
	{:else}
		<span class="shade"><Icon name={veiled ? 'unknown' : CATEGORY_BY_ID.get(item.category)!.icon} size={glyph} weight={size > 60 ? 3.2 : 2.8} /></span>
	{/if}
</span>

<style>
	.plate {
		flex: 0 0 auto;
		width: var(--s);
		height: var(--s);
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: radial-gradient(circle at 50% 42%, var(--surface-3), var(--surface) 72%);
		border: 1px solid var(--line-2);
		transition:
			box-shadow 700ms ease-out,
			border-color 700ms ease-out;
	}
	.plate.lit {
		border-color: color-mix(in srgb, var(--essence) 30%, var(--line-2));
		background: radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--essence) 16%, var(--surface-3)), var(--surface) 74%);
		box-shadow: 0 6px 26px -6px var(--essence-glow);
	}
	.shade {
		display: grid;
		color: var(--bg);
		filter: drop-shadow(0 0 1px color-mix(in srgb, var(--essence) 22%, transparent));
	}
	.lit .shade {
		color: #050308;
		filter: drop-shadow(0 0 6px var(--essence-glow));
	}
	/* Its own shape, in shadow: the picture flattened to black, rimmed with essence. */
	.shape :global(img) {
		filter: brightness(0) drop-shadow(0 0 1px color-mix(in srgb, var(--essence) 40%, transparent));
	}
	.lit .shape :global(img) {
		filter: brightness(0) drop-shadow(0 0 1px color-mix(in srgb, var(--essence) 70%, transparent)) drop-shadow(0 0 8px var(--essence-glow));
	}
	.shape :global(svg) {
		color: var(--bg);
	}
</style>
