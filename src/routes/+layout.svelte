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
	import { trackHistory } from '#lib/ui/history.svelte.ts';
	import ProfileSheet from '#lib/ui/ProfileSheet.svelte';

	let { children } = $props();
	let error = $state('');

	// Which tab is lit, and whether Back returns to an earlier screen (see history.svelte.ts).
	trackHistory();

	// Every page starts spoiler-free again.
	afterNavigate(({ from, to }) => {
		if (from?.url.pathname !== to?.url.pathname) spoil.level = 0;
	});

	// Keep the screen on while playing, if the player asked for it.
	$effect(() => {
		if (app.ready) void wake.set(app.settings.keepAwake);
	});

	const UPDATED = 'pl-updated';
	/**
	 * A new version installs in the background and takes over the page, but the page keeps running
	 * the old code until it reloads, and an installed app resumed from the background never does.
	 * So: look for a new version whenever the app comes back into view, and switch to it by
	 * reloading, right away if the app has only just opened, otherwise the next time the player
	 * looks away, so nothing moves under their thumb. Progress lives in IndexedDB and is saved
	 * first.
	 */
	function watchForUpdates() {
		const sw = navigator.serviceWorker;
		const opened = Date.now();
		let hadController = !!sw.controller;
		let pending = false;
		const apply = async () => {
			(document.activeElement as HTMLElement | null)?.blur?.();
			await app.flush().catch(() => {});
			sessionStorage.setItem(UPDATED, '1');
			location.reload();
		};
		sw.addEventListener('controllerchange', () => {
			if (!hadController) {
				hadController = true;
				return;
			}
			if (Date.now() - opened < 8000 || document.visibilityState === 'hidden') void apply();
			else pending = true;
		});
		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'hidden') {
				if (pending) void apply();
			} else {
				void sw.getRegistration().then((r) => r?.update()).catch(() => {});
			}
		});
	}

	onMount(() => {
		install.listen();
		app
			.init()
			.then(() => {
				if (sessionStorage.getItem(UPDATED)) {
					sessionStorage.removeItem(UPDATED);
					app.notify('App updated. Your progress is untouched.');
				}
			})
			.catch((e) => (error = String(e)));
		if ('serviceWorker' in navigator) watchForUpdates();
	});
</script>

{#if app.ready}
	{@render children()}
	<Toast />
	<BottomNav />
	<ProfileSheet />
{:else if error}
	<div class="page"><div class="card">Could not start: {error}</div></div>
{:else}
	<div class="boot" aria-busy="true">Loading…</div>
{/if}

<style>
	.boot {
		min-height: 100vh;
		min-height: 100dvh;
		display: grid;
		place-items: center;
		color: var(--muted);
	}
</style>
