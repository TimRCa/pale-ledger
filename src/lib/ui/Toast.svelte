<script lang="ts">
	import { fly, fade } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { app } from '#lib/store/app.svelte.ts';
	import Icon from './Icon.svelte';

	// A toast rises a little as it comes and fades as it goes; a new one replaces the last in place.
	// Svelte's transitions run outside CSS, so reduced motion is honoured here.
	const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const enter = { y: 12, duration: still ? 0 : 200, easing: cubicOut };
	const leave = { duration: still ? 0 : 140 };
</script>

<div class="toast-wrap" aria-live="polite">
	{#if app.toast}
		{#key app.toast.id}
			<div class="toast" role="status" in:fly|global={enter} out:fade|global={leave}>
				<span class="text">{app.toast.text}</span>
				{#if app.toast.undo && app.canUndoFor(app.toast.profileId)}
					<button class="undo hit press" onclick={() => app.undo(app.toast?.profileId)}><Icon name="undo" size={18} />Undo</button>
				{/if}
			</div>
		{/key}
	{/if}
</div>

<style>
	.toast-wrap {
		position: fixed;
		left: 0;
		right: 0;
		bottom: calc(var(--nav-h) + var(--safe-b) + 10px);
		z-index: 30;
		/* One cell: the leaving toast and the coming one overlap instead of stacking. */
		display: grid;
		justify-items: center;
		align-items: end;
		pointer-events: none;
		padding: 0 12px;
	}
	.toast {
		grid-area: 1 / 1;
		pointer-events: auto;
		display: flex;
		align-items: center;
		gap: 12px;
		max-width: 560px;
		width: 100%;
		min-height: 52px;
		padding: 6px 6px 6px 16px;
		background: var(--surface-3);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		box-shadow: 0 8px 24px #0008;
	}
	.text {
		flex: 1;
		font-size: 0.9rem;
	}
	.undo {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 0 14px;
		border-radius: var(--radius-sm);
		color: var(--accent-strong);
		font-weight: 700;
	}
</style>
