<script lang="ts">
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { ITEMS, inGameOrder } from '#lib/data/index.ts';
	import type { CategoryId, ItemDef } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { maxLevel } from '#lib/logic/progress.ts';
	import { completion } from '#lib/logic/evaluate.ts';
	import { itemKnown, categoryKnown } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Picture from '#lib/ui/Picture.svelte';
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import { to } from '#lib/ui/nav.ts';
	import { goto } from '$app/navigation';

	const STEPS: { title: string; text: string; cats: CategoryId[]; filter?: (i: ItemDef) => boolean }[] = [
		{ title: 'Abilities & spells', text: 'Tap everything you already have. Upgrades also mark what they build on.', cats: ['ability', 'spell', 'dream-nail', 'nail', 'nail-art'] },
		{ title: 'Bosses & other fights', text: 'Bosses you have defeated and other fights you have won, in Hunter\'s Journal order.', cats: ['boss', 'warrior', 'dreamer'] },
		{ title: 'Charms', text: 'Charms you own, in the same order as your inventory. Unbreakable versions also mark the fragile ones.', cats: ['charm'] },
		{ title: 'Masks, vessels & upgrades', text: 'Shards and fragments by where you got them, plus Pale Ore and notches.', cats: ['mask', 'vessel', 'ore', 'notch'] },
		{ title: 'Travel, maps & keys', text: 'Stag Stations you have opened, maps you have bought and key items.', cats: ['stag', 'map', 'key'], filter: (i) => i.category !== 'map' || i.group === 'Area maps' || i.id === 'map-quill' },
		{ title: 'Late game', text: 'Late challenges, endings and story quests.', cats: ['colosseum', 'grimm', 'pantheon', 'ending', 'quest'], filter: (i) => i.category !== 'pantheon' || i.id.endsWith('-complete') }
	];

	let step = $state(0);
	// Setup is for saves already under way, where hidden names make it hard to find what you have: ask first.
	let answered = $state(false);
	const ask = $derived(!answered && spoil.level === 0 && (app.profile.lift?.names ?? 0) === 0);
	function showNames(show: boolean) {
		if (show) spoil.level = 1;
		answered = true;
	}
	const s = $derived(STEPS[step]);
	const groups = $derived(
		s
			? s.cats.map((c) => ({ c, items: inGameOrder(c, ITEMS.filter((i) => i.category === c && (!s.filter || s.filter(i)))) }))
			: []
	);
	const pct = $derived(completion(app.profile).percent);
	const flip = (i: ItemDef) => app.setLevel(i.id, app.level(i.id) >= maxLevel(i) ? 0 : maxLevel(i), { silent: true });
	function finish() {
		app.updateProfile(app.profile.id, { setupDone: true });
		goto(to.home());
	}
	const groupName: Partial<Record<CategoryId, string>> = { 'dream-nail': 'Dream Nail', 'nail-art': 'Nail Arts', nail: 'Nail upgrades', ability: 'Abilities', spell: 'Spells' };
</script>

<TopBar title="Quick setup" back={to.more()} />

<main class="page stack">
	<div class="row">
		<div class="dots" aria-label={`Step ${step + 1} of ${STEPS.length + 1}`}>
			{#each [...STEPS, null] as _, i (i)}<span class:on={i <= step}></span>{/each}
		</div>
		<span class="small muted pct">{pct}%</span>
	</div>

	{#if s}
		<div>
			<h2>{s.title}</h2>
			<p class="small muted">{s.text}</p>
			{#if !ask}
			<div class="spoil-row">
				<SpoilerToggle bind:level={spoil.level} label="Names" />
				{#if spoil.level < 2}<p class="tiny faint">Hidden names show as ???. Hint and Full guide show more of them.</p>{/if}
			</div>
			{/if}
		</div>
		{#if ask}
			<section class="card stack" aria-label="Show names?">
				<strong>Show the names?</strong>
				<p class="small muted">This save hides the names of things you have not marked. To find what you already have, it helps to see them, but they also name what you have not found yet. Big story spoilers stay hidden either way.</p>
				<div class="row">
					<button class="btn primary grow" onclick={() => showNames(true)}>Show names</button>
					<button class="btn grow" onclick={() => showNames(false)}>Keep them hidden</button>
				</div>
			</section>
		{:else}
		{#each groups as g (g.c)}
			{#if g.items.length}
				<div class="section-title"><span>{!categoryKnown(g.c, app.profile, spoil.level) ? 'Undiscovered category' : (groupName[g.c] ?? g.items[0].category.replace('-', ' '))}</span><span>{g.items.filter((i) => app.level(i.id) >= maxLevel(i)).length}/{g.items.length}</span></div>
				<div class="tiles">
					{#each g.items as i (i.id)}
						{@const on = app.level(i.id) >= maxLevel(i)}
						<button class="tile" class:on aria-pressed={on} onclick={() => flip(i)}>
							<span class="pic"><Picture item={i} size={30} />{#if on}<span class="check"><Icon name="check" size={12} /></span>{/if}</span>
							<span>{itemKnown(i, spoil.level, app.profile) ? i.name : '???'}</span>
						</button>
					{/each}
				</div>
			{/if}
		{/each}
		{/if}
		<div class="row nav">
			<button class="btn" disabled={step === 0} onclick={() => (step -= 1)}>Back</button>
			<button class="btn primary grow" onclick={() => (step += 1)}>Next</button>
		</div>
		<button class="btn block" onclick={finish}>Skip the rest</button>
	{:else}
		<div class="card stack">
			<h2>Almost done</h2>
			<p>Your profile is at <strong>{pct}%</strong>. Grubs, Whispering Roots, relics, benches and journal entries are quickest to mark from the Checklist or an area page.</p>
			<p class="small muted">Achievements are never ticked automatically: open Achievements and confirm the ones the game already shows. Entries marked “Confirm” look earned.</p>
			<button class="btn primary block" onclick={finish}>Finish</button>
			<a class="btn block" href={to.achievements()}>Confirm achievements</a>
		</div>
	{/if}
</main>

<style>
	.dots {
		flex: 1;
		display: flex;
		gap: 6px;
	}
	.dots span {
		flex: 1;
		height: 4px;
		border-radius: 999px;
		background: var(--surface-3);
	}
	.dots span.on {
		background: var(--accent);
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 8px;
	}
	.tile {
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: 48px;
		padding: 6px 10px;
		text-align: left;
		font-size: 0.85rem;
		line-height: 1.2;
		border-radius: var(--radius-sm);
		background: var(--surface);
		border: 1px solid var(--line);
	}
	.tile.on {
		background: color-mix(in srgb, var(--essence) 9%, var(--surface));
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line));
		color: var(--essence);
	}
	.pic {
		position: relative;
		flex: 0 0 36px;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		color: var(--muted);
		background: radial-gradient(circle at 50% 42%, var(--surface-3), var(--surface) 72%);
		border: 1px solid var(--line-2);
	}
	.tile.on .pic {
		border-color: color-mix(in srgb, var(--essence) 45%, var(--line-2));
	}
	.pct {
		font-variant-numeric: tabular-nums;
	}
	.check {
		position: absolute;
		right: -5px;
		bottom: -5px;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--done);
		color: var(--on-light);
	}
	.spoil-row {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin-top: 8px;
	}
	.nav {
		position: sticky;
		bottom: calc(var(--nav-h) + var(--safe-b));
		padding: 8px 0;
		background: var(--bg);
		box-shadow: 0 -12px 12px -4px var(--bg);
		z-index: 2;
	}
	.nav .btn:disabled {
		opacity: 1;
		color: var(--faint);
	}
	.grow {
		flex: 1;
	}
	h2 {
		text-transform: none;
	}
</style>
