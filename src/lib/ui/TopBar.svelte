<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';
	import { back as goBack } from './history.svelte.ts';
	import { profileSheet } from './profileSheet.svelte.ts';

	/**
	 * `back`: the screen above this one, used when there is no earlier screen to return to.
	 * `reveal`: the page carries its own title as its heading (a thing's page); the bar repeats it
	 * only once that heading has scrolled under the bar, as Android's large top bar does. Leave it
	 * out and the bar's title is the page's heading, always shown.
	 */
	let { title, back, reveal }: { title: string; back?: string; reveal?: boolean } = $props();

	function onBack(e: MouseEvent) {
		// Let modified clicks (new tab, new window) do what links do.
		if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		goBack(back!);
	}
</script>

<header class="top">
	{#if back}
		<a class="icon-btn" href={back} aria-label="Back" onclick={onBack}><Icon name="back" /></a>
	{:else}
		<span class="spacer"></span>
	{/if}
	{#if reveal === undefined}
		<h1 class="title">{title}</h1>
	{:else}
		<span class="title echo" class:shown={reveal} aria-hidden="true">{title}</span>
	{/if}
	<button class="profile" aria-label={`Save: ${app.profile?.name}. Switch save`} aria-haspopup="dialog" onclick={() => (profileSheet.open = true)}><span class="pill">{app.profile?.name ?? ''}</span></button>
	<a class="icon-btn" href={to.search()} aria-label="Search"><Icon name="search" /></a>
</header>

<style>
	.top {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 20;
		height: calc(var(--top-h) + var(--safe-t));
		/* On wide screens the bar's contents keep to the page column (760px wide). */
		padding: var(--safe-t) max(4px, calc(50% - 380px + 4px)) 0;
		display: flex;
		align-items: center;
		gap: 4px;
		background: color-mix(in srgb, var(--bg) 88%, transparent);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--line);
	}
	.title {
		flex: 1;
		min-width: 0;
		font-size: 1.1rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	/* The page's own heading, repeated once it has scrolled away. */
	.echo {
		font-weight: 650;
		letter-spacing: 0.01em;
		opacity: 0;
		transform: translateY(4px);
		transition:
			opacity 160ms ease-out,
			transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	.echo.shown {
		opacity: 1;
		transform: none;
	}
	.icon-btn,
	.spacer {
		flex: 0 0 var(--tap);
		height: var(--tap);
		display: grid;
		place-items: center;
		color: var(--text);
	}
	.spacer {
		flex-basis: 10px;
	}
	/* A 48px tap area around the small save pill. */
	.profile {
		min-width: 0;
		max-width: 38vw;
		min-height: var(--tap);
		display: flex;
		align-items: center;
		padding: 0 2px;
	}
	.pill {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.75rem;
		color: var(--muted);
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: 6px 10px;
	}
	.profile:active .pill {
		background: var(--surface-2);
	}
</style>
