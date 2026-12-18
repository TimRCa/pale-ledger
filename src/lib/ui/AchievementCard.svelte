<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import type { AchievementDef } from '#lib/data/types.ts';
	import { ITEM_BY_ID, CHOICES } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import type { SpoilerLevel } from '#lib/logic/progress.ts';
	import { achievementStatus, achievementProgress, isExcluded, ACHIEVEMENT_STATUS_LABEL } from '#lib/logic/evaluate.ts';
	import { achievementKnown, achievementName, achievementVeiled, displayName, itemKnown, revealKey } from '#lib/logic/guide.ts';
	import { achievementItems } from '#lib/logic/companion.ts';
	import { achievementPicture } from './art.ts';
	import Icon from './Icon.svelte';
	import Ladder from './Ladder.svelte';
	import { to } from './nav.ts';

	/**
	 * One achievement with a spoiler ladder, like HintCard: closed (condition, or only the hint when
	 * the achievement is hidden) → hint → full guide with the things it needs, remembered per
	 * achievement. Confirm from here.
	 */
	let { a, flat = false, badge = true }: { a: AchievementDef; flat?: boolean; badge?: boolean } = $props();

	const key = $derived(revealKey.achievement(a.id));
	const level = $derived(app.reveal(key));
	const p = $derived(app.profile);
	const unlocked = $derived(!!p.achievements[a.id]);
	const status = $derived(achievementStatus(a, p));
	const prog = $derived(achievementProgress(a, p));
	const known = $derived(achievementKnown(a, spoil.level, p));
	const veiled = $derived(achievementVeiled(a, spoil.level, p));
	const name = $derived(achievementName(a, spoil.level, p));
	const first = $derived(achievementItems(a)[0]);
	const pic = $derived(achievementPicture(a, known && (!first || itemKnown(first, Math.max(level, spoil.level) as SpoilerLevel, p))));
	const related = $derived(a.related.map((id) => ITEM_BY_ID.get(id)!).filter(Boolean).slice(0, 10));
	const choice = $derived(a.choice ? CHOICES.find((c) => c.id === a.choice) : undefined);
	const RUN: Record<string, string> = { 'steel-soul': 'Needs a Steel Soul save (permadeath).', speedrun: "Timed: the save's play time counts.", any: '' };
	const statusClass = $derived(unlocked ? 'done' : status === 'ready' ? 'gold' : status === 'missed' ? 'danger' : '');
</script>

<article class="ach" class:flat>
	<div class="top">
		<a class="art" class:on={unlocked} href={to.achievement(a.id)} aria-label={`Details for ${name}`}>
			{#if pic}<img src={pic} alt="" width="40" height="40" />{:else}<Icon name="trophy" size={28} />{/if}
		</a>
		<div class="title">
			<a class="name" href={to.achievement(a.id)}>{name}</a>
			<span class="sub">{veiled ? 'Achievement' : a.group}{a.pack !== 'base' ? ` · ${a.pack.replace('-', ' ')}` : ''}</span>
		</div>
		{#if badge}<span class="badge {statusClass}">{ACHIEVEMENT_STATUS_LABEL[status]}</span>{/if}
	</div>

	<div class="guide" class:open={level > 0}>
		<span class="dots" aria-hidden="true"><i class="on"></i><i class:on={level >= 1}></i><i class:on={level >= 2}></i></span>
		<div class="text">
			<p>{known ? a.condition : veiled ? 'Hint tells what it is about.' : a.hint}</p>
			{#if level >= 1 && (known || veiled)}<p class="small muted"><strong>Hint:</strong> {a.hint}</p>{/if}
			{#if level === 2}
				<p class="small">{a.how}</p>
				{#if a.missable}<p class="small warn-text"><Icon name="warning" size={14} /> {a.missable}</p>{/if}
				{#if choice}<p class="small warn-text"><Icon name="fork" size={14} /> {choice.description}</p>{/if}
			{/if}
		</div>
	</div>

	{#if prog}
		<div class="prog"><span class="bar"><span style:width="{(prog.done / prog.total) * 100}%"></span></span><span class="tiny muted">{prog.done}/{prog.total}</span></div>
	{/if}
	{#if RUN[a.run]}<p class="tiny muted run"><Icon name="info" size={12} /> {RUN[a.run]}</p>{/if}

	{#if level === 2 && related.length}
		<div class="related">
			{#each related as it (it.id)}
				{@const done = app.level(it.id) > 0}
				<a class="rel" class:done class:gone={isExcluded(p, it.id)} href={to.item(it.id)}>{#if done}<Icon name="check" size={12} />{/if}{displayName(it, 2, p)}</a>
			{/each}
		</div>
	{/if}

	<div class="actions">
		<button class="got" class:on={unlocked} class:ready={status === 'ready'} aria-pressed={unlocked} onclick={() => app.setAchievement(a.id, !unlocked, a.name)}>
			<Icon name={unlocked ? 'check' : 'trophy'} size={18} />{unlocked ? 'Unlocked' : 'Confirm unlocked'}
		</button>
		<Ladder {level} set={(l) => app.setReveal(key, l)} what={name} />
	</div>
</article>

<style>
	.ach {
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		padding: 12px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.ach.flat {
		background: none;
		border: 0;
		padding: 0;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.art {
		flex: 0 0 52px;
		height: 52px;
		border-radius: 12px;
		display: grid;
		place-items: center;
		background: radial-gradient(circle at 50% 40%, var(--surface-3), var(--surface-2));
		color: var(--faint);
	}
	.art.on {
		color: var(--gold);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 50%, transparent);
	}
	.art img {
		object-fit: contain;
	}
	.title {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.name {
		color: var(--text);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.sub {
		font-size: 0.78rem;
		color: var(--muted);
	}
	.guide {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		color: var(--muted);
	}
	.guide.open {
		color: var(--text);
	}
	.text {
		flex: 1;
	}
	.text p {
		margin: 0 0 4px;
	}
	.dots {
		display: flex;
		flex-direction: column;
		gap: 3px;
		padding-top: 5px;
	}
	.dots i {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--surface-3);
	}
	.dots i.on {
		background: var(--accent);
	}
	.warn-text {
		color: var(--warn);
	}
	.prog {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.prog .bar {
		flex: 1;
	}
	.run {
		margin: 0;
		display: flex;
		align-items: center;
		gap: 4px;
	}
	.related {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.rel {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 0.78rem;
		padding: 3px 10px;
		border-radius: 99px;
		background: var(--surface-2);
		color: var(--text);
	}
	.rel.done {
		color: var(--done);
	}
	.rel.gone {
		opacity: 0.5;
		text-decoration: line-through;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}
	.got {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 40px;
		padding: 0 14px;
		border-radius: 999px;
		font-size: 0.88rem;
		font-weight: 600;
		border: 1px solid var(--line);
		background: var(--surface-2);
	}
	.got {
		color: var(--muted);
	}
	.got.ready {
		color: var(--gold);
		border-color: color-mix(in srgb, var(--gold) 55%, var(--line));
		background: color-mix(in srgb, var(--gold) 12%, var(--surface-2));
	}
	.got.on {
		background: var(--gold);
		border-color: var(--gold);
		color: var(--on-gold);
	}
</style>
