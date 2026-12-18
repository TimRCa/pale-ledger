<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { to } from './nav.ts';
	import { replace } from './history.svelte.ts';
	import Segmented from './Segmented.svelte';

	/**
	 * The Checklist's two views: by category (`/checklist`) and by area (`/areas`, the places and the
	 * world map). Switching replaces the screen, so Back leaves the Checklist instead of flipping views.
	 * The choice is remembered: the Checklist tab opens on it. (Grouping a category's own list by area
	 * is a separate list option, `areaGroups`, in Tune.)
	 */
	let { view }: { view: 'category' | 'area' } = $props();

	function show(v: 'category' | 'area') {
		if (v === view) return;
		app.updateSettings({ groupBy: v });
		void replace(v === 'area' ? to.areas() : to.checklist());
	}
</script>

<div class="view">
	<Segmented
		tabs
		value={view}
		label="Group by"
		options={[
			{ value: 'category', label: 'By category', icon: 'list' },
			{ value: 'area', label: 'By area', icon: 'map' }
		]}
		onchange={show}
	/>
</div>

<style>
	/* The two views share the row equally: it is the Checklist's own switch, not a filter. */
	.view :global(.seg) {
		display: flex;
		width: 100%;
	}
	.view :global(.seg button) {
		flex: 1;
		justify-content: center;
	}
</style>
