<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import { ITEM_BY_ID, CATEGORY_BY_ID } from '#lib/data/index.ts';
	import type { Missing } from '#lib/logic/evaluate.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { categoryKnown, displayName, itemKnown } from '#lib/logic/guide.ts';
	import { to } from './nav.ts';
	import Self from './Missing.svelte';
	import Silhouette from './Silhouette.svelte';
	import Icon from './Icon.svelte';

	import type { SpoilerLevel } from '#lib/logic/progress.ts';

	/**
	 * What something still needs. `level` overrides the page's spoiler level, e.g. when the reader
	 * chose to show names here. `rows`: a thing's own page lists each need as a full-width row with
	 * its silhouette plate (a 56px target), instead of the compact bulleted list cards use.
	 */
	let { list, level, rows = false }: { list: Missing[]; level?: SpoilerLevel; rows?: boolean } = $props();
	const lv = $derived(level ?? spoil.level);
	const countName = (m: Extract<Missing, { kind: 'count' }>) => (categoryKnown(m.category, app.profile, lv) ? CATEGORY_BY_ID.get(m.category)!.name.toLowerCase() : 'undiscovered things');
</script>

{#if rows}
	<ul class="missing rows">
		{#each list as m, i (i)}
			<li>
				{#if m.kind === 'item'}
					{@const it = ITEM_BY_ID.get(m.id)}
					{#if it}
						{@const known = itemKnown(it, lv, app.profile)}
						<a class="need" href={to.item(it.id)}>
							<Silhouette item={it} size={40} {known} found={app.level(it.id) > 0} />
							<span class="what">{displayName(it, lv, app.profile)}</span>
							<Icon name="chevron" size={18} />
						</a>
					{/if}
				{:else if m.kind === 'count'}
					{@const kind = categoryKnown(m.category, app.profile, lv) ? CATEGORY_BY_ID.get(m.category)!.icon : 'unknown'}
					<div class="need count">
						<Silhouette icon={kind} size={40} known={false} />
						<span class="what">
							{m.need} {countName(m)}
							<span class="bar" aria-hidden="true"><i style:width="{Math.min(100, (m.have / m.need) * 100)}%"></i></span>
						</span>
						<span class="tally">you have {m.have}</span>
					</div>
				{:else}
					<span class="group">{m.kind === 'all' ? 'All of' : 'One of'}</span>
					<div class="nest"><Self list={m.options} {level} rows /></div>
				{/if}
			</li>
		{/each}
	</ul>
{:else}
	<ul class="missing">
		{#each list as m, i (i)}
			<li>
				{#if m.kind === 'item'}
					{@const it = ITEM_BY_ID.get(m.id)}
					{#if it}<a href={to.item(it.id)}>{displayName(it, lv, app.profile)}</a>{/if}
				{:else if m.kind === 'count'}
					{m.need} {countName(m)} (you have {m.have})
				{:else}
					<span class="muted">{m.kind === 'all' ? 'All of:' : 'One of:'}</span>
					<Self list={m.options} {level} />
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<style>
	.missing {
		margin: 4px 0;
		padding-left: 18px;
	}
	li {
		margin: 4px 0;
	}
	.rows {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.rows li {
		margin: 0;
	}
	.rows > li + li {
		border-top: 1px solid var(--line);
	}
	.need {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 56px;
		color: var(--text);
	}
	a.need :global(svg:last-child) {
		color: var(--faint);
		flex: 0 0 auto;
	}
	a.need:active {
		background: var(--surface);
	}
	@media (hover: hover) and (pointer: fine) {
		a.need:hover .what {
			color: var(--accent-strong);
		}
	}
	.what {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 6px;
		overflow-wrap: anywhere;
	}
	.tally {
		font-size: 0.78rem;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.bar {
		display: block;
		height: 4px;
		max-width: 160px;
		border-radius: 999px;
		background: var(--surface-3);
		overflow: hidden;
	}
	.bar i {
		display: block;
		height: 100%;
		background: var(--accent);
	}
	.group {
		display: block;
		padding-top: 12px;
		font-size: 0.78rem;
		color: var(--muted);
	}
	/* A group's options hang from a hairline under the plates above them. */
	.nest {
		margin-left: 20px;
		padding-left: 14px;
		border-left: 1px solid var(--line);
	}
</style>
