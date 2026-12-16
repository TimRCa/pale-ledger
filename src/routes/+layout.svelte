<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { app } from '#lib/store/app.svelte.ts';
	import BottomNav from '#lib/ui/BottomNav.svelte';
	import Toast from '#lib/ui/Toast.svelte';
	import { install } from '#lib/ui/install.svelte.ts';
	import { afterNavigate } from '$app/navigation';
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { wake } from '#lib/ui/wake.svelte.ts';

	let { children } = $props();
	let error = $state('');

	// Every page starts spoiler-free again.
	afterNavigate(({ from, to }) => {
		if (from?.url.pathname !== to?.url.pathname) spoil.level = 0;
	});

	// Keep the screen on while playing, if the player asked for it.
	$effect(() => {
		if (app.ready) void wake.set(app.settings.keepAwake);
	});

	onMount(() => {
		install.listen();
		app.init().catch((e) => (error = String(e)));
		if ('serviceWorker' in navigator) {
			let hadController = !!navigator.serviceWorker.controller;
			navigator.serviceWorker.addEventListener('controllerchange', () => {
				if (hadController) app.notify('App updated. Your progress is untouched.');
				hadController = true;
			});
		}
	});
</script>

{#if app.ready}
	{@render children()}
	<Toast />
	<BottomNav />
{:else if error}
	<div class="page"><div class="card">Could not start: {error}</div></div>
{:else}
	<div class="boot" aria-busy="true">Loading…</div>
{/if}

<style>
	.boot {
		min-height: 100vh;
		display: grid;
		place-items: center;
		color: var(--muted);
	}
</style>
