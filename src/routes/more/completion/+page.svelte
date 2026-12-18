<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { completion, completionByCategory, anyEndingDone } from '#lib/logic/evaluate.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import { to } from '#lib/ui/nav.ts';
	import { categoryName } from '#lib/logic/guide.ts';

	const comp = $derived(completion(app.profile));
	const cats = $derived(completionByCategory(comp));
</script>

<TopBar title="Completion" back={to.home()} />

<main class="page stack">
	<section class="card stack">
		<p class="count"><strong>{comp.percent}%</strong> of 112%{#if comp.percent < 112}<span class="muted">&nbsp;· {112 - comp.percent}% to go</span>{/if}</p>
		<div class="bar thin"><span style:width="{(comp.percent / 112) * 100}%"></span></div>
		<ul class="small rules">
			<li>100% is the base game; the content packs add 12% (Grimm Troupe 6%, Lifeblood 1%, Godmaster 5%).</li>
			<li>Charm variants share a slot and count once. Mask Shards count per full mask, Vessel Fragments per full vessel.</li>
			<li>Grubs, Pale Ore, Charm Notches and a few late-game challenges give no completion.</li>
			<li><strong>Pure Completion</strong> needs 112% and then finishing the game. {comp.percent >= 112 ? (anyEndingDone(app.profile) ? 'You have an ending marked: confirm it after finishing at 112%.' : 'Now finish the game.') : ''}</li>
		</ul>
	</section>

	<p class="small muted">
		Each item is tracked in one checklist. There, the badge on an item shows the % it gives; turn on <strong>112% only</strong> to hide everything else.
	</p>

	<div class="list">
		{#each cats as c (c.category)}
			<a class="link-row" href={to.category(c.category)}>
				<span class="grow">
					<span class="row between"><span>{categoryName(c.category, 0, app.profile)}</span><span class="badge" class:gold={c.done === c.total}>{c.done}/{c.total}%</span></span>
					<span class="bar thin"><span style:width="{(c.done / c.total) * 100}%"></span></span>
				</span>
			</a>
		{/each}
	</div>
</main>

<style>
	.count {
		margin: 0;
		color: var(--muted);
	}
	.count strong {
		color: var(--text);
		font-variant-numeric: tabular-nums;
	}
	.thin {
		height: 4px;
	}
	.rules {
		margin: 0;
		padding-left: 18px;
		color: var(--muted);
	}
	.rules li {
		margin: 4px 0;
	}
	.grow {
		flex: 1;
	}
	.between {
		justify-content: space-between;
		margin-bottom: 6px;
	}
</style>
