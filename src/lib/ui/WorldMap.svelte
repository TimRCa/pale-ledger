<script lang="ts" module>
	export type MapPoint = {
		/** Unique per point (an item can have several). */
		key: string;
		id: string;
		x: number;
		y: number;
		state: 'done' | 'open' | 'locked';
		label: string;
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { MAP_SIZE, mapImage } from './art.ts';
	import Icon from './Icon.svelte';

	let {
		points,
		focus,
		selected = $bindable(null),
		label = 'Map of Hallownest'
	}: { points: MapPoint[]; focus?: [number, number, number, number] | null; selected?: string | null; label?: string } = $props();

	const W: number = MAP_SIZE.w;
	const H: number = MAP_SIZE.h;
	const ASPECT = 1.5;
	const MIN_W = 260;
	const MAX_W: number = W;

	/** The view: top-left corner and width in map pixels (height follows from the aspect ratio). */
	let vx = $state(0);
	let vy = $state(0);
	let vw = $state<number>(W);
	const vh = $derived(vw / ASPECT);

	function home() {
		if (!focus) {
			vw = MAX_W;
			vx = 0;
			vy = (H - vw / ASPECT) / 2;
			return;
		}
		const [x0, y0, x1, y1] = focus;
		const cx = (x0 + x1) / 2;
		const cy = (y0 + y1) / 2;
		const w = Math.min(MAX_W, Math.max(700, (x1 - x0) * 1.5, (y1 - y0) * 1.5 * ASPECT));
		vw = w;
		vx = cx - w / 2;
		vy = cy - w / ASPECT / 2;
		clamp();
	}
	// Re-frame only when the focus changes (home() also reads the view, which must not re-trigger this).
	$effect.pre(() => {
		void focus;
		untrack(home);
	});

	function clamp() {
		vw = Math.min(MAX_W, Math.max(MIN_W, vw));
		const h = vw / ASPECT;
		const mx = vw * 0.25;
		const my = h * 0.25;
		vx = Math.min(W - vw + mx, Math.max(-mx, vx));
		vy = Math.min(H - h + my, Math.max(-my, vy));
	}

	let box: HTMLDivElement | undefined = $state();
	let cw = $state(360);
	/** Map pixels per screen pixel. */
	const px = $derived(vw / Math.max(1, cw));
	// Load the full-size image once the view is zoomed in far enough to need it.
	let sharp = $state(false);
	$effect(() => {
		// The half-size image has 0.5 px per map pixel: enough until a map pixel covers ~2 device pixels.
		if (vw / cw < 2 * (globalThis.devicePixelRatio || 1)) sharp = true;
	});

	function zoomAt(factor: number, sx = cw / 2, sy = cw / ASPECT / 2) {
		const mx = vx + sx * px;
		const my = vy + sy * px;
		const nw = Math.min(MAX_W, Math.max(MIN_W, vw / factor));
		vx = mx - (sx / cw) * nw;
		vy = my - (sy / cw) * nw;
		vw = nw;
		clamp();
	}

	const pointers = new Map<number, { x: number; y: number }>();
	let moved = 0;
	let pinch = 0;
	function local(e: PointerEvent | WheelEvent) {
		const r = box!.getBoundingClientRect();
		return { x: e.clientX - r.left, y: e.clientY - r.top };
	}
	function down(e: PointerEvent) {
		if ((e.target as Element).closest('.zoom')) return;
		box!.setPointerCapture(e.pointerId);
		pointers.set(e.pointerId, local(e));
		if (pointers.size === 1) moved = 0;
		if (pointers.size === 2) {
			const [a, b] = [...pointers.values()];
			pinch = Math.hypot(a.x - b.x, a.y - b.y);
		}
	}
	function move(e: PointerEvent) {
		const prev = pointers.get(e.pointerId);
		if (!prev) return;
		const cur = local(e);
		pointers.set(e.pointerId, cur);
		if (pointers.size === 1) {
			moved += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y);
			vx -= (cur.x - prev.x) * px;
			vy -= (cur.y - prev.y) * px;
			clamp();
		} else if (pointers.size === 2) {
			const [a, b] = [...pointers.values()];
			const d = Math.hypot(a.x - b.x, a.y - b.y);
			if (pinch) zoomAt(d / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
			pinch = d;
			moved += 20;
		}
	}
	function up(e: PointerEvent) {
		const wasTap = pointers.size === 1 && moved < 8;
		pointers.delete(e.pointerId);
		if (pointers.size < 2) pinch = 0;
		if (wasTap) tap(local(e));
	}
	function wheel(e: WheelEvent) {
		e.preventDefault();
		const p = local(e);
		zoomAt(e.deltaY < 0 ? 1.25 : 1 / 1.25, p.x, p.y);
	}
	/** Picks the nearest point within reach of the finger, or clears the selection. */
	function tap(s: { x: number; y: number }) {
		const mx = vx + s.x * px;
		const my = vy + s.y * px;
		const reach = 22 * px;
		let best: MapPoint | null = null;
		let bd = Infinity;
		for (const p of points) {
			const d = Math.hypot(p.x - mx, p.y - my);
			if (d < reach && d < bd) {
				bd = d;
				best = p;
			}
		}
		selected = best ? best.id : null;
	}
	function key(e: KeyboardEvent) {
		const step = vw * 0.15;
		const k: Record<string, () => void> = {
			ArrowLeft: () => (vx -= step),
			ArrowRight: () => (vx += step),
			ArrowUp: () => (vy -= step),
			ArrowDown: () => (vy += step),
			'+': () => zoomAt(1.4),
			'=': () => zoomAt(1.4),
			'-': () => zoomAt(1 / 1.4)
		};
		if (k[e.key]) {
			e.preventDefault();
			k[e.key]();
			clamp();
		}
	}
	// Dot radius in screen pixels: small when the whole map is shown, larger when zoomed in.
	const r = $derived(Math.min(7, 2.8 + (W / vw) * 0.9) * px);
	// Draw the selected point last so it sits on top.
	const ordered = $derived([...points.filter((p) => p.id !== selected), ...points.filter((p) => p.id === selected)]);
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
	class="map"
	bind:this={box}
	bind:clientWidth={cw}
	role="application"
	tabindex="0"
	aria-label="{label}. Drag to pan, pinch or use the buttons to zoom, tap a dot to see what it is. Arrow keys pan, plus and minus zoom."
	onpointerdown={down}
	onpointermove={move}
	onpointerup={up}
	onpointercancel={up}
	onwheel={wheel}
	onkeydown={key}
>
	<svg viewBox="{vx} {vy} {vw} {vh}" aria-hidden="true">
		<rect x="-2000" y="-2000" width={W + 4000} height={H + 4000} fill="#000" />
		<image href={mapImage.half} x="0" y="0" width={W} height={H} />
		{#if sharp}<image href={mapImage.full} x="0" y="0" width={W} height={H} />{/if}
		{#each ordered as p (p.key)}
			<circle class="dot {p.state}" class:sel={p.id === selected} cx={p.x} cy={p.y} r={p.id === selected ? r * 1.7 : r} stroke-width={Math.max(1.5, 2 * px)} />
		{/each}
	</svg>
	<div class="zoom">
		<button aria-label="Zoom in" onclick={() => zoomAt(1.5)}><Icon name="zoomin" /></button>
		<button aria-label="Zoom out" onclick={() => zoomAt(1 / 1.5)}><Icon name="zoomout" /></button>
		<button aria-label="Reset view" onclick={home}><Icon name="reset" /></button>
	</div>
</div>

<style>
	.map {
		position: relative;
		aspect-ratio: 3 / 2;
		background: #000;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		overflow: hidden;
		touch-action: none;
		user-select: none;
		cursor: grab;
	}
	.map:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.dot {
		stroke: #000;
	}
	.dot.open {
		fill: var(--accent);
	}
	.dot.done {
		fill: var(--done);
	}
	.dot.locked {
		fill: var(--locked);
	}
	.dot.sel {
		stroke: var(--essence);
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
		width: var(--tap);
		height: var(--tap);
		display: grid;
		place-items: center;
		border-radius: 12px;
		background: color-mix(in srgb, var(--surface-3) 92%, transparent);
		border: 1px solid var(--line);
	}
</style>
