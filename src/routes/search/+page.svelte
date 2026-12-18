<script lang="ts">
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { onMount } from 'svelte';
	import { ITEM_BY_ID, ACHIEVEMENT_BY_ID, AREA_BY_ID } from '#lib/data/index.ts';
	import type { AreaId } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { itemStatus } from '#lib/logic/evaluate.ts';
	import { search, areaKnown, achievementName } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import ItemRow from '#lib/ui/ItemRow.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import TrackScope from '#lib/ui/TrackScope.svelte';
	import { listFocus, trackView } from '#lib/ui/track.svelte.ts';
	import { inFocus, achievementInFocus } from '#lib/logic/companion.ts';

	const KEY = 'pl-search';
	let q = $state('');
	let input: HTMLInputElement | undefined = $state();
	onMount(() => {
		q = sessionStorage.getItem(KEY) ?? '';
		input?.focus();
	});
	$effect(() => {
		sessionStorage.setItem(KEY, q);
	});
	const hits = $derived(search(q, spoil.level, app.profile));
	const areas = $derived(hits.filter((h) => h.kind === 'area'));
	const focus = $derived(listFocus());
	const allAchs = $derived(hits.filter((h) => h.kind === 'achievement'));
	const allItems = $derived(hits.filter((h) => h.kind === 'item'));
	const achs = $derived(trackView.all ? allAchs : allAchs.filter((h) => achievementInFocus(ACHIEVEMENT_BY_ID.get(h.id)!, app.settings.focus, app.settings.trackAchievements)));
	const items = $derived(allItems.filter((h) => inFocus(ITEM_BY_ID.get(h.id)!, focus)));
	const outside = $derived(allAchs.length - achs.length + allItems.length - items.length);
</script>

<TopBar title="Search" back={to.home()} />

<main class="page stack">
	<div><SpoilerToggle bind:level={spoil.level} /></div>
	<div class="search-box">
		<Icon name="search" size={20} />
		<input bind:this={input} type="search" bind:value={q} placeholder="Charms, bosses, areas, achievements…" aria-label="Search" autocomplete="off" enterkeyhint="search" />
		{#if q}<button aria-label="Clear" onclick={() => ((q = ''), input?.focus())}><Icon name="x" size={18} /></button>{/if}
	</div>

	{#if q}<TrackScope hidden={outside} />{/if}

	{#if q && hits.length === 0}
		<div class="card empty">No matches. Try another spelling or a nickname.{spoil.level < 2 ? ' Some names are hidden: switch to Full guide above to search them too.' : ''}</div>
	{/if}

	{#if areas.length}
		<div class="list">
			{#each areas as h (h.id)}
				{@const a = AREA_BY_ID.get(h.id as AreaId)!}
				{@const named = areaKnown(a, spoil.level, app.profile) || h.exact}
				<a class="link-row" href={to.area(h.id)}><Icon name="map" size={18} /><span class="grow" class:dream-name={named}>{named ? a.name : 'Undiscovered area'}</span><span class="small muted">Area</span></a>
			{/each}
		</div>
	{/if}

	{#if items.length}
		<div class="list">
			{#each items as h (h.id)}
				{@const it = ITEM_BY_ID.get(h.id)!}
				<ItemRow item={it} status={itemStatus(app.profile, it)} named={h.exact} />
			{/each}
		</div>
	{/if}

	{#if achs.length}
		<div class="section-title"><span>Achievements</span></div>
		<div class="list">
			{#each achs as h (h.id)}
				{@const a = ACHIEVEMENT_BY_ID.get(h.id)!}
				<a class="link-row" href={to.achievement(h.id)}><Icon name="trophy" size={18} /><span class="grow">{h.exact ? a.name : achievementName(a, spoil.level, app.profile)}</span>{#if app.profile.achievements[a.id]}<span class="badge gold">Unlocked</span>{/if}</a>
			{/each}
		</div>
	{/if}
</main>

<style>
	.search-box {
		position: sticky;
		top: calc(var(--top-h) + var(--safe-t) + 6px);
		z-index: 5;
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 0 6px 0 12px;
		background: var(--surface-2);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		color: var(--muted);
	}
	.search-box input {
		border: 0;
		background: transparent;
		padding-left: 0;
		color: var(--text);
		min-height: 52px;
	}
	.search-box input:focus {
		outline: none;
	}
	/* The clear button below replaces the browser's own. */
	.search-box input::-webkit-search-cancel-button {
		appearance: none;
	}
	.search-box button {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
	}
	.grow {
		flex: 1;
	}
</style>
