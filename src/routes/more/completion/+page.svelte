<script lang="ts">
	import { ITEM_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { completion, countCategory, anyEndingDone } from '#lib/logic/evaluate.ts';
	import { displayName } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import type { CompletionEntry } from '#lib/data/types.ts';

	const comp = $derived(completion(app.profile));
	let onlyMissing = $state(false);
	const link = (e: CompletionEntry) => (e.rule.kind === 'item' ? to.item(e.rule.item) : e.rule.kind === 'any' ? to.item(e.rule.items[0]) : to.category(e.rule.category));
	const label = (e: CompletionEntry) => {
		if (e.rule.kind === 'item') {
			const it = ITEM_BY_ID.get(e.rule.item)!;
			return displayName(it, app.settings.spoiler, app.profile) === it.name ? e.label : displayName(it, app.settings.spoiler, app.profile);
		}
		if (e.rule.kind === 'count') return `${e.label} – you have ${countCategory(app.profile, e.rule.category)}`;
		return app.settings.spoiler >= 1 ? e.label : `Charm slot`;
	};
</script>

<TopBar title="Completion" back={to.home()} />

<main class="page stack">
	<section class="card stack">
		<div><strong class="big">{comp.percent}%</strong><span class="muted"> of 112%</span></div>
		<div class="bar"><span style:width="{(comp.percent / 112) * 100}%"></span></div>
		<ul class="small rules">
			<li>100% is the base game; the content packs add 12% (Grimm Troupe 6%, Lifeblood 1%, Godmaster 5%).</li>
			<li>Charm variants share a slot and count once. Mask Shards count per full mask, Vessel Fragments per full vessel.</li>
			<li>Grubs, Pale Ore, Charm Notches and the Pantheon of Hallownest give no completion.</li>
			<li><strong>Pure Completion</strong> needs 112% and then finishing the game. {comp.percent >= 112 ? (anyEndingDone(app.profile) ? 'You have an ending marked: confirm it after finishing at 112%.' : 'Now finish the game.') : ''}</li>
		</ul>
		<button class="chip" aria-pressed={onlyMissing} onclick={() => (onlyMissing = !onlyMissing)}>Only missing</button>
	</section>

	{#each comp.groups as g (g.group)}
		{@const list = comp.entries.filter((x) => x.entry.group === g.group && (!onlyMissing || !x.done))}
		{#if list.length}
			<div class="section-title"><span>{g.group}</span><span>{g.done}/{g.total}%</span></div>
			<div class="list">
				{#each list as { entry, done } (entry.id)}
					<a class="link-row" href={link(entry)}>
						<span class="tick" class:on={done}>{#if done}<Icon name="check" size={14} />{/if}</span>
						<span class="grow small">{label(entry)}</span>
						<span class="badge" class:gold={!done}>{entry.percent}%</span>
					</a>
				{/each}
			</div>
		{/if}
	{/each}
</main>

<style>
	.big {
		font-size: 1.6rem;
	}
	.rules {
		margin: 0;
		padding-left: 18px;
		color: var(--muted);
	}
	.rules li {
		margin: 4px 0;
	}
	.tick {
		width: 22px;
		height: 22px;
		border-radius: 6px;
		border: 2px solid var(--locked);
		display: grid;
		place-items: center;
		flex: 0 0 auto;
		color: #06140e;
	}
	.tick.on {
		background: var(--done);
		border-color: var(--done);
	}
	.grow {
		flex: 1;
	}
	.chip {
		align-self: flex-start;
	}
</style>
