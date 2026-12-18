<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';

	/** Bottom sheet on a native modal dialog (focus trap, Escape and back gesture for free). Bind `open`. */
	let { open = $bindable(false), title, children }: { open?: boolean; title: string; children: Snippet } = $props();
	let dlg: HTMLDialogElement;

	$effect(() => {
		if (open && !dlg.open) dlg.showModal();
		else if (!open && dlg.open) dlg.close();
	});
</script>

<dialog bind:this={dlg} aria-label={title} onclose={() => (open = false)} onclick={(e) => e.target === dlg && (open = false)}>
	<div class="sheet">
		<header>
			<span class="grab" aria-hidden="true"></span>
			<h2>{title}</h2>
			<button class="close" aria-label="Close" onclick={() => (open = false)}><Icon name="x" /></button>
		</header>
		{#if open}{@render children()}{/if}
	</div>
</dialog>

<style>
	dialog {
		margin: auto auto 0;
		padding: 0;
		border: 0;
		width: 100%;
		max-width: 760px;
		max-height: 88vh;
		max-height: 88dvh;
		background: transparent;
		color: var(--text);
	}
	dialog::backdrop {
		/* Shade Black (--shade) at 62%. Written out: older browsers don't pass custom properties into ::backdrop. */
		background: rgb(5 3 8 / 0.62);
		backdrop-filter: blur(2px);
	}
	dialog[open] {
		animation: up 0.18s ease-out;
	}
	@keyframes up {
		from {
			transform: translateY(30px);
			opacity: 0;
		}
	}
	.sheet {
		background: var(--surface);
		border: 1px solid var(--line);
		border-bottom: 0;
		border-radius: 20px 20px 0 0;
		padding: 6px 14px calc(18px + var(--safe-b));
		max-height: 88vh;
		max-height: 88dvh;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	header {
		position: relative;
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 14px 0 10px;
	}
	.grab {
		position: absolute;
		top: 4px;
		left: 50%;
		width: 40px;
		height: 4px;
		margin-left: -20px;
		border-radius: 999px;
		background: var(--surface-3);
	}
	h2 {
		flex: 1;
		min-width: 0;
	}
	.close {
		width: var(--tap);
		height: var(--tap);
		display: grid;
		place-items: center;
		margin-right: -10px;
	}
</style>
