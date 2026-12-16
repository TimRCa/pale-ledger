<script lang="ts">
	import { CHOICES, POINTS_OF_NO_RETURN, ITEM_BY_ID, ACHIEVEMENT_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { choiceTaken } from '#lib/logic/evaluate.ts';
	import { isDone, levelOf } from '#lib/logic/progress.ts';
	import { displayName } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';

	let revealed = $state<Record<string, boolean>>({});
	const full = (id: string, tier: number) => revealed[id] || app.settings.spoiler >= Math.max(tier, 2);
	const name = (id: string, open: boolean) => displayName(ITEM_BY_ID.get(id)!, open ? 2 : app.settings.spoiler, app.profile);
</script>

<TopBar title="Choices & warnings" back={to.more()} />

<main class="page stack">
	<p class="small muted">Warnings are written without spoilers. Tap “Show details” to see exactly what happens.</p>

	<div class="section-title"><span>Points of no return</span></div>
	{#each POINTS_OF_NO_RETURN as p (p.id)}
		{@const passed = p.triggers.some((t) => levelOf(app.profile, t) > 0)}
		{@const open = full(p.id, p.spoiler)}
		<section class="card stack" class:passed>
			<div class="row"><Icon name="warning" size={18} /><h2 class="grow">{open ? p.title : 'Irreversible step'}</h2>{#if passed}<span class="badge">Passed</span>{/if}</div>
			<p class="small">{open ? p.description : p.safeWarning}</p>
			{#if open}
				<div class="small">
					<span class="muted">Do first:</span>
					{#each p.doFirst as id (id)}
						<a class="chip" class:on={isDone(app.profile, ITEM_BY_ID.get(id)!)} href={to.item(id)}>{name(id, true)}</a>
					{/each}
				</div>
			{:else}
				<button class="btn" onclick={() => (revealed[p.id] = true)}><Icon name="eye" size={16} />Show details</button>
			{/if}
		</section>
	{/each}

	<div class="section-title"><span>Exclusive choices</span></div>
	{#each CHOICES as c (c.id)}
		{@const taken = choiceTaken(app.profile, c.id)}
		{@const open = full(c.id, c.spoiler)}
		<section class="card stack">
			<div class="row"><Icon name="fork" size={18} /><h2 class="grow">{open ? c.title : 'A choice with consequences'}</h2>{#if taken >= 0}<span class="badge done">Decided</span>{/if}</div>
			<p class="small">{open ? c.description : c.safeWarning}</p>
			{#if open}
				{#each c.options as o, i (o.item)}
					<a class="option" class:taken={taken === i} class:gone={taken >= 0 && taken !== i} href={to.item(o.item)}>
						<strong>{o.label}</strong><span class="small muted">{o.consequence}</span>
					</a>
				{/each}
				<p class="tiny faint">Achievements: {c.achievements.map((a) => ACHIEVEMENT_BY_ID.get(a)?.name).join(', ')}. Use another profile for the other option.</p>
			{:else}
				<button class="btn" onclick={() => (revealed[c.id] = true)}><Icon name="eye" size={16} />Show details</button>
			{/if}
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
		border-color: var(--done);
	}
	.option.gone {
		opacity: 0.5;
	}
</style>
