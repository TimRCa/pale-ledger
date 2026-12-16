<script lang="ts">
	import { ITEM_BY_ID, CATEGORY_BY_ID } from '#lib/data/index.ts';
	import type { Missing } from '#lib/logic/evaluate.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { displayName } from '#lib/logic/guide.ts';
	import { to } from './nav.ts';
	import Self from './Missing.svelte';

	let { list }: { list: Missing[] } = $props();
</script>

<ul class="missing">
	{#each list as m, i (i)}
		<li>
			{#if m.kind === 'item'}
				{@const it = ITEM_BY_ID.get(m.id)}
				{#if it}<a href={to.item(it.id)}>{displayName(it, app.settings.spoiler, app.profile)}</a>{/if}
			{:else if m.kind === 'count'}
				{m.need} {CATEGORY_BY_ID.get(m.category)!.name.toLowerCase()} (you have {m.have})
			{:else}
				<span class="muted">One of:</span>
				<Self list={m.options} />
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
