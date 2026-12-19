<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';
	import { AREA_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { maxLevel } from '#lib/logic/progress.ts';
	import { STATUS_LABEL, type ItemStatus } from '#lib/logic/evaluate.ts';
	import { displayName, itemKnown, areaShown } from '#lib/logic/guide.ts';
	import Icon from './Icon.svelte';
	import Silhouette from './Silhouette.svelte';
	import Check from './Check.svelte';
	import { markLabel, nextLevel } from './mark.ts';
	import { to } from './nav.ts';

	/**
	 * One thing in a list: the checkbox, its plate, its name and where it is.
	 * `named`: show the real name even if it is hidden (the player just typed it in a search).
	 * `short`: what the row says instead of a known name, when the list says the rest once (the
	 * shared kind of a category: "West Crossroads, acid pool" under Grubs). The accessible names
	 * keep the full name.
	 * `area`: say the area in the sub-line (not under a heading that already names it).
	 * `category`: a category's own list: names wrap to two lines, unnamed things are quieter, a
	 * place already in the name is not said again, locked plates dim and a thing part done says
	 * what its next level is.
	 * The area and the spot in it are said only where the player knows the area.
	 */
	let {
		item,
		status,
		sub,
		points,
		named = false,
		short,
		area = true,
		category = false
	}: { item: ItemDef; status: ItemStatus; sub?: string; points?: number; named?: boolean; short?: string; area?: boolean; category?: boolean } = $props();

	const lvl = $derived(app.level(item.id));
	const max = $derived(maxLevel(item));
	const name = $derived(named ? item.name : displayName(item, spoil.level, app.profile));
	const show = $derived(named || itemKnown(item, spoil.level, app.profile));
	const placed = $derived(areaShown(item, spoil.level, app.profile));
	const areaName = $derived(placed ? AREA_BY_ID.get(item.area)?.name : undefined);
	/*
	 * In a category's own list a thing not named yet reads the same as every other ("Undiscovered
	 * grub"), and the page title already says the kind, so its known area is what the row says.
	 */
	const byArea = $derived(category && !show && area && !sub && !!areaName);
	const label = $derived(byArea ? areaName! : short && show && name === item.name ? short : name);
	const place = $derived(show && placed && item.place && !(category && label.includes(item.place)) ? item.place : undefined);
	/* A category's row does not say its area again when its name already does ("Queen's Gardens"). */
	const areaSaid = $derived(byArea || (category && !!areaName && label.includes(areaName)));
	const subtitle = $derived(
		sub ?? [area && !areaSaid ? (placed ? areaName : 'Undiscovered area') : undefined, place].filter(Boolean).join(' · ')
	);
	const next = $derived(category && max > 1 && lvl > 0 && lvl < max ? nextLevel(item, lvl) : undefined);
	const fav = $derived(app.profile.favorites.includes(item.id));
	const dim = $derived(status === 'excluded' || status === 'missed');
</script>

<div class="row-item" class:done={status === 'done'} class:dim class:category class:locked={category && status === 'locked'} class:unnamed={category && !show}>
	<Check level={lvl} {max} label={markLabel(name, item, lvl, max)} onclick={() => app.toggle(item.id)} />
	<a class="main" href={to.item(item.id)}>
		<Silhouette {item} size={40} known={show} found={lvl > 0} lit={lvl >= max} />
		<span class="text">
			<span class="name">{#if label !== name}<span class="sr-only">{byArea ? `${name}, ${label}` : name}</span><span aria-hidden="true">{label}</span>{:else}{name}{/if}</span>
			{#if next || subtitle}<span class="sub">{#if next}<span class="next">Next: {next}</span>{#if subtitle}{' · '}{/if}{/if}{subtitle}</span>{/if}
		</span>
		<span class="meta">
			{#if fav}<Icon name="star-filled" size={14} class="fav" />{/if}
			{#if points}<span class="badge" class:gold={lvl >= max} title="Counts toward 112%">{points}%</span>{/if}
			{#if item.missable && status !== 'done' && !dim}<span class="badge warn" title={show ? item.missable : 'Can be missed'} aria-label="Can be missed"><Icon name="warning" size={12} /></span>{/if}
			{#if status === 'locked'}<span title={STATUS_LABEL.locked}><Icon name="lock" size={14} /><span class="sr-only">{STATUS_LABEL.locked}</span></span>{/if}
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
	/* A category's own list: a name is read whole (two lines rather than cut off), the level a tap
	   marks next is said in Ink, a thing not named yet steps back so the found and the named stand
	   out, and a locked thing's plate dims as on a Tracker tile. */
	.category .name {
		white-space: normal;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		line-height: 1.25;
		overflow-wrap: break-word;
	}
	.next {
		color: var(--text);
	}
	.unnamed .name {
		font-weight: 400;
		color: var(--muted);
	}
	.locked .main :global(.plate) {
		opacity: 0.72;
	}
</style>
