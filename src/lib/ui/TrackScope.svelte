<script lang="ts">
	import { trackView, tracking, trackLabel } from './track.svelte.ts';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';

	/** Switch between what you track and everything. Shared by every list; hidden until something is tracked. */
	let { hidden = 0 }: { hidden?: number } = $props();
</script>

{#if tracking()}
	<div class="scope">
		<div class="chips" role="group" aria-label="What to show">
			<button class="chip" aria-pressed={!trackView.all} onclick={() => (trackView.all = false)}><Icon name="grid" size={15} /><span class="label">Tracked: {trackLabel()}</span></button>
			<button class="chip" aria-pressed={trackView.all} onclick={() => (trackView.all = true)}>Everything</button>
			<a class="chip" href={to.tracker()} aria-label="Change what you track"><Icon name="sliders" size={15} /></a>
		</div>
		{#if hidden > 0 && !trackView.all}
			<p class="tiny faint">{hidden} more not tracked. Choose Everything to see them.</p>
		{/if}
	</div>
{/if}

<style>
	.scope {
		margin-bottom: 6px;
	}
	.scope p {
		margin: 0 2px;
	}
	.chip :global(svg) {
		flex: 0 0 auto;
	}
	.chip:first-child {
		max-width: 62vw;
		min-width: 0;
	}
	.label {
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
</style>
