<script lang="ts">
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { page } from '$app/state';
	import { ACHIEVEMENT_BY_ID, ITEM_BY_ID, CHOICES } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { achievementStatus, achievementProgress, globalAchievements, itemStatus, ACHIEVEMENT_STATUS_LABEL, STATUS_LABEL } from '#lib/logic/evaluate.ts';
	import { achievementName, achievementKnown, achievementVeiled, displayName, itemKnown, revealKey } from '#lib/logic/guide.ts';
	import { achievementItems } from '#lib/logic/companion.ts';
	import { achievementPicture } from '#lib/ui/art.ts';
	import Silhouette from '#lib/ui/Silhouette.svelte';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Ladder from '#lib/ui/Ladder.svelte';
	import GotIt from '#lib/ui/GotIt.svelte';
	import type { SpoilerLevel } from '#lib/logic/progress.ts';
	import { to } from '#lib/ui/nav.ts';

	const a = $derived(ACHIEVEMENT_BY_ID.get(page.params.id ?? ''));
	// One spoiler switch for name and guide, remembered on the profile like the cards.
	const key = $derived(a ? revealKey.achievement(a.id) : '');
	const howLevel = $derived(a ? app.reveal(key) : 0);
	const unlocked = $derived(a ? !!app.profile.achievements[a.id] : false);
	const shown = $derived(a ? achievementKnown(a, spoil.level, app.profile) : false);
	const veiled = $derived(a ? achievementVeiled(a, spoil.level, app.profile) : false);
	const level = $derived<SpoilerLevel>(Math.max(howLevel, spoil.level) as SpoilerLevel);
	const status = $derived(a ? achievementStatus(a, app.profile) : 'locked');
	const prog = $derived(a ? achievementProgress(a, app.profile) : undefined);
	const owners = $derived(a ? (globalAchievements(app.profiles).get(a.id) ?? []) : []);
	const pic = $derived.by(() => {
		if (!a) return undefined;
		const first = achievementItems(a)[0];
		return achievementPicture(a, shown && (!first || itemKnown(first, level, app.profile)));
	});
	const choice = $derived(a?.choice ? CHOICES.find((c) => c.id === a!.choice) : undefined);
	const RUN: Record<string, string> = { 'steel-soul': 'Needs a Steel Soul save (permadeath).', speedrun: 'Timed: the save\'s play time counts.', any: '' };
</script>

<TopBar title={a ? achievementName(a, spoil.level, app.profile) : 'Not found'} back={to.achievements()} />

<main class="page stack">
	{#if a}
		<section class="card stack">
			<div class="row">
				<Silhouette src={pic} icon="trophy" size={72} known={!!pic} found={unlocked || status === 'ready'} earned={unlocked} />
				<div class="grow">
					<div class="small muted">{veiled ? 'Achievement' : a.group}{a.pack !== 'base' ? ` · ${a.pack.replace('-', ' ')}` : ''}</div>
					<h1 class="ach-name">{achievementName(a, spoil.level, app.profile)}</h1>
					<div>{shown ? a.condition : veiled ? 'Hidden. Hint below tells what it is about.' : a.hint}</div>
					{#if !shown}<button class="chip reveal" onclick={() => app.setReveal(key, Math.max(1, howLevel, a!.spoiler ?? 0) as SpoilerLevel)}><Icon name="eye" size={14} />Show name</button>{/if}
				</div>
			</div>
			<span class="badge" class:gold={unlocked} class:ready={status === 'ready'}>{ACHIEVEMENT_STATUS_LABEL[status]}</span>
			{#if prog}
				<div class="row"><div class="bar grow"><span style:width="{(prog.done / prog.total) * 100}%"></span></div><span class="small muted">{prog.done}/{prog.total}</span></div>
			{/if}
			<GotIt block tone="gold" on={unlocked} ready={status === 'ready'} label="Confirm unlocked" onLabel="Unlocked" icon="trophy" onclick={() => app.setAchievement(a!.id, !unlocked, a!.name)} />
		</section>

		{#if RUN[a.run]}<div class="card small"><Icon name="info" size={16} /> {RUN[a.run]}</div>{/if}
		{#if a.missable && shown}<div class="card small warn"><Icon name="warning" size={16} /> {a.missable}</div>{/if}

		<section class="card how">
			<h2>How</h2>
			<p>{howLevel === 2 ? a.how : howLevel === 1 ? a.hint : 'Spoiler-free. Ask for a hint, or the full guide.'}</p>
			<div class="steps"><Ladder level={howLevel} set={(l) => app.setReveal(key, l)} what={achievementName(a, spoil.level, app.profile)} /></div>
		</section>

		{#if a.related.length && shown}
			<section class="card">
				<h2>Related</h2>
				<div class="list">
					{#each a.related as id (id)}
						{@const it = ITEM_BY_ID.get(id)}
						{#if it}
							<a class="link-row" href={to.item(id)}>
								<span class="grow">{displayName(it, level, app.profile)}</span>
								<span class="small muted">{STATUS_LABEL[itemStatus(app.profile, it)]}</span>
							</a>
						{/if}
					{/each}
				</div>
			</section>
		{/if}

		{#if (a.excludes?.length || choice) && shown}
			<section class="card">
				<h2>Exclusive</h2>
				{#if a.excludes?.length}
					<p class="small">Cannot be earned on the same save as:
						{#each a.excludes as x, i (x)}{@const o = ACHIEVEMENT_BY_ID.get(x)}{#if o}<a href={to.achievement(x)}>{achievementName(o, level, app.profile)}</a>{i < a.excludes.length - 1 ? ', ' : ''}{/if}{/each}.
						Use another profile for the other side.
					</p>
				{/if}
				{#if choice}<a class="small" href={to.choice(choice.id)}>About this choice</a>{/if}
			</section>
		{/if}

		<section class="card small">
			<h2>Across profiles</h2>
			{#if owners.length}<p>Unlocked on: {owners.join(', ')}</p>{:else}<p class="muted">Not confirmed on any profile yet.</p>{/if}
			<p class="faint tiny">Steam key: {a.steamKey}</p>
		</section>
	{:else}
		<div class="card empty">Unknown achievement.</div>
	{/if}
</main>

<style>
	.ach-name {
		margin: 2px 0 4px;
		font-size: 1.3rem;
		line-height: 1.2;
	}
	.reveal {
		margin-top: 8px;
		min-height: 34px;
		padding: 0 12px;
		font-size: 0.82rem;
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.warn {
		color: var(--warn);
	}
	h2 {
		margin-bottom: 6px;
	}
	.badge {
		align-self: flex-start;
	}
	.how {
		display: flex;
		flex-direction: column;
		gap: 8px;
		align-items: flex-start;
	}
	.how p,
	.how h2 {
		margin: 0;
	}
	.steps {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
</style>
