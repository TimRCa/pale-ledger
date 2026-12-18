<script lang="ts">
	import { page } from '$app/state';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';

	const tabs = [
		{ href: to.home(), label: 'Here', icon: 'pin' },
		{ href: to.tracker(), label: 'Tracker', icon: 'grid' },
		{ href: to.checklist(), label: 'Checklist', icon: 'list' },
		{ href: to.achievements(), label: 'Achievements', icon: 'trophy' },
		{ href: to.more(), label: 'More', icon: 'more' }
	];
	const home = to.home();
	const active = (href: string) => {
		const path = page.url.pathname;
		if (href === home) return path === home || path === `${home}/`.replace('//', '/');
		return path === href || path.startsWith(href + '/');
	};
	const itemActive = $derived(page.url.pathname.includes('/item/') || page.url.pathname.includes('/search'));
</script>

<nav class="bottom" aria-label="Main">
	{#each tabs as t (t.href)}
		<a href={t.href} class:active={!itemActive && active(t.href)} aria-current={!itemActive && active(t.href) ? 'page' : undefined}>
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
