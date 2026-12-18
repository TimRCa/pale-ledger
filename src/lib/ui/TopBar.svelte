<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';

	let { title, back }: { title: string; back?: string } = $props();
</script>

<header class="top">
	{#if back}
		<a class="icon-btn" href={back} aria-label="Back"><Icon name="back" /></a>
	{:else}
		<span class="spacer"></span>
	{/if}
	<h1 class="title">{title}</h1>
	<a class="profile" href={to.profiles()} aria-label={`Profile: ${app.profile?.name}`}>{app.profile?.name ?? ''}</a>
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
	.profile {
		max-width: 38vw;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.75rem;
		color: var(--muted);
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: 6px 10px;
	}
</style>
