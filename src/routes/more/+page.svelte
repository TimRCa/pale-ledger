<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { install } from '#lib/ui/install.svelte.ts';
	import { wake } from '#lib/ui/wake.svelte.ts';
	import { CATEGORY_BY_ID } from '#lib/data/index.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';

	const menu = [
		{ href: to.areas(), icon: 'map', label: 'Areas & world map', sub: 'Every area, what is left there, and the map' },
		{ href: to.profiles(), icon: 'user', label: 'Profiles', sub: 'Switch, add, reset or delete playthroughs' },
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
		<h2>Spoilers</h2>
		<p class="small muted">
			Every page opens spoiler-free: things you have not found are unnamed and only their area is shown. Use the
			<strong>Spoiler-free · Hint · Full guide</strong> switch on a page, or the Show buttons on a detail page, to see more. Leaving the page hides it again.
			Warnings about irreversible choices are always shown, worded without spoilers.
		</p>
	</section>

	<section class="card stack">
		<h2>Companion</h2>
		<div class="row between">
			<span class="grow">Follow me<br /><span class="small muted">Here moves to the area of whatever you mark.</span></span>
			<button class="chip" aria-pressed={app.settings.follow} onclick={() => app.updateSettings({ follow: !app.settings.follow })}>{app.settings.follow ? 'On' : 'Off'}</button>
		</div>
		{#if wake.supported}
			<div class="row between">
				<span class="grow">Keep screen on<br /><span class="small muted">While the app is open, so the phone stays awake next to the console.</span></span>
				<button class="chip" aria-pressed={app.settings.keepAwake} onclick={() => app.updateSettings({ keepAwake: !app.settings.keepAwake })}>{app.settings.keepAwake ? 'On' : 'Off'}</button>
			</div>
		{/if}
		<a class="row between" href={to.tracker()}>
			<span class="grow">What you track<br /><span class="small muted">{[...app.settings.focus.map((c) => CATEGORY_BY_ID.get(c)!.name), ...(app.settings.trackAchievements ? ['Achievements'] : [])].join(', ') || 'Not chosen yet'}</span></span>
			<Icon name="chevron" size={18} />
		</a>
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
	.between {
		justify-content: space-between;
		flex-wrap: wrap;
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	a.between {
		color: var(--text);
	}
</style>
