<script lang="ts">
	import { AREAS, ITEMS_BY_AREA } from '#lib/data/index.ts';
	import type { AreaDef, CategoryId } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { tally, reqMet } from '#lib/logic/evaluate.ts';
	import { revealed } from '#lib/logic/guide.ts';
	import Icon from './Icon.svelte';

	let { categories, selected = $bindable() }: { categories: CategoryId[]; selected: AreaDef | null } = $props();

	const U = 100; // svg units per grid unit
	const W = Math.max(...AREAS.map((a) => a.box.x + a.box.w)) * U + 20;
	const H = Math.max(...AREAS.map((a) => a.box.y + a.box.h)) * U + 20;

	const stats = $derived(
		new Map(
			AREAS.map((a) => {
				const items = (ITEMS_BY_AREA.get(a.id) ?? []).filter((i) => categories.length === 0 || categories.includes(i.category));
				return [a.id, { t: tally(app.profile, items), open: reqMet(a.requires, app.profile) }];
			})
		)
	);

	let scale = $state(1);
	let tx = $state(0);
	let ty = $state(0);
	let svg: SVGSVGElement | undefined = $state();
	const pointers = new Map<number, { x: number; y: number }>();
	let moved = 0;
	let pinchDist = 0;

	function clamp() {
		scale = Math.min(4, Math.max(1, scale));
		const maxX = (W * (scale - 1)) / scale;
		const maxY = (H * (scale - 1)) / scale;
		tx = Math.min(0, Math.max(-maxX, tx));
		ty = Math.min(0, Math.max(-maxY, ty));
	}
	function toUnits(dx: number) {
		const r = svg!.getBoundingClientRect();
		return (dx / r.width) * W;
	}
	function zoomAt(factor: number, cx = W / 2, cy = H / 2) {
		const ns = Math.min(4, Math.max(1, scale * factor));
		// keep point (cx, cy) in view space fixed
		tx = cx / ns - (cx / scale - tx);
		ty = cy / ns - (cy / scale - ty);
		scale = ns;
		clamp();
	}
	function down(e: PointerEvent) {
		svg!.setPointerCapture(e.pointerId);
		pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
		moved = 0;
		if (pointers.size === 2) {
			const [a, b] = [...pointers.values()];
			pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
		}
	}
	function move(e: PointerEvent) {
		const prev = pointers.get(e.pointerId);
		if (!prev) return;
		const cur = { x: e.clientX, y: e.clientY };
		pointers.set(e.pointerId, cur);
		if (pointers.size === 1) {
			const dx = toUnits(cur.x - prev.x) / scale;
			const dy = toUnits(cur.y - prev.y) / scale;
			moved += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y);
			tx += dx;
			ty += dy;
			clamp();
		} else if (pointers.size === 2) {
			const [a, b] = [...pointers.values()];
			const d = Math.hypot(a.x - b.x, a.y - b.y);
			if (pinchDist) zoomAt(d / pinchDist);
			pinchDist = d;
			moved += 10;
		}
	}
	function up(e: PointerEvent) {
		pointers.delete(e.pointerId);
		if (pointers.size < 2) pinchDist = 0;
	}
	function wheel(e: WheelEvent) {
		e.preventDefault();
		const r = svg!.getBoundingClientRect();
		zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, ((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
	}
	function pick(a: AreaDef) {
		if (moved > 8) return;
		selected = selected?.id === a.id ? null : a;
	}
	const fill = (frac: number, open: boolean) => {
		if (!open) return 'var(--surface)';
		const pct = Math.round(frac * 100);
		return `color-mix(in srgb, var(--done) ${Math.round(pct * 0.55)}%, var(--surface-2))`;
	};
</script>

<div class="map-wrap">
	<svg
		bind:this={svg}
		viewBox="0 0 {W} {H}"
		role="application"
		aria-label="Schematic map of Hallownest. Drag to pan, pinch or use the buttons to zoom."
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={up}
		onwheel={wheel}
	>
		<g transform="scale({scale}) translate({tx} {ty})">
			{#each AREAS as a (a.id)}
				{@const s = stats.get(a.id)!}
				{@const known = revealed(a, app.settings.spoiler, s.t.done > 0)}
				{@const missing = s.t.total - s.t.done}
				<g
					class="area"
					class:sel={selected?.id === a.id}
					class:closed={!s.open}
					role="button"
					tabindex="0"
					aria-label={`${known ? a.name : 'Undiscovered area'}: ${missing} missing`}
					onclick={() => pick(a)}
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && ((moved = 0), pick(a))}
				>
					<rect x={a.box.x * U + 10} y={a.box.y * U + 10} width={a.box.w * U - 6} height={a.box.h * U - 6} rx="10" fill={fill(s.t.total ? s.t.done / s.t.total : 1, s.open)} />
					<text x={a.box.x * U + 18} y={a.box.y * U + 34} class="name">{known ? a.name : '???'}</text>
					{#if s.t.total}
						<text x={a.box.x * U + 18} y={a.box.y * U + 56} class="count">{missing ? `${missing} left` : 'Complete'}</text>
					{/if}
				</g>
			{/each}
		</g>
	</svg>
	<div class="zoom">
		<button aria-label="Zoom in" onclick={() => zoomAt(1.4)}><Icon name="zoomin" /></button>
		<button aria-label="Zoom out" onclick={() => zoomAt(1 / 1.4)}><Icon name="zoomout" /></button>
		<button aria-label="Reset view" onclick={() => ((scale = 1), (tx = 0), (ty = 0))}><Icon name="reset" /></button>
	</div>
</div>

<style>
	.map-wrap {
		position: relative;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		overflow: hidden;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		touch-action: none;
		user-select: none;
	}
	.area rect {
		stroke: var(--line);
		stroke-width: 2;
	}
	.area.closed rect {
		stroke-dasharray: 6 5;
	}
	.area.sel rect {
		stroke: var(--accent);
		stroke-width: 4;
	}
	.area:focus-visible rect {
		stroke: var(--accent);
		stroke-width: 4;
	}
	.area:focus {
		outline: none;
	}
	.name {
		fill: var(--text);
		font-size: 17px;
		font-weight: 650;
		pointer-events: none;
	}
	.count {
		fill: var(--muted);
		font-size: 14px;
		pointer-events: none;
	}
	.zoom {
		position: absolute;
		right: 8px;
		bottom: 8px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.zoom button {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		border-radius: 12px;
		background: color-mix(in srgb, var(--surface-3) 92%, transparent);
		border: 1px solid var(--line);
	}
</style>
