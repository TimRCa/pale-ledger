<script lang="ts">
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { achievementSummary, achievementProgress, globalAchievements, completion, ACHIEVEMENT_STATUS_LABEL, type AchievementStatus } from '#lib/logic/evaluate.ts';
	import { achievementName, achievementKnown, achievementVeiled, itemKnown } from '#lib/logic/guide.ts';
	import type { AchievementDef } from '#lib/data/types.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Silhouette from '#lib/ui/Silhouette.svelte';
	import { achievementPicture } from '#lib/ui/art.ts';
	import { to } from '#lib/ui/nav.ts';
	import TrackScope from '#lib/ui/TrackScope.svelte';
	import { trackView } from '#lib/ui/track.svelte.ts';
	import { achievementInFocus, achievementItems } from '#lib/logic/companion.ts';

	type F = 'all' | 'unlocked' | 'open' | 'ready' | 'locked' | 'other';
	let filter = $state<F>('all');
	// Back to Achievements keeps its filter (never the spoiler level, see +layout).
	export const snapshot = { capture: () => filter, restore: (v: F) => (filter = v) };
	const FILTERS: { id: F; label: string }[] = [
		{ id: 'all', label: 'All' },
		{ id: 'open', label: 'Missing' },
		{ id: 'ready', label: 'Confirm' },
		{ id: 'locked', label: 'Not yet' },
		{ id: 'other', label: 'Other save' },
		{ id: 'unlocked', label: 'Unlocked' }
	];
	const pass = (s: AchievementStatus) =>
		filter === 'all' ||
		(filter === 'unlocked' && s === 'unlocked') ||
		(filter === 'open' && s !== 'unlocked') ||
		(filter === 'ready' && s === 'ready') ||
		(filter === 'locked' && s === 'locked') ||
		(filter === 'other' && (s === 'separate-run' || s === 'missed'));

	const pct = $derived(completion(app.profile).percent);
	const sum = $derived(achievementSummary(app.profile));
	const glob = $derived(globalAchievements(app.profiles));
	const inScope = (a: (typeof sum.list)[number]['a']) => trackView.all || achievementInFocus(a, app.settings.focus, app.settings.trackAchievements);
	const outside = $derived(sum.list.filter((x) => !inScope(x.a)).length);
	const groups = $derived.by(() => {
		const out: { name: string; list: typeof sum.list }[] = [];
		for (const x of sum.list) {
			if (!pass(x.status) || !inScope(x.a)) continue;
			// A group named after a category the player has not met yet stays unnamed.
			const name = achievementVeiled(x.a, spoil.level, app.profile) ? 'Hidden for now' : x.a.group;
			let g = out.find((o) => o.name === name);
			if (!g) out.push((g = { name, list: [] }));
			g.list.push(x);
		}
		return out;
	});
	// Gold only for what is earned; the rest stay plain so nothing shouts.
	const badge: Record<AchievementStatus, string> = { unlocked: 'gold', ready: 'ready', available: '', locked: '', 'separate-run': '', missed: '' };
	// Same rule as the Tracker tiles: a picture only once its name and first item are known.
	const pic = (a: AchievementDef) => {
		const first = achievementItems(a)[0];
		return achievementPicture(a, achievementKnown(a, spoil.level, app.profile) && (!first || itemKnown(first, spoil.level, app.profile)));
	};
</script>

<TopBar title="Achievements" />

<main class="page">
	<TrackScope hidden={outside} />
	<div class="spoil-row"><SpoilerToggle bind:level={spoil.level} /></div>
	<div class="head">
		<p class="count"><strong>{sum.unlocked}</strong> of 63 on {app.profile.name}{#if app.profiles.length > 1}<span class="muted">&nbsp;· {glob.size} across all {app.profiles.length} profiles</span>{/if}</p>
		<div class="bar"><span style:width="{(sum.unlocked / 63) * 100}%"></span></div>
		<p class="tiny faint">Tap the circle to confirm an achievement once the game shows it. “Confirm” means the tracker thinks you have earned it.</p>
	</div>

	<div class="chips filters" role="group" aria-label="Filter">
		{#each FILTERS as f (f.id)}
			<button class="chip" aria-pressed={filter === f.id} onclick={() => (filter = f.id)}>{f.label}</button>
		{/each}
	</div>

	{#each groups as g (g.name)}
		<div class="section-title"><span>{g.name}</span><span>{g.list.filter((x) => x.status === 'unlocked').length}/{g.list.length}</span></div>
		<div class="list">
			{#each g.list as { a, status } (a.id)}
				{@const unlocked = status === 'unlocked'}
				{@const prog = achievementProgress(a, app.profile, pct)}
				{@const others = (glob.get(a.id) ?? []).filter((n) => n !== app.profile.name)}
				{@const shown = achievementKnown(a, spoil.level, app.profile)}
				{@const veiled = achievementVeiled(a, spoil.level, app.profile)}
				{@const art = pic(a)}
				<div class="ach" class:dim={status === 'missed'}>
					<button class="check" class:on={unlocked} class:ready={status === 'ready'} aria-pressed={unlocked} aria-label={`${unlocked ? 'Unconfirm' : 'Confirm'} ${achievementName(a, spoil.level, app.profile)}`} onclick={() => app.setAchievement(a.id, !unlocked, a.name)}>
						{#if unlocked}<Icon name="check" />{/if}
					</button>
					<a class="main" href={to.achievement(a.id)}>
						<Silhouette src={art} icon="trophy" size={40} known={!!art} found={unlocked || status === 'ready'} earned={unlocked} />
						<span class="text">
							<span class="name">{achievementName(a, spoil.level, app.profile)}</span>
							<span class="sub">{shown ? a.condition : veiled ? 'Open it for a hint.' : a.hint}</span>
							{#if prog && !unlocked && prog.done > 0}
								<span class="mini"><span class="bar"><span style:width="{(prog.done / prog.total) * 100}%"></span></span><span class="tiny muted">{prog.done}/{prog.total}</span></span>
							{/if}
						</span>
						<span class="meta">
							{#if status !== 'unlocked' && status !== 'available'}<span class="badge {badge[status]}">{ACHIEVEMENT_STATUS_LABEL[status]}</span>{/if}
							{#if others.length && !unlocked}<span class="badge" title={`Unlocked on ${others.join(', ')}`}>other save</span>{/if}
							{#if a.excludes?.length}<span title="Exclusive with another achievement"><Icon name="fork" size={14} /></span>{/if}
							{#if a.missable}<span class="badge warn" title="Missable" aria-label="Can be missed"><Icon name="warning" size={12} /></span>{/if}
						</span>
					</a>
				</div>
			{/each}
		</div>
	{/each}
	{#if groups.length === 0}<div class="card empty">No achievements match this filter{outside && !trackView.all ? ' among what you track' : ''}.</div>{/if}
</main>

<style>
	.spoil-row {
		margin-bottom: 10px;
	}
	.head {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 2px 2px 0;
	}
	.count {
		margin: 0;
		color: var(--muted);
	}
	.count strong {
		color: var(--text);
		font-variant-numeric: tabular-nums;
	}
	.filters {
		margin-top: 12px;
	}
	.ach {
		display: flex;
		min-height: 62px;
	}
	.check {
		flex: 0 0 56px;
		display: grid;
		place-items: center;
		position: relative;
		color: var(--on-gold);
	}
	.check::before {
		content: '';
		position: absolute;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		border: 2px solid var(--locked);
	}
	.check.ready::before {
		border-color: color-mix(in srgb, var(--gold) 60%, transparent);
	}
	.check.on::before {
		background: var(--gold);
		border-color: var(--gold);
	}
	.check :global(svg) {
		position: relative;
	}
	.main {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 12px 8px 0;
		color: var(--text);
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.name {
		font-weight: 600;
	}
	.sub {
		font-size: 0.8rem;
		color: var(--muted);
	}
	.mini {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.mini .bar {
		flex: 1;
		max-width: 140px;
	}
	.meta {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 4px;
		color: var(--faint);
	}
	.dim {
		opacity: 0.55;
	}
</style>
