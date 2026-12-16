<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { install } from '#lib/ui/install.svelte.ts';
	import type { SpoilerLevel } from '#lib/logic/progress.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';

	const SPOILERS: { v: SpoilerLevel; label: string; text: string }[] = [
		{ v: 0, label: 'Spoiler-free', text: 'Hides names of things you have not found and only says which area they are in.' },
		{ v: 1, label: 'Hints', text: 'Shows names and short hints. Full guides stay behind a tap.' },
		{ v: 2, label: 'Full guide', text: 'Shows everything: exact locations, requirements and story outcomes.' }
	];
	const menu = [
		{ href: to.profiles(), icon: 'user', label: 'Profiles', sub: 'Switch or add playthroughs' },
		{ href: to.setup(), icon: 'wand', label: 'Quick setup', sub: 'Mark what you already have' },
		{ href: to.completion(), icon: 'percent', label: 'Completion breakdown', sub: 'Every source of the 112%' },
		{ href: to.everything(), icon: 'list', label: 'Everything goal', sub: 'All tracked content and its scope' },
		{ href: to.choices(), icon: 'fork', label: 'Choices & points of no return', sub: 'What to finish before irreversible steps' },
		{ href: to.saved(), icon: 'star', label: 'Favourites, later & notes', sub: 'Your saved items' },
		{ href: to.backup(), icon: 'download', label: 'Backup', sub: 'Export or import your progress' },
		{ href: to.about(), icon: 'info', label: 'About, sources & licences', sub: 'Data sources and credits' }
	];
</script>

<TopBar title="More" />

<main class="page stack">
	{#if install.event && !install.installed}
		<button class="btn primary block" onclick={() => install.prompt()}><Icon name="download" />Install app</button>
	{/if}

	<section class="card stack">
		<h2>Spoiler level</h2>
		<div class="seg3" role="radiogroup" aria-label="Spoiler level">
			{#each SPOILERS as s (s.v)}
				<button role="radio" aria-checked={app.settings.spoiler === s.v} onclick={() => app.updateSettings({ spoiler: s.v })}>{s.label}</button>
			{/each}
		</div>
		<p class="small muted">{SPOILERS[app.settings.spoiler].text} Warnings about irreversible choices are always shown, worded without spoilers.</p>
	</section>

	<section class="card stack">
		<h2>Display</h2>
		<div class="row between">
			<span>List style</span>
			<div class="row">
				<button class="chip" aria-pressed={app.settings.view === 'list'} onclick={() => app.updateSettings({ view: 'list' })}><Icon name="rows" size={16} />Compact</button>
				<button class="chip" aria-pressed={app.settings.view === 'grid'} onclick={() => app.updateSettings({ view: 'grid' })}><Icon name="grid" size={16} />Images</button>
			</div>
		</div>
		<div class="row between">
			<span>Show excluded / missed items</span>
			<button class="chip" aria-pressed={app.settings.showExcluded} onclick={() => app.updateSettings({ showExcluded: !app.settings.showExcluded })}>{app.settings.showExcluded ? 'Shown' : 'Hidden'}</button>
		</div>
	</section>

	<div class="list">
		{#each menu as m (m.href)}
			<a class="link-row" href={m.href}>
				<Icon name={m.icon} />
				<span class="grow"><span>{m.label}</span><br /><span class="small muted">{m.sub}</span></span>
				<Icon name="chevron" size={18} />
			</a>
		{/each}
	</div>
</main>

<style>
	.seg3 {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		background: var(--surface-2);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		padding: 3px;
		gap: 3px;
	}
	.seg3 button {
		min-height: 44px;
		border-radius: 8px;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.seg3 button[aria-checked='true'] {
		background: var(--accent);
		color: #0b0f17;
		font-weight: 650;
	}
	.between {
		justify-content: space-between;
		flex-wrap: wrap;
	}
	.grow {
		flex: 1;
	}
</style>
