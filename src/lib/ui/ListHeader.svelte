<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { spoil } from './spoil.svelte.ts';
	import { trackView, tracking, trackLabel } from './track.svelte.ts';
	import SpoilerToggle from './SpoilerToggle.svelte';
	import Segmented from './Segmented.svelte';
	import Toggle from './Toggle.svelte';
	import Sheet from './Sheet.svelte';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';

	/**
	 * The top of every list: the page's spoiler level, always in reach, and Tune, a sheet with what
	 * the list shows and how. Tune carries an essence dot while it narrows the list (only what you
	 * track, 112% only), so a short list never looks like everything.
	 * Which options a list has: `scope` (tracked or everything), `completion` (112% only),
	 * `layout` (compact or images), `groups` (sort a category into areas). `hidden`: how many the
	 * tracked subset leaves out, said under the row.
	 */
	let {
		scope = true,
		completion = true,
		layout = false,
		groups = false,
		hidden = 0
	}: { scope?: boolean; completion?: boolean; layout?: boolean; groups?: boolean; hidden?: number } = $props();

	let open = $state(false);
	const tracked = $derived(scope && tracking() && !trackView.all);
	const only = $derived(completion && app.settings.onlyCompletion);
	const narrowed = $derived([tracked && 'only what you track', only && '112% only'].filter(Boolean).join(', '));
</script>

<div class="head">
	<SpoilerToggle bind:level={spoil.level} />
	<button class="tune press" class:on={narrowed} aria-haspopup="dialog" aria-label={`List options${narrowed ? `: ${narrowed}` : ''}`} onclick={() => (open = true)}>
		<Icon name="sliders" size={20} />
		{#if narrowed}<i class="dot" aria-hidden="true"></i>{/if}
	</button>
</div>
{#if tracked && hidden > 0}
	<p class="tiny faint more">{hidden} more not tracked.</p>
{/if}

<Sheet bind:open title="List options">
	<div class="opts">
		{#if scope && tracking()}
			<div class="opt">
				<span class="name">Show</span>
				<Segmented
					value={trackView.all ? 'all' : 'tracked'}
					label="Show"
					options={[
						{ value: 'tracked', label: 'What you track' },
						{ value: 'all', label: 'Everything' }
					]}
					onchange={(v) => (trackView.all = v === 'all')}
				/>
				<div class="row tracked">
					<span class="small muted grow">You track {trackLabel()}.</span>
					<a class="chip" href={to.tracker()} onclick={() => (open = false)}><Icon name="sliders" size={15} />Change</a>
				</div>
			</div>
		{/if}
		{#if completion}
			<Toggle on={app.settings.onlyCompletion} label="112% only" sub="Only what counts toward Pure Completion." onchange={(v) => app.updateSettings({ onlyCompletion: v })} />
		{/if}
		{#if groups}
			<Toggle on={app.settings.areaGroups} label="Group by area" sub="Sort this list into the places where things are." onchange={(v) => app.updateSettings({ areaGroups: v })} />
		{/if}
		{#if layout}
			<div class="opt">
				<span class="name">Layout</span>
				<Segmented
					value={app.settings.view}
					label="Layout"
					options={[
						{ value: 'list', label: 'Compact', icon: 'rows' },
						{ value: 'grid', label: 'Images', icon: 'grid' }
					]}
					onchange={(v) => app.updateSettings({ view: v })}
				/>
			</div>
		{/if}
	</div>
</Sheet>

<style>
	.head {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.head :global(.seg) {
		flex: 0 1 auto;
		min-width: 0;
	}
	.tune {
		flex: 0 0 auto;
		position: relative;
		width: var(--tap);
		height: var(--tap);
		display: grid;
		place-items: center;
		margin-left: auto;
		border-radius: 50%;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--muted);
	}
	.tune.on {
		color: var(--text);
		border-color: var(--line-2);
	}
	.tune:active {
		background: var(--surface-2);
	}
	@media (hover: hover) and (pointer: fine) {
		.tune:hover {
			border-color: var(--locked);
		}
	}
	/* The list is narrowed by your own choice: a point of essence, the same as a pressed toggle. */
	.dot {
		position: absolute;
		top: 9px;
		right: 9px;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--essence);
		box-shadow: 0 0 0 2px var(--surface);
	}
	.more {
		margin: 6px 2px 0;
	}
	.opts {
		display: flex;
		flex-direction: column;
		gap: 14px;
		padding-bottom: 6px;
	}
	.opt {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.tracked {
		align-items: center;
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.name {
		font-weight: 600;
	}
	.opt :global(.seg) {
		display: flex;
		width: 100%;
	}
	.opt :global(.seg button) {
		flex: 1;
		justify-content: center;
	}
</style>
