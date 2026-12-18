<script lang="ts">
	import type { SpoilerLevel } from '#lib/logic/progress.ts';
	import Icon from './Icon.svelte';

	/**
	 * The spoiler steps of one card: (Whisper →) Hint → Full guide, and Hide straight back to
	 * spoiler-free from any of them. `level` is the remembered level; `set` stores a new one. `what`
	 * names the card for screen readers. `named`: only the name was asked for, so Hide can take that
	 * back too. `whisper`: items have a whisper before the hint; Hide also forgets it.
	 */
	let {
		level,
		set,
		what,
		named = false,
		whisper
	}: { level: SpoilerLevel; set: (l: SpoilerLevel) => void; what: string; named?: boolean; whisper?: { heard: boolean; hear: () => void } } = $props();

	const listen = $derived(!!whisper && level === 0 && !whisper.heard);
</script>

{#if listen}
	<button class="step hit press" onclick={() => whisper!.hear()} aria-label={`Whisper for ${what}`}>
		<Icon name="sparkle" size={16} />Whisper
	</button>
{:else if level < 2}
	<button class="step hit press" onclick={() => set((level + 1) as SpoilerLevel)} aria-label={`${level === 0 ? 'Hint' : 'Full guide'} for ${what}`}>
		<Icon name="eye" size={16} />{level === 0 ? 'Hint' : 'Full guide'}
	</button>
{/if}
{#if level > 0 || named || whisper?.heard}
	<button class="step hide hit press" onclick={() => set(0)} aria-label={`Hide again: ${what}`} title="Hide again">
		<Icon name="eyeoff" size={16} /><span class="txt">Hide</span>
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
		border: 1px solid var(--line-2);
		background: transparent;
		color: var(--text);
	}
	@media (hover: hover) and (pointer: fine) {
		.step:hover {
			border-color: var(--locked);
		}
	}
	.step:active {
		background: var(--surface-2);
	}
	.step :global(svg) {
		color: var(--muted);
	}
</style>
