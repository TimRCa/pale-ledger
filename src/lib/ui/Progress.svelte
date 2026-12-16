<script lang="ts">
	let { value, max, size = 92, label, sub }: { value: number; max: number; size?: number; label: string; sub?: string } = $props();
	const r = 40;
	const c = 2 * Math.PI * r;
	const frac = $derived(max ? Math.min(value / max, 1) : 0);
</script>

<div class="ring" style:width="{size}px">
	<svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${label}: ${value} of ${max}`}>
		<circle cx="50" cy="50" r={r} class="bg" />
		<circle cx="50" cy="50" r={r} class="fg" stroke-dasharray={c} stroke-dashoffset={c * (1 - frac)} />
		<text x="50" y={sub ? 50 : 56} text-anchor="middle" class="v">{value}</text>
		{#if sub}<text x="50" y="66" text-anchor="middle" class="s">{sub}</text>{/if}
	</svg>
	<span class="label">{label}</span>
</div>

<style>
	.ring {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}
	circle {
		fill: none;
		stroke-width: 8;
	}
	.bg {
		stroke: var(--surface-3);
	}
	.fg {
		stroke: var(--accent);
		stroke-linecap: round;
		transform: rotate(-90deg);
		transform-origin: 50% 50%;
	}
	.v {
		fill: var(--text);
		font-size: 22px;
		font-weight: 700;
	}
	.s {
		fill: var(--muted);
		font-size: 11px;
	}
	.label {
		font-size: 0.78rem;
		color: var(--muted);
		text-align: center;
	}
</style>
