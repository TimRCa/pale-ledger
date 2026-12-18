<script lang="ts">
	import { CHOICES, POINTS_OF_NO_RETURN, ITEM_BY_ID, ACHIEVEMENT_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { choiceTaken } from '#lib/logic/evaluate.ts';
	import { isDone, levelOf } from '#lib/logic/progress.ts';
	import { displayName } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import Reveal from '#lib/ui/Reveal.svelte';
	import { page } from '$app/state';
	import { tick } from 'svelte';

	// Details are per card and can be closed again. Nothing is open when the page is opened.
	let openIds = $state<Record<string, boolean>>({});
	const name = (id: string) => displayName(ITEM_BY_ID.get(id)!, 2, app.profile);

	/** `?focus=<id>` (from Home, an item or an area) scrolls to that card and marks it. */
	const focus = $derived(page.url.searchParams.get('focus') ?? '');
	$effect(() => {
		const id = focus;
		openIds = {};
		if (!id) return;
		tick().then(() => document.getElementById(`c-${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
	});
</script>

<TopBar title="Choices & warnings" back={to.more()} />

<main class="page stack">
	<p class="small muted">Warnings are written without spoilers. Tap “Show details” on a card to see exactly what happens, and “Hide details” to hide it again.</p>

	<div class="section-title"><span>Points of no return</span></div>
	{#each POINTS_OF_NO_RETURN as p (p.id)}
		{@const passed = p.triggers.some((t) => levelOf(app.profile, t) > 0)}
		{@const open = !!openIds[p.id]}
		<section class="card stack" class:passed class:focus={focus === p.id} id={`c-${p.id}`}>
			<div class="row"><span class="warn-ico"><Icon name="warning" size={18} /></span><h2 class="grow">{open ? p.title : 'Irreversible step'}</h2>{#if passed}<span class="badge">Passed</span>{/if}</div>
			<p class="small">{open ? p.description : p.safeWarning}</p>
			{#if open}
				<div class="small">
					<span class="muted">Do first:</span>
					{#each p.doFirst as id (id)}
						<a class="chip" class:on={isDone(app.profile, ITEM_BY_ID.get(id)!)} href={to.item(id)}>{name(id)}</a>
					{/each}
				</div>
			{/if}
			<div><Reveal bind:open={() => !!openIds[p.id], (v) => (openIds[p.id] = v)} show="Show details" hide="Hide details" /></div>
		</section>
	{/each}

	<div class="section-title"><span>Exclusive choices</span></div>
	{#each CHOICES as c (c.id)}
		{@const taken = choiceTaken(app.profile, c.id)}
		{@const open = !!openIds[c.id]}
		<section class="card stack" class:focus={focus === c.id} id={`c-${c.id}`}>
			<div class="row"><Icon name="fork" size={18} /><h2 class="grow">{open ? c.title : 'A choice with consequences'}</h2>{#if taken >= 0}<span class="badge">Decided</span>{/if}</div>
			<p class="small">{open ? c.description : c.safeWarning}</p>
			{#if open}
				{#each c.options as o, i (o.item)}
					<a class="option" class:taken={taken === i} class:gone={taken >= 0 && taken !== i} href={to.item(o.item)}>
						<strong>{o.label}</strong><span class="small muted">{o.consequence}</span>
					</a>
				{/each}
				<p class="tiny faint">Achievements: {c.achievements.map((a) => ACHIEVEMENT_BY_ID.get(a)?.name).join(', ')}. Use another profile for the other option.</p>
			{/if}
			<div><Reveal bind:open={() => !!openIds[c.id], (v) => (openIds[c.id] = v)} show="Show details" hide="Hide details" /></div>
		</section>
	{/each}
</main>

<style>
	.grow {
		flex: 1;
	}
	.passed {
		opacity: 0.65;
	}
	.focus {
		border-color: var(--accent);
		scroll-margin: 80px;
	}
	.warn-ico {
		display: grid;
		color: var(--warn);
	}
	.chip {
		margin: 4px 4px 0 0;
	}
	.option {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 10px 12px;
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		background: var(--surface-2);
		color: var(--text);
	}
	.option.taken {
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line));
		background: color-mix(in srgb, var(--essence) 9%, var(--surface-2));
	}
	.option.gone {
		opacity: 0.5;
	}
</style>
