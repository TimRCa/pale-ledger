<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import type { CategoryId } from '#lib/data/types.ts';
	import { areaChoices, areaKnown, type AreaChoice } from '#lib/logic/companion.ts';
	import Sheet from './Sheet.svelte';
	import Icon from './Icon.svelte';

	/** "Where are you?": pick the area Here follows. Recent areas first, then what is reachable. */
	let { open = $bindable(false), focus }: { open?: boolean; focus?: CategoryId[] } = $props();
	let names = $state(false);

	const all = $derived(open ? areaChoices(app.profile, focus) : []);
	const recent = $derived(all.filter((a) => a.lastSeen > 0).sort((a, b) => b.lastSeen - a.lastSeen).slice(0, 4));
	const rest = $derived(all.filter((a) => !recent.includes(a)));
	const reachable = $derived(rest.filter((a) => a.open));
	const other = $derived(rest.filter((a) => !a.open));

	function pick(id: string) {
		app.setHere(id);
		open = false;
	}
</script>

{#snippet row(c: AreaChoice)}
	{@const known = names || areaKnown(c.area, 0, app.profile)}
	<button class="link-row" class:here={app.profile.lastArea === c.area.id} onclick={() => pick(c.area.id)}>
		<span class="grow">
			<span class="line"
				><span>{known ? c.area.name : 'Undiscovered area'}</span><span class="muted small"
					>{c.reachable ? `${c.reachable} in reach` : c.tally.total - c.tally.done ? `${c.tally.total - c.tally.done} left` : 'Done'}</span
				></span
			>
			<span class="bar"><span style:width="{c.tally.total ? (c.tally.done / c.tally.total) * 100 : 0}%"></span></span>
		</span>
		{#if app.profile.lastArea === c.area.id}<Icon name="pin" size={18} />{:else if !c.open}<Icon name="lock" size={16} />{/if}
	</button>
{/snippet}

<Sheet bind:open title="Where are you?">
	<div class="stack">
		<button class="chip" aria-pressed={names} onclick={() => (names = !names)}><Icon name={names ? 'eye' : 'eyeoff'} size={16} />Show all area names</button>
		{#if recent.length}
			<div class="section-title"><span>Recently</span></div>
			<div class="list">{#each recent as c (c.area.id)}{@render row(c)}{/each}</div>
		{/if}
		{#if reachable.length}
			<div class="section-title"><span>Probably reachable</span></div>
			<div class="list">{#each reachable as c (c.area.id)}{@render row(c)}{/each}</div>
		{/if}
		{#if other.length}
			<div class="section-title"><span>Needs more first</span></div>
			<div class="list">{#each other as c (c.area.id)}{@render row(c)}{/each}</div>
		{/if}
	</div>
</Sheet>

<style>
	.line {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		margin-bottom: 6px;
	}
	.here {
		background: color-mix(in srgb, var(--accent) 10%, transparent);
	}
	.stack > .chip {
		align-self: flex-start;
	}
	.section-title {
		margin-top: 6px;
	}
</style>
