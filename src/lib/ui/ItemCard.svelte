<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';
	import { CATEGORY_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { maxLevel } from '#lib/logic/progress.ts';
	import type { ItemStatus } from '#lib/logic/evaluate.ts';
	import { displayName } from '#lib/logic/guide.ts';
	import Icon from './Icon.svelte';
	import Picture from './Picture.svelte';
	import { to } from './nav.ts';

	let { item, status, points }: { item: ItemDef; status: ItemStatus; points?: number } = $props();
	const lvl = $derived(app.level(item.id));
	const max = $derived(maxLevel(item));
	const name = $derived(displayName(item, spoil.level, app.profile));
</script>

<div class="card-item" class:done={lvl >= max} class:dim={status === 'excluded' || status === 'missed'} class:locked={status === 'locked'}>
	<a class="art" href={to.item(item.id)} aria-label={`Open ${name}`}>
		<Picture {item} size={56} />
		{#if item.charm}<span class="num">#{item.charm.number}</span>{/if}
		{#if points}<span class="pts" title="Counts toward 112%">{points}%</span>{/if}
	</a>
	<button class="label" onclick={() => app.toggle(item.id)} aria-pressed={lvl >= max} aria-label={`${lvl >= max ? 'Unmark' : 'Mark'} ${name}`}>
		<span class="tick">{#if max > 1}{lvl}/{max}{:else if lvl >= max}<Icon name="check" size={14} />{/if}</span>
		<span class="name">{name}</span>
	</button>
</div>

<style>
	.card-item {
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}
	.art {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 3;
		color: var(--accent);
		background: radial-gradient(circle at 50% 40%, var(--surface-3), var(--surface) 70%);
	}
	.num {
		position: absolute;
		top: 6px;
		left: 8px;
		font-size: 0.7rem;
		color: var(--faint);
	}
	.pts {
		position: absolute;
		top: 6px;
		right: 6px;
		font-size: 0.66rem;
		font-weight: 700;
		line-height: 1;
		padding: 3px 5px;
		border-radius: 6px;
		color: #1a1406;
		background: var(--gold);
	}
	.done .pts {
		background: var(--done);
		color: var(--on-light);
	}
	.label {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 48px;
		padding: 6px 10px;
		text-align: left;
		border-top: 1px solid var(--line);
	}
	.tick {
		flex: 0 0 22px;
		height: 22px;
		border-radius: 6px;
		border: 2px solid var(--locked);
		display: grid;
		place-items: center;
		font-size: 0.6rem;
		font-weight: 700;
	}
	.done .tick {
		background: var(--done);
		border-color: var(--done);
		color: var(--on-light);
	}
	.done .art {
		color: var(--done);
	}
	.name {
		font-size: 0.82rem;
		line-height: 1.2;
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
	}
	.dim {
		opacity: 0.5;
	}
	.locked .art {
		color: var(--locked);
	}
</style>
