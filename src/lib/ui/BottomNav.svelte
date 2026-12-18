<script lang="ts">
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { nav } from './history.svelte.ts';
	import { rootTab, type Tab } from './tabs.ts';
	import { page } from '$app/state';

	// The lit tab is the one this screen belongs to, or the one it was opened from (see tabs.ts).
	// Checklist opens on the view last used: by category, or by area (the Areas list and map).
	const tabs = $derived<{ tab: Tab; href: string; label: string; icon: string }[]>([
		{ tab: 'here', href: to.home(), label: 'Here', icon: 'pin' },
		{ tab: 'tracker', href: to.tracker(), label: 'Tracker', icon: 'grid' },
		{ tab: 'checklist', href: app.settings.groupBy === 'area' ? to.areas() : to.checklist(), label: 'Checklist', icon: 'list' },
		{ tab: 'achievements', href: to.achievements(), label: 'Achievements', icon: 'trophy' },
		{ tab: 'more', href: to.more(), label: 'More', icon: 'more' }
	]);
	// "page" on a tab's own screen; on a screen opened from that tab, the tab is only the current section.
	const current = (t: Tab) => (nav.tab !== t ? undefined : rootTab(page.route.id) === t ? 'page' : 'true');
</script>

<nav class="bottom" aria-label="Main">
	{#each tabs as t (t.tab)}
		<a href={t.href} class:active={nav.tab === t.tab} aria-current={current(t.tab)}>
			<Icon name={t.icon} size={24} />
			<span>{t.label}</span>
		</a>
	{/each}
</nav>

<style>
	.bottom {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 20;
		height: calc(var(--nav-h) + var(--safe-b));
		padding: 0 max(0px, calc(50% - 380px)) var(--safe-b);
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		background: color-mix(in srgb, var(--surface) 94%, transparent);
		backdrop-filter: blur(10px);
		border-top: 1px solid var(--line);
	}
	a {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 3px;
		color: var(--faint);
		font-size: 0.68rem;
		font-weight: 600;
	}
	a.active {
		color: var(--accent-strong);
	}
	a.active :global(svg) {
		filter: drop-shadow(0 0 6px color-mix(in srgb, var(--accent) 60%, transparent));
	}
</style>
