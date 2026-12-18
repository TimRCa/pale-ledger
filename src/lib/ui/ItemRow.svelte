<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';
	import { AREA_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { maxLevel } from '#lib/logic/progress.ts';
	import { STATUS_LABEL, type ItemStatus } from '#lib/logic/evaluate.ts';
	import { displayName, itemKnown } from '#lib/logic/guide.ts';
	import Icon from './Icon.svelte';
	import Silhouette from './Silhouette.svelte';
	import { to } from './nav.ts';

	/** `named`: show the real name even if it is hidden (the player just typed it in a search). */
	let { item, status, sub, points, named = false }: { item: ItemDef; status: ItemStatus; sub?: string; points?: number; named?: boolean } = $props();

	const lvl = $derived(app.level(item.id));
	const max = $derived(maxLevel(item));
	const name = $derived(named ? item.name : displayName(item, spoil.level, app.profile));
	const show = $derived(named || itemKnown(item, spoil.level, app.profile));
	const subtitle = $derived(sub ?? [AREA_BY_ID.get(item.area)?.name, show ? item.place : undefined].filter(Boolean).join(' · '));
	const fav = $derived(app.profile.favorites.includes(item.id));
	const dim = $derived(status === 'excluded' || status === 'missed');
</script>

<div class="row-item" class:done={status === 'done'} class:dim>
	<button
		class="check"
		class:on={lvl >= max}
		class:part={lvl > 0 && lvl < max}
		aria-label={`${lvl >= max ? 'Unmark' : 'Mark'} ${name}${max > 1 ? ` (level ${lvl} of ${max})` : ''}`}
		aria-pressed={lvl >= max}
		onclick={() => app.toggle(item.id)}
	>
		{#if max > 1}
			<span class="lvl">{lvl}/{max}</span>
		{:else if lvl >= max}
			<Icon name="check" size={22} />
		{/if}
	</button>
	<a class="main" href={to.item(item.id)}>
		<Silhouette {item} size={40} known={show} found={lvl > 0} lit={lvl >= max} />
		<span class="text">
			<span class="name">{name}</span>
			<span class="sub">{subtitle}</span>
		</span>
		<span class="meta">
			{#if fav}<Icon name="star-filled" size={14} class="fav" />{/if}
			{#if points}<span class="badge" class:gold={lvl >= max} title="Counts toward 112%">{points}%</span>{/if}
			{#if item.missable && status !== 'done' && !dim}<span class="badge warn" title={show ? item.missable : 'Can be missed'} aria-label="Can be missed"><Icon name="warning" size={12} /></span>{/if}
			{#if status === 'locked'}<span title={STATUS_LABEL.locked}><Icon name="lock" size={14} /></span>{/if}
			{#if dim}<span class="badge">{status === 'excluded' ? 'Other choice' : 'Missed'}</span>{/if}
		</span>
	</a>
</div>

<style>
	.row-item {
		display: flex;
		align-items: stretch;
		min-height: 58px;
	}
	.check {
		flex: 0 0 56px;
		display: grid;
		place-items: center;
		position: relative;
	}
	.check::before {
		content: '';
		position: absolute;
		width: 28px;
		height: 28px;
		border-radius: 8px;
		border: 2px solid var(--locked);
	}
	.check.on::before {
		background: var(--done);
		border-color: var(--done);
	}
	/* Partly found: an essence hairline, the solid fill waits for done. */
	.check.part::before {
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line-2));
		background: color-mix(in srgb, var(--essence) 9%, transparent);
	}
	.check :global(svg),
	.lvl {
		position: relative;
		color: var(--on-light);
	}
	.lvl {
		font-size: 0.68rem;
		font-weight: 700;
		color: var(--text);
	}
	.check.on .lvl {
		color: var(--on-light);
	}
	.main {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 8px 12px 8px 0;
		color: var(--text);
	}
	.main:active {
		background: var(--surface-2);
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.name {
		font-weight: 550;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.sub {
		font-size: 0.78rem;
		color: var(--muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.meta {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--faint);
	}
	/* A favourite is a mark you made, so it takes essence; gold is only for what was earned. */
	.meta :global(.fav) {
		color: var(--essence);
	}
	.done .name {
		color: var(--muted);
	}
	.dim {
		opacity: 0.55;
	}
</style>
