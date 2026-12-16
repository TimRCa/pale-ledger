<script lang="ts">
	import type { ChoiceDef, PointOfNoReturn } from '#lib/data/types.ts';
	import { ITEM_BY_ID, ACHIEVEMENT_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { isDone, type SpoilerLevel } from '#lib/logic/progress.ts';
	import { displayName } from '#lib/logic/guide.ts';
	import { choiceTaken } from '#lib/logic/evaluate.ts';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';

	/**
	 * A point of no return or an exclusive choice, read in place with a spoiler ladder:
	 * the spoiler-free warning → hint (what it is about, what to do first) → full guide (what happens,
	 * the options) → hide. Starts closed; `level` follows the page's spoiler switch where there is one.
	 */
	let { pnr, choice, level: start = 0 }: { pnr?: PointOfNoReturn; choice?: ChoiceDef; level?: SpoilerLevel } = $props();

	const w = $derived((pnr ?? choice)!);
	let level = $state<SpoilerLevel>(0);
	$effect(() => {
		level = start;
	});
	const STEP = ['Hint', 'Full guide', 'Hide'];
	const doFirst = $derived(w.doFirst.map((id) => ITEM_BY_ID.get(id)!).map((i) => ({ i, done: isDone(app.profile, i) })));
	const left = $derived(doFirst.filter((x) => !x.done).length);
	const taken = $derived(choice ? choiceTaken(app.profile, choice.id) : -1);
	const label = $derived(level === 0 ? (pnr ? 'Irreversible step' : 'A choice with consequences') : w.title);
</script>

<article class="warning" aria-label={label}>
	<div class="top">
		<span class="ico"><Icon name={pnr ? 'warning' : 'fork'} /></span>
		<div class="grow">
			{#if level > 0}<strong class="title">{w.title}</strong>{/if}
			<p class="small">{level === 2 ? w.description : w.safeWarning}</p>
		</div>
	</div>

	{#if level === 0 && left}
		<p class="tiny muted">{left} thing{left > 1 ? 's' : ''} to do first. Hint shows what.</p>
	{:else if level > 0 && doFirst.length}
		<div class="first small">
			<span class="muted">Do first:</span>
			{#each doFirst as x (x.i.id)}
				<a class="chip" class:on={x.done} href={to.item(x.i.id)}>
					{#if x.done}<Icon name="check" size={14} />{/if}{displayName(x.i, level, app.profile)}
				</a>
			{/each}
		</div>
	{/if}

	{#if level === 2 && choice}
		<div class="options">
			{#each choice.options as o, n (o.item)}
				<a class="option" class:taken={taken === n} class:gone={taken >= 0 && taken !== n} href={to.item(o.item)}>
					<strong class="small">{o.label}</strong><span class="tiny muted">{o.consequence}</span>
				</a>
			{/each}
		</div>
		{#if choice.achievements.length}
			<p class="tiny faint">Achievements: {choice.achievements.map((a) => ACHIEVEMENT_BY_ID.get(a)?.name).join(', ')}. Use another profile for the other option.</p>
		{/if}
	{/if}

	<div class="actions">
		<button class="step" onclick={() => (level = ((level + 1) % 3) as SpoilerLevel)} aria-label={`${STEP[level]}: ${w.safeWarning}`}>
			<Icon name={level === 2 ? 'eyeoff' : 'eye'} size={16} />{STEP[level]}
		</button>
	</div>
</article>

<style>
	.warning {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px 14px;
	}
	.top {
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}
	.ico {
		color: var(--warn);
		display: grid;
		padding-top: 2px;
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.title {
		display: block;
		margin-bottom: 2px;
	}
	p {
		margin: 0;
	}
	.first {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		align-items: center;
	}
	.first .chip :global(svg) {
		flex: 0 0 auto;
	}
	.options {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.option {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 8px 12px;
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		background: var(--surface-2);
		color: var(--text);
	}
	.option.taken {
		border-color: var(--done);
	}
	.option.gone {
		opacity: 0.5;
	}
	.actions {
		display: flex;
		gap: 8px;
	}
	.step {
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
		color: var(--muted);
	}
</style>
