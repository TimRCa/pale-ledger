<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import Icon from './Icon.svelte';
</script>

<div class="toast-wrap" aria-live="polite">
	{#if app.toast}
		{#key app.toast.id}
			<div class="toast" role="status">
				<span class="text">{app.toast.text}</span>
				{#if app.toast.undo && app.canUndoFor(app.toast.profileId)}
					<button class="undo" onclick={() => app.undo(app.toast?.profileId)}><Icon name="undo" size={18} />Undo</button>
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
		display: flex;
		justify-content: center;
		pointer-events: none;
		padding: 0 12px;
	}
	.toast {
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
