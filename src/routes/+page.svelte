<script lang="ts">
	import { CATEGORY_BY_ID, AREA_BY_ID } from '#lib/data/index.ts';
	import type { AreaId } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { warnings, displayName, suggestions } from '#lib/logic/guide.ts';
	import { hereView, currentArea, areaKnown, latestSession, newPaths, recentFollowUps, whereNext, makeFocus, inFocus } from '#lib/logic/companion.ts';
	import FollowUps from '#lib/ui/FollowUps.svelte';
	import TrackScope from '#lib/ui/TrackScope.svelte';
	import WarningCard from '#lib/ui/WarningCard.svelte';
	import { trackView } from '#lib/ui/track.svelte.ts';
	import { achievementSummary } from '#lib/logic/evaluate.ts';
	import { achievementName, revealKey } from '#lib/logic/guide.ts';
	import QuickFind from '#lib/ui/QuickFind.svelte';
	import ProtectionQuestion from '#lib/ui/ProtectionQuestion.svelte';
	import { PROTECTIONS, suggestedProtection } from '#lib/logic/progress.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import HintCard from '#lib/ui/HintCard.svelte';
	import AreaPicker from '#lib/ui/AreaPicker.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Picture from '#lib/ui/Picture.svelte';
	import { wake } from '#lib/ui/wake.svelte.ts';
	import { to } from '#lib/ui/nav.ts';

	const SHOW = 5;
	let picker = $state(false);
	let more = $state(false);
	let openMaybe = $state(false);
	let openLater = $state(false);
	let showFound = $state(false);

	const p = $derived(app.profile);
	const focus = $derived(app.settings.focus);
	const trackAch = $derived(app.settings.trackAchievements);
	const tracking = $derived(focus.length > 0 || trackAch);
	const trackLabel = $derived([...focus.map((c) => CATEGORY_BY_ID.get(c)!.name), ...(trackAch ? ['Achievements'] : [])].join(', '));
	const tracked = $derived(trackView.all ? undefined : makeFocus(p, focus, trackAch));
	const ready = $derived(achievementSummary(p).list.filter((x) => x.status === 'ready'));
	const areaId = $derived(currentArea(p));
	const view = $derived(hereView(p, areaId, tracked));
	const known = $derived(areaKnown(view.area, 0, p));
	const areaName = $derived(known ? view.area.name : 'Undiscovered area');
	const sess = $derived(latestSession(p));
	// What the latest mark opened up, limited to what you track.
	const unlock = $derived(sess?.ongoing ? newPaths(p, sess.session.entries, tracked) : undefined);
	// "Did you also get…?" after the fights of this session.
	const missed = $derived(sess?.ongoing ? recentFollowUps(p, sess.session.entries, 2, tracked) : []);
	const unlockAreas = $derived.by(() => {
		if (!unlock) return [];
		const m = new Map<AreaId, number>();
		for (const i of unlock.opened) m.set(i.area, (m.get(i.area) ?? 0) + 1);
		return [...m.entries()].sort((a, b) => b[1] - a[1]);
	});
	const areaWarnIds = $derived(new Set([...view.pnrs.map((x) => x.id), ...view.choices.map((x) => x.id)]));
	const globalWarns = $derived(warnings(p).filter((w) => !areaWarnIds.has(w.pnr?.id ?? w.choice!.id)));
	const elsewhere = $derived(suggestions(p, { notArea: areaId, filter: (i) => inFocus(i, tracked), limit: 3 }));
	const next = $derived(whereNext(p, tracked));
	const left = $derived(view.tally.total - view.tally.done);

	// A new area starts with a short list again.
	$effect.pre(() => {
		void areaId;
		more = openMaybe = openLater = false;
	});

	const ago = (t: number) => {
		const m = Math.round((Date.now() - t) / 60000);
		if (m < 60) return `${m} min ago`;
		const h = Math.round(m / 60);
		if (h < 24) return `${h} h ago`;
		const d = Math.round(h / 24);
		return d === 1 ? 'yesterday' : `${d} days ago`;
	};
	const span = (a: number, b: number) => {
		const m = Math.max(1, Math.round((b - a) / 60000));
		return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim();
	};
	const areaLabel = (id: AreaId) => {
		const a = AREA_BY_ID.get(id)!;
		return areaKnown(a, 0, p) ? a.name : 'Undiscovered area';
	};
</script>

<TopBar title="Here" />

<main class="page stack">
	{#if !p.lift}
		<section class="card stack ask" aria-label="Spoiler protection">
			<div>
				<h2>Have you played Hollow Knight before?</h2>
				<p class="small muted">The app hides the names of things you have not come across yet. Tell it how much you already know. You can change it any time under More.</p>
			</div>
			<ProtectionQuestion suggested={suggestedProtection(p.kind)} pick={(id) => app.setLift(PROTECTIONS.find((x) => x.id === id)!.lift)} />
		</section>
	{/if}

	{#if !p.setupDone}
		<a class="card banner" href={to.setup()}>
			<Icon name="wand" />
			<span class="grow"><strong>Already playing?</strong><br /><span class="muted small">Quick setup marks what you already have in a few taps.</span></span>
			<Icon name="chevron" />
		</a>
	{/if}

	<section class="card where" aria-label="Where you are">
		<div class="row">
			<span class="pin"><Icon name="pin" size={26} /></span>
			<div class="grow">
				<div class="tiny faint">You are in</div>
				<h1 class="area-name">{areaName}</h1>
			</div>
			<button class="btn" onclick={() => (picker = true)}>Change</button>
		</div>
		{#if known}<p class="small muted">{view.area.summary}</p>{:else}<button class="chip small-chip" onclick={() => app.setReveal(revealKey.area(view.area.id), 2)}><Icon name="eye" size={14} />Show area name</button>{/if}
		<div class="row prog">
			<span class="bar grow"><span style:width="{view.tally.total ? (view.tally.done / view.tally.total) * 100 : 0}%"></span></span>
			<span class="small muted">{view.tally.done}/{view.tally.total}{tracked ? ' tracked' : ''}</span>
		</div>
		<div class="row toggles">
			<button class="chip" aria-pressed={app.settings.follow} onclick={() => app.updateSettings({ follow: !app.settings.follow })} title="Move here automatically when you mark something">
				<Icon name="follow" size={16} />Follow me
			</button>
			{#if wake.supported}
				<button class="chip" aria-pressed={app.settings.keepAwake} onclick={() => app.updateSettings({ keepAwake: !app.settings.keepAwake })}>
					<Icon name="sun" size={16} />Screen on
				</button>
			{/if}
			<a class="chip" href={to.area(view.area.id)}><Icon name="map" size={16} />Area</a>
		</div>
	</section>

	<QuickFind />

	{#if sess}
		{@const s = sess.session}
		<section class="card session" aria-label={sess.ongoing ? 'This session' : 'Last session'}>
			<button class="row sess-head" onclick={() => (showFound = !showFound)} aria-expanded={showFound}>
				<Icon name="clock" size={18} />
				<span class="grow">
					{#if sess.ongoing}
						<strong>This session</strong> · {span(s.start, s.end)} · {s.items.length} found{s.gained ? ` · +${s.gained}%` : ''}
					{:else}
						<strong>Welcome back.</strong> Last time ({ago(s.end)}): {s.items.length} found in {s.areas.map(areaLabel).join(', ')}{s.gained ? `, +${s.gained}%` : ''}.
					{/if}
				</span>
				<Icon name={showFound ? 'down' : 'chevron'} size={16} />
			</button>
			{#if showFound}
				<div class="found">
					{#each s.items as i (i.id)}
						<a class="found-item" href={to.item(i.id)}><Picture item={i} size={22} />{i.name}</a>
					{/each}
				</div>
			{/if}
		</section>
	{/if}

	{#each missed as m (m.source.id)}
		<FollowUps source={m.source} items={m.items} title={`After ${m.source.name}: did you also get…?`} />
	{/each}

	{#if unlock}
		<section class="card unlock" aria-label="New paths">
			<div class="row">
				<span class="spark"><Icon name="sparkle" size={22} /></span>
				<div class="grow">
					<strong>{unlock.item.name} opened new paths</strong>
					<div class="small muted">
						{unlock.opened.length} {tracked ? 'tracked ' : ''}thing{unlock.opened.length > 1 ? 's are' : ' is'} now in reach{unlockAreas.some(([a]) => a === areaId) ? `, ${unlockAreas.find(([a]) => a === areaId)![1]} of them here` : ''}.
					</div>
				</div>
				<button class="close" aria-label="Hide new paths" onclick={() => app.dismissFollowUp(unlock.item.id, `paths@${unlock.at}`)}><Icon name="x" size={18} /></button>
			</div>
			<div class="chips wrap">
				{#each unlockAreas.slice(0, 5) as [a, n] (a)}
					<button class="chip" aria-pressed={a === areaId} aria-label={a === areaId ? `${areaLabel(a)}: ${n}, you are here` : `Go to ${areaLabel(a)}: ${n}`} onclick={() => app.setHere(a)}>
						{#if a === areaId}<Icon name="pin" size={15} />{:else}<Icon name="chevron" size={15} />{/if}{areaLabel(a)} · {n}
					</button>
				{/each}
				{#if unlockAreas.length > 5}<span class="tiny muted more-areas">+{unlockAreas.length - 5} more areas</span>{/if}
			</div>
			<div class="tiny faint">Tap an area to see what is in reach there.</div>
		</section>
	{/if}

	{#if view.pnrs.length || view.choices.length || globalWarns.length}
		<div class="section-title"><span>Heads-up</span></div>
		<div class="list">
			{#each view.pnrs as x (x.id)}<WarningCard pnr={x} />{/each}
			{#each view.choices as c (c.id)}<WarningCard choice={c} />{/each}
			{#each globalWarns as w (w.pnr?.id ?? w.choice?.id)}<WarningCard pnr={w.pnr} choice={w.choice} />{/each}
		</div>
	{/if}

	{#if ready.length}
		<section class="card ready-card" aria-label="Looks earned">
			<div class="row">
				<span class="spark"><Icon name="trophy" size={22} /></span>
				<span class="grow"><strong>Looks earned</strong><br /><span class="small muted">The app cannot read your save: confirm what the game gave you.</span></span>
			</div>
			<div class="list">
				{#each ready.slice(0, 4) as { a } (a.id)}
					<div class="link-row">
						<a class="grow" href={to.achievement(a.id)}>{achievementName(a, 0, p)}<span class="tiny muted" style="display:block">{a.group}</span></a>
						<button class="chip" onclick={() => app.setAchievement(a.id, true, a.name)}><Icon name="check" size={16} />Confirm</button>
					</div>
				{/each}
			</div>
			{#if ready.length > 4}<a class="small" href={to.tracker()}>{ready.length - 4} more in the Tracker</a>{/if}
		</section>
	{/if}

	{#if tracking}
		<TrackScope />
	{:else}
		<a class="card track-cta" href={to.tracker()}>
			<Icon name="grid" />
			<span class="grow small"><strong>Only care about some things?</strong> Pick what to track (e.g. bosses and charms) and Here shows just that.</span>
			<Icon name="chevron" size={18} />
		</a>
	{/if}

	<div class="section-title"><span>In reach here</span><span class="tiny">{view.reachable.length}</span></div>
	{#if view.reachable.length}
		<div class="stack">
			{#each more ? view.reachable : view.reachable.slice(0, SHOW) as r (r.item.id)}
				<HintCard item={r.item} status={r.status} reasons={r.reasons} />
			{/each}
		</div>
		{#if view.reachable.length > SHOW}
			<button class="btn block" onclick={() => (more = !more)}>{more ? 'Show fewer' : `Show ${view.reachable.length - SHOW} more`}</button>
		{/if}
	{:else}
		<div class="card empty">
			{left ? `Nothing ${tracked ? 'you track ' : ''}is in reach here right now.` : `You have done everything ${tracked ? 'you track ' : ''}here.`}
			{#if next.length}<br />Try one of the areas below.{/if}
		</div>
	{/if}

	{#if view.maybe.length}
		<button class="row group-head" onclick={() => (openMaybe = !openMaybe)} aria-expanded={openMaybe}>
			<span class="grow">Maybe reachable here</span><span class="badge">{view.maybe.length}</span><Icon name={openMaybe ? 'down' : 'chevron'} size={16} />
		</button>
		{#if openMaybe}
			<div class="stack">{#each view.maybe as r (r.item.id)}<HintCard item={r.item} status={r.status} />{/each}</div>
		{/if}
	{/if}

	{#if view.later.length}
		<button class="row group-head" onclick={() => (openLater = !openLater)} aria-expanded={openLater}>
			<span class="grow">Come back later</span><span class="badge">{view.later.length}</span><Icon name={openLater ? 'down' : 'chevron'} size={16} />
		</button>
		{#if openLater}
			<div class="stack">{#each view.later as r (r.item.id)}<HintCard item={r.item} status={r.status} />{/each}</div>
		{/if}
	{/if}

	{#if next.length}
		<div class="section-title"><span>Where next</span><span class="tiny">most in reach</span></div>
		<div class="list">
			{#each next as a (a.area.id)}
				<button class="link-row" onclick={() => app.setHere(a.area.id)}>
					<Icon name="compass" size={20} />
					<span class="grow">{areaKnown(a.area, 0, p) ? a.area.name : 'Undiscovered area'}</span>
					<span class="badge">{a.reachable} in reach</span>
				</button>
			{/each}
		</div>
	{/if}

	{#if elsewhere.length}
		<div class="section-title"><span>Worth a trip</span><span class="tiny">elsewhere</span></div>
		<div class="stack">
			{#each elsewhere as s (s.item.id)}
				<HintCard item={s.item} status={s.status} reasons={s.reasons} showArea />
			{/each}
		</div>
	{/if}

	{#if !app.durable}
		<div class="card small warn-card"><Icon name="warning" size={18} /> This browser is not saving data permanently (private mode?). Export a backup under More → Backup.</div>
	{/if}
</main>

<AreaPicker bind:open={picker} focus={tracked} />

<style>
	.banner,
	.track-cta {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--text);
		border-color: color-mix(in srgb, var(--accent) 40%, var(--line));
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.where {
		display: flex;
		flex-direction: column;
		gap: 10px;
		background:
			radial-gradient(120% 140% at 0% 0%, color-mix(in srgb, var(--accent) 12%, transparent), transparent 60%),
			var(--surface);
	}
	.where p {
		margin: 0;
	}
	.pin {
		color: var(--accent-strong);
		display: grid;
		filter: drop-shadow(0 0 8px color-mix(in srgb, var(--accent) 50%, transparent));
	}
	.area-name {
		font-size: 1.45rem;
		line-height: 1.15;
	}
	.prog .bar {
		height: 8px;
	}
	.toggles {
		flex-wrap: wrap;
		gap: 8px;
	}
	.small-chip {
		align-self: flex-start;
		min-height: 30px;
		font-size: 0.78rem;
	}
	.session {
		padding: 4px 14px;
	}
	.sess-head {
		width: 100%;
		min-height: 48px;
		text-align: left;
		font-size: 0.9rem;
		color: var(--text);
	}
	.found {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		padding: 2px 0 12px;
	}
	.found-item {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 0.8rem;
		padding: 3px 10px 3px 4px;
		border-radius: 99px;
		background: var(--surface-2);
		color: var(--text);
	}
	.unlock {
		display: flex;
		flex-direction: column;
		gap: 10px;
		border-color: color-mix(in srgb, var(--gold) 45%, var(--line));
		background:
			radial-gradient(100% 120% at 0% 0%, color-mix(in srgb, var(--gold) 12%, transparent), transparent 60%),
			var(--surface);
	}
	.ready-card {
		display: flex;
		flex-direction: column;
		gap: 10px;
		border-color: color-mix(in srgb, var(--gold) 45%, var(--line));
	}
	.ready-card .link-row a {
		color: var(--text);
	}
	.unlock .close {
		width: var(--tap);
		height: var(--tap);
		display: grid;
		place-items: center;
		margin: -10px -10px 0 0;
		align-self: flex-start;
		color: var(--muted);
	}
	.unlock .chip :global(svg) {
		flex: 0 0 auto;
	}
	.spark {
		color: var(--gold);
		display: grid;
	}
	.chips.wrap {
		flex-wrap: wrap;
		padding: 0;
	}
	.more-areas {
		align-self: center;
	}
	.group-head {
		width: 100%;
		min-height: 48px;
		padding: 0 14px;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
		text-align: left;
		font-weight: 550;
	}
	.warn-card {
		display: flex;
		gap: 8px;
		color: var(--warn);
	}
</style>
