<script lang="ts">
	import type { SpoilerLevel } from '#lib/logic/progress.ts';
	import Icon from './Icon.svelte';

	/**
	 * The spoiler steps of one card: Hint → Full guide, and Hide straight back to spoiler-free from
	 * either. `level` is the remembered level; `set` stores a new one. `what` names the card for
	 * screen readers. `named`: only the name was asked for, so Hide can take that back too.
	 */
	let { level, set, what, named = false }: { level: SpoilerLevel; set: (l: SpoilerLevel) => void; what: string; named?: boolean } = $props();
</script>

{#if level < 2}
	<button class="step" onclick={() => set((level + 1) as SpoilerLevel)} aria-label={`${level === 0 ? 'Hint' : 'Full guide'} for ${what}`}>
		<Icon name="eye" size={16} />{level === 0 ? 'Hint' : 'Full guide'}
	</button>
{/if}
{#if level > 0 || named}
	<button class="step" onclick={() => set(0)} aria-label={`Hide again: ${what}`}>
		<Icon name="eyeoff" size={16} />Hide
	</button>
{/if}

<style>
	.step {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 40px;
		padding: 0 14px;
		border-radius: 999px;
		font-size: 0.88rem;
		font-weight: 600;
		border: 1px solid var(--line);
		background: var(--surface-2);
		color: var(--muted);
	}
</style>
