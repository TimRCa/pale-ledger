<script lang="ts">
	import Icon from './Icon.svelte';

	/**
	 * The one way to mark a single thing: Got it, an essence-outlined pill that fills solid as Done.
	 * Achievements use the gold tone (earned): Confirm unlocked → Unlocked, a gold hairline while it
	 * only looks earned (`ready`). `block`: full width and 48px tall, for a thing's own page.
	 * In a card it is a 40px pill with a 48px target.
	 */
	let {
		on,
		label = 'Got it',
		onLabel = 'Done',
		icon = 'check',
		tone = 'essence',
		ready = false,
		block = false,
		onclick
	}: { on: boolean; label?: string; onLabel?: string; icon?: string; tone?: 'essence' | 'gold'; ready?: boolean; block?: boolean; onclick: () => void } = $props();
</script>

<button data-mark class="got hit press {tone}" class:on class:ready class:block aria-pressed={on} {onclick}>
	<Icon name={on ? 'check' : icon} size={18} />{on ? onLabel : label}
</button>

<style>
	.got {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-height: 40px;
		padding: 0 14px;
		border-radius: 999px;
		font-size: 0.88rem;
		font-weight: 600;
		background: transparent;
		border: 1px solid color-mix(in srgb, var(--essence) 34%, var(--line-2));
		color: var(--essence);
	}
	.got:active {
		background: color-mix(in srgb, var(--essence) 10%, transparent);
	}
	.got.on {
		background: var(--done);
		border-color: var(--done);
		color: var(--on-light);
	}
	.gold.ready {
		color: var(--gold);
		border-color: color-mix(in srgb, var(--gold) 55%, transparent);
		background: color-mix(in srgb, var(--gold) 9%, transparent);
	}
	.gold.on {
		background: var(--gold);
		border-color: var(--gold);
		color: var(--on-gold);
	}
	.block {
		width: 100%;
		min-height: var(--tap);
		font-size: 0.95rem;
	}
</style>
