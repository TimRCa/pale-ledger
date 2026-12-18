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
	 * with essence. `earned` glows pale gold instead (an achievement you have).
	 *
	 * Give `item` for a thing, or `src` (its picture) and `icon` (its kind) for anything else, such
	 * as an achievement.
	 */
	let {
		item,
		src,
		icon = 'unknown',
		size = 104,
		known,
		found = false,
		lit = false,
		earned = false
	}: { item?: ItemDef; src?: string; icon?: string; size?: number; known: boolean; found?: boolean; lit?: boolean; earned?: boolean } = $props();
	const veiled = $derived(!!item && !known && !categoryKnown(item.category, app.profile, Math.max(spoil.level, app.reveal(item.id)) as 0 | 1 | 2));
	const kind = $derived(veiled ? 'unknown' : item ? CATEGORY_BY_ID.get(item.category)!.icon : icon);
	const glyph = $derived(Math.round(size * 0.5));
</script>

{#snippet picture()}
	{#if item}<Picture {item} size={glyph} show />{:else}<img {src} alt="" width={glyph} height={glyph} />{/if}
{/snippet}

<span class="plate" class:lit={lit && !earned} class:earned style:--s="{size}px" aria-hidden="true">
	{#if known && (item || src) && found}
		{@render picture()}
	{:else if known && (item || src)}
		<span class="shade shape">{@render picture()}</span>
	{:else}
		<span class="shade"><Icon name={kind} size={glyph} weight={size > 60 ? 3.2 : 2.8} /></span>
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
	/* Earned: the same light in pale gold. */
	.plate.earned {
		border-color: color-mix(in srgb, var(--gold) 45%, var(--line-2));
		background: radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--gold) 14%, var(--surface-3)), var(--surface) 74%);
		box-shadow: 0 6px 24px -8px color-mix(in srgb, var(--gold) 40%, transparent);
	}
	img {
		display: block;
		object-fit: contain;
	}
	.shade {
		display: grid;
		color: var(--bg);
		filter: drop-shadow(0 0 1px color-mix(in srgb, var(--essence) 22%, transparent));
	}
	.lit .shade {
		color: var(--shade);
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
