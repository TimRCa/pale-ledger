<script lang="ts">
	import { page } from '$app/state';
	import { ACHIEVEMENT_BY_ID, ITEM_BY_ID, CHOICES } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { achievementStatus, achievementProgress, globalAchievements, itemStatus, ACHIEVEMENT_STATUS_LABEL, STATUS_LABEL } from '#lib/logic/evaluate.ts';
	import { achievementName, displayName, revealed } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';

	const a = $derived(ACHIEVEMENT_BY_ID.get(page.params.id ?? ''));
	let reveal = $state(false);
	const unlocked = $derived(a ? !!app.profile.achievements[a.id] : false);
	const shown = $derived(a ? reveal || revealed(a, app.settings.spoiler, unlocked) : false);
	const level = $derived(reveal ? 2 : app.settings.spoiler);
	const status = $derived(a ? achievementStatus(a, app.profile) : 'locked');
	const prog = $derived(a ? achievementProgress(a, app.profile) : undefined);
	const owners = $derived(a ? (globalAchievements(app.profiles).get(a.id) ?? []) : []);
	const choice = $derived(a?.choice ? CHOICES.find((c) => c.id === a!.choice) : undefined);
	const RUN: Record<string, string> = { 'steel-soul': 'Needs a Steel Soul save (permadeath).', speedrun: 'Timed: the save\'s play time counts.', any: '' };
</script>

<TopBar title={a ? achievementName(a, level, unlocked) : 'Not found'} back={to.achievements()} />

<main class="page stack">
	{#if a}
		<section class="card stack">
			<div class="row">
				<span class="trophy" class:on={unlocked}><Icon name="trophy" size={28} /></span>
				<div class="grow">
					<div class="small muted">{a.group}{a.pack !== 'base' ? ` · ${a.pack.replace('-', ' ')}` : ''}</div>
					<div>{shown ? a.condition : a.hint}</div>
				</div>
			</div>
			<span class="badge" class:done={unlocked} class:gold={status === 'ready'}>{ACHIEVEMENT_STATUS_LABEL[status]}</span>
			{#if prog}
				<div class="row"><div class="bar grow"><span style:width="{(prog.done / prog.total) * 100}%"></span></div><span class="small muted">{prog.done}/{prog.total}</span></div>
			{/if}
			<button class="btn block" class:primary={!unlocked} onclick={() => app.setAchievement(a!.id, !unlocked, a!.name)}>
				<Icon name={unlocked ? 'undo' : 'check'} />{unlocked ? 'Remove confirmation' : 'Confirm unlocked'}
			</button>
			{#if !shown}<button class="btn" onclick={() => (reveal = true)}><Icon name="eye" size={18} />Reveal</button>{/if}
		</section>

		{#if RUN[a.run]}<div class="card small"><Icon name="info" size={16} /> {RUN[a.run]}</div>{/if}
		{#if a.missable && shown}<div class="card small warn"><Icon name="warning" size={16} /> {a.missable}</div>{/if}

		<section class="card">
			<h2>How</h2>
			<p>{level === 2 ? a.how : a.hint}</p>
			{#if level < 2}<button class="btn" onclick={() => (reveal = true)}>Show full guide</button>{/if}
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
						{#each a.excludes as x, i (x)}{@const o = ACHIEVEMENT_BY_ID.get(x)}{#if o}<a href={to.achievement(x)}>{achievementName(o, level, !!app.profile.achievements[x])}</a>{i < a.excludes.length - 1 ? ', ' : ''}{/if}{/each}.
						Use another profile for the other side.
					</p>
				{/if}
				{#if choice}<a class="small" href={to.choices()}>About this choice</a>{/if}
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
	.trophy {
		width: 52px;
		height: 52px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--surface-2);
		color: var(--faint);
	}
	.trophy.on {
		background: var(--gold);
		color: #1b1406;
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
</style>
