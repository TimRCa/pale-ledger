<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { everything } from '#lib/logic/evaluate.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import { to } from '#lib/ui/nav.ts';

	const e = $derived(everything(app.profile));
</script>

<TopBar title="Everything" back={to.home()} />

<main class="page stack">
	<section class="card stack">
		<div><strong class="big">{e.done}</strong><span class="muted"> / {e.total} steps</span></div>
		<div class="bar"><span style:width="{(e.done / e.total) * 100}%"></span></div>
		<p class="small muted">
			The Everything goal covers all content the app tracks, including what counts toward neither 112% nor achievements: grubs, Whispering Roots, relics,
			Rancid Eggs, Geo chests, benches, trams and lifts, map pins, keys, every Hunter's Journal entry (encountered and completed), Hall of Gods statues at
			all three difficulties, Pantheon bindings, secret rooms, one-time world events and optional NPC quests.
		</p>
		<p class="small muted">
			Not included: cut content, mods, repeatable actions (Geo rocks, farming, rematches), random events, Steel Soul or speedrun goals (tracked as
			achievements) and Pantheon no-damage runs (shown for reference only). For an exclusive choice, both sides are listed until you choose; after that only the side
			you took counts.
		</p>
	</section>
	<div class="list">
		{#each e.byCategory as c (c.id)}
			<a class="link-row" href={to.category(c.id)}>
				<span class="grow">
					<span class="row between"><span>{c.name}</span><span class="small muted">{c.tally.done}/{c.tally.total}</span></span>
					<span class="bar"><span style:width="{(c.tally.done / c.tally.total) * 100}%"></span></span>
				</span>
			</a>
		{/each}
	</div>
</main>

<style>
	.big {
		font-size: 1.6rem;
	}
	.grow {
		flex: 1;
	}
	.between {
		justify-content: space-between;
		margin-bottom: 6px;
	}
</style>
