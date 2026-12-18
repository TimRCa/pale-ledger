<script lang="ts">
	/**
	 * An on/off setting as one row: its name, what it does, and its state as a pill (On is the essence
	 * hairline). The whole row is the switch, so it is easy to hit from arm's length.
	 */
	let { on, label, sub, onchange }: { on: boolean; label: string; sub?: string; onchange: (on: boolean) => void } = $props();
	const id = $props.id();
</script>

<button class="toggle" role="switch" aria-checked={on} aria-labelledby="{id}-l" aria-describedby={sub ? `${id}-s` : undefined} onclick={() => onchange(!on)}>
	<span class="text">
		<span id="{id}-l">{label}</span>
		{#if sub}<span id="{id}-s" class="small muted">{sub}</span>{/if}
	</span>
	<span class="state press" aria-hidden="true"><i></i>{on ? 'On' : 'Off'}</span>
</button>

<style>
	.toggle {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		min-height: var(--tap);
		padding: 4px 0;
		text-align: left;
		color: var(--text);
		border-radius: var(--radius-sm);
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.state {
		flex: 0 0 auto;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		min-width: 70px;
		min-height: 36px;
		padding: 0 12px;
		border-radius: 999px;
		background: var(--surface-2);
		border: 1px solid var(--line-2);
		font-size: 0.85rem;
		color: var(--muted);
	}
	/* The state dot: hollow when off, a point of essence when on. */
	.state i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px var(--locked);
	}
	[aria-checked='true'] .state {
		background: color-mix(in srgb, var(--essence) 9%, var(--surface-2));
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line-2));
		color: var(--essence);
		font-weight: 600;
	}
	[aria-checked='true'] .state i {
		background: var(--essence);
		box-shadow: none;
	}
	/* The row presses its pill, not itself. */
	@media (prefers-reduced-motion: no-preference) {
		.toggle:active .state {
			transform: scale(0.97);
			transition-duration: 60ms;
		}
	}
	@media (hover: hover) and (pointer: fine) {
		.toggle:hover .state {
			border-color: var(--locked);
		}
	}
</style>
