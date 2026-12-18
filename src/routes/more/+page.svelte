<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { install } from '#lib/ui/install.svelte.ts';
	import { wake } from '#lib/ui/wake.svelte.ts';
	import { trackLabel } from '#lib/ui/track.svelte.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import { NO_LIFT, PROTECTIONS, protectionOf } from '#lib/logic/progress.ts';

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

	// Each row says how much is protected; the lift stored on the save is the opposite.
	const SWITCHES = [
		{ key: 'categories', label: 'Secret categories', sub: 'Kinds of things that are a spoiler in themselves, like the Dreamers. Hidden until the game mentions them.' },
		{ key: 'areas', label: 'Area names', sub: 'Areas you have not been to.' }
	] as const;
	const LEVELS = [
		{ key: 'names', label: 'Things not found yet', sub: 'Their names and pictures. Full hides them all (tap a hidden name on Here to see just that one). Light keeps only the big story spoilers hidden.' },
		{ key: 'achievements', label: 'Achievements not earned yet', sub: 'Their names and what they ask for. Light keeps only the big story spoilers hidden.' }
	] as const;
	const STEPS = [
		{ v: 0, text: 'Full' },
		{ v: 1, text: 'Light' },
		{ v: 2, text: 'Off' }
	] as const;
	const opened = $derived(Object.keys(app.profile.reveal ?? {}).length);
	const lift = $derived(app.profile.lift ?? NO_LIFT);
	const preset = $derived(protectionOf(app.profile.lift));
</script>

<TopBar title="More" />

<main class="page stack">
	{#if install.event && !install.installed}
		<button class="btn primary block" onclick={() => install.prompt()}><Icon name="download" />Install app</button>
	{/if}

	<div class="list">
		{#each menu as m (m.href)}
			<a class="link-row" href={m.href}>
				<span class="ico"><Icon name={m.icon} size={20} /></span>
				<span class="grow"><span>{m.label}</span><br /><span class="small muted">{m.sub}</span></span>
				<Icon name="chevron" size={18} />
			</a>
		{/each}
	</div>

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
			<span class="grow">What you track<br /><span class="small muted">{trackLabel() || 'Not chosen yet'}</span></span>
			<Icon name="chevron" size={18} />
		</a>
	</section>

	<section class="card stack" aria-label="Spoiler protection">
		<div>
			<h2>Spoiler protection</h2>
			<p class="small muted">The app hides what you have not come across in the game. Turn any of it down or off here. It is set for each save: this is for <strong>{app.profile.name}</strong>. Names and hints you open on a single thing are remembered too.</p>
		</div>
		<div class="played">
			<span>Played before?</span>
			<div class="row answers" role="group" aria-label="Played before?">
				{#each PROTECTIONS as o (o.id)}
					<button class="chip" aria-pressed={preset === o.id} onclick={() => app.setLift(o.lift)}>{o.answer}</button>
				{/each}
			</div>
		</div>
		{#each SWITCHES as l (l.key)}
			<div class="row between">
				<span class="grow">{l.label}<br /><span class="small muted">{l.sub}</span></span>
				<div class="row" role="group" aria-label={l.label}>
					<button class="chip" aria-pressed={!lift[l.key]} onclick={() => app.setLift({ [l.key]: false })}>On</button>
					<button class="chip" aria-pressed={lift[l.key]} onclick={() => app.setLift({ [l.key]: true })}>Off</button>
				</div>
			</div>
		{/each}
		{#each LEVELS as l (l.key)}
			<div class="row between">
				<span class="grow">{l.label}<br /><span class="small muted">{l.sub}</span></span>
				<div class="row" role="group" aria-label={l.label}>
					{#each STEPS as s (s.v)}
						<button class="chip" aria-pressed={lift[l.key] === s.v} onclick={() => app.setLift({ [l.key]: s.v })}>{s.text}</button>
					{/each}
				</div>
			</div>
		{/each}
		<div class="row between">
			<span class="grow">Hints you opened<br /><span class="small muted">{opened ? `${opened} thing${opened > 1 ? 's' : ''} on ${app.profile.name}` : `None on ${app.profile.name}`}</span></span>
			<button class="chip" disabled={!opened} onclick={() => app.clearReveals()}><Icon name="eyeoff" size={16} />Hide all again</button>
		</div>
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

	<section class="card stack">
		<h2>How spoilers work</h2>
		<p class="small muted">
			Every page opens spoiler-free: things you have not found are unnamed and only their area is shown. Use the
			<strong>Spoiler-free · Hint · Full guide</strong> switch on a page, or the Show buttons on a detail page, to see more. Leaving the page hides it again.
			Warnings about irreversible choices are always shown, worded without spoilers.
		</p>
	</section>
</main>

<style>
	.played {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.answers {
		flex-wrap: wrap;
	}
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
	.ico {
		flex: 0 0 40px;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		color: var(--muted);
		background: radial-gradient(circle at 50% 42%, var(--surface-3), var(--surface) 72%);
		border: 1px solid var(--line-2);
	}
</style>
