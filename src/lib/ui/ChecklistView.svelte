<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { to } from './nav.ts';
	import { replace } from './history.svelte.ts';

	/**
	 * The Checklist's two views: by category (`/checklist`) and by area (`/areas`, the places and the
	 * world map). Switching replaces the screen, so Back leaves the Checklist instead of flipping views.
	 * The choice is remembered: the Checklist tab opens on it, and category lists group by area with it.
	 */
	let { view }: { view: 'category' | 'area' } = $props();

	function show(v: 'category' | 'area') {
		if (v === view) return;
		app.updateSettings({ groupBy: v });
		void replace(v === 'area' ? to.areas() : to.checklist());
	}
</script>

<div class="row seg-row">
	<div class="seg" role="tablist" aria-label="Group by">
		<button role="tab" aria-selected={view === 'category'} onclick={() => show('category')}>By category</button>
		<button role="tab" aria-selected={view === 'area'} onclick={() => show('area')}>By area</button>
	</div>
	<button class="chip" aria-pressed={app.settings.onlyCompletion} onclick={() => app.updateSettings({ onlyCompletion: !app.settings.onlyCompletion })}>112% only</button>
</div>

<style>
	.seg-row {
		justify-content: space-between;
	}
	.seg {
		display: inline-flex;
		background: var(--surface-2);
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: 3px;
	}
	.seg button {
		min-height: 38px;
		padding: 0 14px;
		border-radius: 999px;
		font-size: 0.85rem;
		color: var(--muted);
	}
	/* The chosen view is an essence hairline, like a pressed chip. */
	.seg button[aria-selected='true'] {
		background: color-mix(in srgb, var(--essence) 9%, var(--surface-2));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--essence) 55%, var(--line-2));
		color: var(--essence);
		font-weight: 650;
	}
</style>
