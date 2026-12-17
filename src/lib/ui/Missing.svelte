<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import { ITEM_BY_ID, CATEGORY_BY_ID } from '#lib/data/index.ts';
	import type { Missing } from '#lib/logic/evaluate.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { categoryKnown, displayName } from '#lib/logic/guide.ts';
	import { to } from './nav.ts';
	import Self from './Missing.svelte';

	import type { SpoilerLevel } from '#lib/logic/progress.ts';

	/** `level` overrides the page's spoiler level, e.g. when the reader chose to show names here. */
	let { list, level }: { list: Missing[]; level?: SpoilerLevel } = $props();
	const lv = $derived(level ?? spoil.level);
</script>

<ul class="missing">
	{#each list as m, i (i)}
		<li>
			{#if m.kind === 'item'}
				{@const it = ITEM_BY_ID.get(m.id)}
				{#if it}<a href={to.item(it.id)}>{displayName(it, lv, app.profile)}</a>{/if}
			{:else if m.kind === 'count'}
				{m.need} {categoryKnown(m.category, app.profile, lv) ? CATEGORY_BY_ID.get(m.category)!.name.toLowerCase() : 'undiscovered things'} (you have {m.have})
			{:else}
				<span class="muted">{m.kind === 'all' ? 'All of:' : 'One of:'}</span>
				<Self list={m.options} {level} />
			{/if}
		</li>
	{/each}
</ul>

<style>
	.missing {
		margin: 4px 0;
		padding-left: 18px;
	}
	li {
		margin: 4px 0;
	}
</style>
