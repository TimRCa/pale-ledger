<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { everything } from '#lib/logic/evaluate.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import { to } from '#lib/ui/nav.ts';
	import { categoryName } from '#lib/logic/guide.ts';

	const e = $derived(everything(app.profile));
</script>

<TopBar title="Everything" back={to.home()} />

<main class="page stack">
	<section class="card stack">
		<p class="count"><strong>{e.done}</strong> of {e.total} steps</p>
		<div class="bar thin"><span style:width="{(e.done / e.total) * 100}%"></span></div>
		<p class="small muted">
			The Everything goal covers all content the app tracks, including what counts toward neither 112% nor achievements: grubs, relics, Rancid Eggs, Geo
			chests, benches, trams and lifts, map pins, keys, every Hunter's Journal entry (encountered and completed), secret rooms, one-time world events,
			optional NPC quests and every step of the late-game challenges.
		</p>
		<p class="small muted">
			Not included: cut content, mods, repeatable actions (Geo rocks, farming, rematches), random events, Steel Soul or speedrun goals (tracked as
			achievements) and no-damage challenge runs (shown for reference only). For an exclusive choice, both sides are listed until you choose; after that only the side
			you took counts.
		</p>
	</section>
	<div class="list">
		{#each e.byCategory as c (c.id)}
			<a class="link-row" href={to.category(c.id)}>
				<span class="grow">
					<span class="row between"><span>{categoryName(c.id, 0, app.profile)}</span><span class="small" class:muted={c.tally.done < c.tally.total} class:all={c.tally.done === c.tally.total}>{c.tally.done}/{c.tally.total}</span></span>
					<span class="bar thin"><span style:width="{(c.tally.done / c.tally.total) * 100}%"></span></span>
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
	.all {
		color: var(--essence);
	}
	.grow {
		flex: 1;
	}
	.between {
		justify-content: space-between;
		margin-bottom: 6px;
	}
</style>
