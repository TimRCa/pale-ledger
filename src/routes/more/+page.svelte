<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { install } from '#lib/ui/install.svelte.ts';
	import { wake } from '#lib/ui/wake.svelte.ts';
	import { trackLabel } from '#lib/ui/track.svelte.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Toggle from '#lib/ui/Toggle.svelte';
	import Segmented from '#lib/ui/Segmented.svelte';
	import { to } from '#lib/ui/nav.ts';
	import { NO_LIFT, PROTECTIONS, protectionOf } from '#lib/logic/progress.ts';
	import { lastBackupLabel } from '#lib/store/backup.ts';
	import { canVibrate, tick } from '#lib/ui/haptics.ts';

	const menu = $derived([
		{ href: to.profiles(), icon: 'user', label: 'Profiles', sub: 'Switch, add, reset or delete playthroughs' },
		{ href: to.setup(), icon: 'wand', label: 'Quick setup', sub: 'Mark what you already have' },
		{ href: to.completion(), icon: 'percent', label: 'Completion breakdown', sub: 'Every source of the 112%' },
		{ href: to.everything(), icon: 'list', label: 'Everything goal', sub: 'All tracked content and its scope' },
		{ href: to.choices(), icon: 'fork', label: 'Choices & points of no return', sub: 'What to finish before irreversible steps' },
		{ href: to.saved(), icon: 'star', label: 'Favourites, later & notes', sub: 'Your saved items' },
		{ href: to.backup(), icon: 'download', label: 'Backup', sub: lastBackupLabel(app.lastBackup) },
		{ href: to.about(), icon: 'info', label: 'About, sources & licences', sub: 'Data sources and credits' }
	]);
	// Only where a tick can be felt: a touch screen with the Vibration API (not Safari on iPhone, not desktop).
	const vibrates = canVibrate();
	function setHaptics(on: boolean) {
		app.updateSettings({ haptics: on });
		// Turning it on gives one tick, so you know what it feels like.
		if (on) tick();
	}

	// Each row says how much is protected; the lift stored on the save is the opposite.
	const SWITCHES = [
		{ key: 'categories', label: 'Secret categories', sub: 'Kinds of things that are a spoiler in themselves, like the Dreamers. Hidden until the game mentions them.' },
		{ key: 'areas', label: 'Area names', sub: 'Areas you have not been to.' }
	] as const;
	const LEVELS = [
		{ key: 'names', label: 'Things not found yet', sub: 'Their names and pictures. Full hides them all (tap a hidden name on Here to see just that one). Light keeps only the big story spoilers hidden.' },
		{ key: 'achievements', label: 'Achievements not earned yet', sub: 'Their names and what they ask for. Light keeps only the big story spoilers hidden.' }
	] as const;
	const STEPS: { value: 0 | 1 | 2; label: string }[] = [
		{ value: 0, label: 'Full' },
		{ value: 1, label: 'Light' },
		{ value: 2, label: 'Off' }
	];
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
		<Toggle on={app.settings.follow} label="Follow me" sub="Here moves to the area of whatever you mark." onchange={(v) => app.updateSettings({ follow: v })} />
		{#if wake.supported}
			<Toggle on={app.settings.keepAwake} label="Keep screen on" sub="While the app is open, so the phone stays awake next to the console." onchange={(v) => app.updateSettings({ keepAwake: v })} />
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
			<!-- On means protected: the lift stored on the save is the opposite. -->
			<Toggle on={!lift[l.key]} label={l.label} sub={l.sub} onchange={(v) => app.setLift({ [l.key]: !v })} />
		{/each}
		{#each LEVELS as l (l.key)}
			<div class="setting">
				<span>{l.label}<br /><span class="small muted">{l.sub}</span></span>
				<Segmented value={lift[l.key]} options={STEPS} label={l.label} onchange={(v) => app.setLift({ [l.key]: v })} />
			</div>
		{/each}
		<div class="row between">
			<span class="grow">Hints you opened<br /><span class="small muted">{opened ? `${opened} thing${opened > 1 ? 's' : ''} on ${app.profile.name}` : `None on ${app.profile.name}`}</span></span>
			<button class="chip" disabled={!opened} onclick={() => app.clearReveals()}><Icon name="eyeoff" size={16} />Hide all again</button>
		</div>
	</section>

	<section class="card stack">
		<h2>Display</h2>
		<div class="setting">
			<span>List style</span>
			<Segmented
				value={app.settings.view}
				label="List style"
				options={[
					{ value: 'list', label: 'Compact', icon: 'rows' },
					{ value: 'grid', label: 'Images', icon: 'grid' }
				]}
				onchange={(v) => app.updateSettings({ view: v })}
			/>
		</div>
		<Toggle on={app.settings.showExcluded} label="Show excluded and missed items" sub="Things another choice ruled out, or that can no longer be had on this save." onchange={(v) => app.updateSettings({ showExcluded: v })} />
		{#if vibrates}
			<Toggle on={app.settings.haptics} label="Vibrate when marking" sub="A short tick when you mark something, so you feel it without looking." onchange={setHaptics} />
		{/if}
	</section>

	<section class="card stack">
		<h2>How spoilers work</h2>
		<p class="small muted">
			Every page opens spoiler-free: things you have not found are unnamed and only their area is shown. Use the
			<strong>Spoiler-free · Hint · Full guide</strong> switch at the top of a list to see more; leaving the list hides it again.
			A single thing has its own steps (<strong>Whisper · Hint · Full guide</strong>, and Hide), remembered for this save.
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
	/* A setting with more than two answers: its name, then the choices on their own line. */
	.setting {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	a.between {
		color: var(--text);
		min-height: var(--tap);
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
