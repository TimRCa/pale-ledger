<script lang="ts">
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { CATEGORY_BY_ID, AREA_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { completion, completionByCategory, achievementSummary, everything, globalAchievements } from '#lib/logic/evaluate.ts';
	import { suggestions, warnings, displayName } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Progress from '#lib/ui/Progress.svelte';
	import ItemRow from '#lib/ui/ItemRow.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';

	const comp = $derived(completion(app.profile));
	const ach = $derived(achievementSummary(app.profile));
	const glob = $derived(globalAchievements(app.profiles).size);
	const every = $derived(everything(app.profile));
	const next = $derived(suggestions(app.profile, { limit: 6 }));
	const warns = $derived(warnings(app.profile));
	const missingGroups = $derived(completionByCategory(comp).filter((g) => g.done < g.total).sort((a, b) => b.total - b.done - (a.total - a.done)));
	const lastCat = $derived(app.profile.lastCategory ? CATEGORY_BY_ID.get(app.profile.lastCategory as never) : undefined);
	const lastArea = $derived(app.profile.lastArea ? AREA_BY_ID.get(app.profile.lastArea as never) : undefined);
	const ready = $derived(ach.list.filter((x) => x.status === 'ready').length);
	const pure = $derived(comp.percent >= 112);
</script>

<TopBar title="Pale Ledger" />

<main class="page stack">
	{#if !app.profile.setupDone}
		<a class="card banner" href={to.setup()}>
			<Icon name="wand" />
			<span class="grow"><strong>Already playing?</strong><br /><span class="muted small">Quick setup marks what you already have in a few taps.</span></span>
			<Icon name="chevron" />
		</a>
	{/if}

	<section class="card goals" aria-label="Goals">
		<a href={to.completion()}><Progress value={comp.percent} max={112} label="Completion" sub="of 112%" /></a>
		<a href={to.achievements()}><Progress value={ach.unlocked} max={ach.total} label="Achievements" sub="of 63" /></a>
		<a href={to.everything()}><Progress value={every.total ? Math.floor((every.done / every.total) * 100) : 0} max={100} label="Everything" sub="%" /></a>
	</section>
	<p class="muted small center">
		{#if pure}
			112% reached. <strong>Pure Completion</strong> also needs you to finish the game afterwards.
		{:else}
			{112 - comp.percent}% to go for 112%.
		{/if}
		{glob > ach.unlocked ? ` ${glob}/63 achievements across all profiles.` : ''}
		{ready ? ` ${ready} achievement${ready > 1 ? 's look' : ' looks'} earned – confirm them.` : ''}
	</p>

	{#if lastCat || lastArea}
		<div class="row continue">
			{#if lastCat}<a class="btn grow" href={to.category(lastCat.id)}><Icon name={lastCat.icon} size={18} />{lastCat.name}</a>{/if}
			{#if lastArea}<a class="btn grow" href={to.area(lastArea.id)}><Icon name="map" size={18} />{lastArea.name}</a>{/if}
		</div>
	{/if}

	<div><SpoilerToggle bind:level={spoil.level} /></div>

	{#if warns.length}
		<div class="section-title"><span>Before you continue</span></div>
		<div class="list">
			{#each warns as w (w.pnr?.id ?? w.choice?.id)}
				<a class="link-row" href={to.choice(w.pnr?.id ?? w.choice!.id)}>
					<span class="warn-ico"><Icon name="warning" /></span>
					<span class="grow">
						<span>{spoil.level === 2 ? (w.pnr?.title ?? w.choice?.title) : (w.pnr?.safeWarning ?? w.choice?.safeWarning)}</span>
						{#if w.pending.length}
							<span class="muted small" style="display:block">Do first: {w.pending.map((i) => displayName(i, spoil.level, app.profile)).join(', ')}</span>
						{/if}
					</span>
					<Icon name="chevron" size={18} />
				</a>
			{/each}
		</div>
	{/if}

	<div class="section-title"><span>Recommended next</span><span class="tiny">probably reachable now</span></div>
	{#if next.length}
		<div class="list">
			{#each next as s (s.item.id)}
				<ItemRow item={s.item} status={s.status} sub={`${AREA_BY_ID.get(s.item.area)?.name} · ${s.reasons.join(' · ') || CATEGORY_BY_ID.get(s.item.category)!.name}`} />
			{/each}
		</div>
	{:else}
		<div class="card empty">Nothing obvious is reachable. Check the Areas tab, or mark new abilities.</div>
	{/if}

	{#if missingGroups.length}
		<div class="section-title"><span>Missing for 112%</span><a href={to.completion()} class="tiny">Details</a></div>
		<div class="list">
			{#each missingGroups.slice(0, 6) as g (g.category)}
				<a class="link-row" href={to.category(g.category)}>
					<span class="grow">{g.name}</span>
					<span class="badge gold">+{g.total - g.done}%</span>
				</a>
			{/each}
		</div>
	{/if}

	{#if !app.durable}
		<div class="card small warn-card"><Icon name="warning" size={18} /> This browser is not saving data permanently (private mode?). Export a backup under More → Backup.</div>
	{/if}
</main>

<style>
	.banner {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--text);
		border-color: color-mix(in srgb, var(--accent) 40%, var(--line));
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.goals {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 6px;
		justify-items: center;
		color: var(--text);
	}
	.goals a {
		color: inherit;
	}
	.center {
		text-align: center;
	}
	.continue .btn {
		font-weight: 550;
		font-size: 0.9rem;
		overflow: hidden;
	}
	.warn-ico {
		color: var(--warn);
		display: grid;
	}
	.warn-card {
		display: flex;
		gap: 8px;
		color: var(--warn);
	}
</style>
