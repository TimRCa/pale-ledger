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
	import { revealKey } from '#lib/logic/guide.ts';
	import AchievementCard from '#lib/ui/AchievementCard.svelte';
	import QuickFind from '#lib/ui/QuickFind.svelte';
	import ProtectionQuestion from '#lib/ui/ProtectionQuestion.svelte';
	import { PROTECTIONS, suggestedProtection } from '#lib/logic/progress.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import HintCard from '#lib/ui/HintCard.svelte';
	import Silhouette from '#lib/ui/Silhouette.svelte';
	import { itemKnown } from '#lib/logic/guide.ts';
	import AreaPicker from '#lib/ui/AreaPicker.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { wake } from '#lib/ui/wake.svelte.ts';
	import { to } from '#lib/ui/nav.ts';

	const WAITING = 4;
	let picker = $state(false);
	let more = $state(false);
	// The thing in reach that is offered: the most worthwhile one, or one the player brought forward.
	let chosen = $state<string | undefined>(undefined);
	let openMaybe = $state(false);
	let openLater = $state(false);
	// Everything beyond this place waits folded under Further.
	let further = $state(false);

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
	const offered = $derived(view.reachable.find((r) => r.item.id === chosen) ?? view.reachable[0]);
	const waiting = $derived(view.reachable.filter((r) => r !== offered));
	const areaLabel = (id: AreaId) => {
		const a = AREA_BY_ID.get(id)!;
		return areaKnown(a, 0, p) ? a.name : 'Undiscovered area';
	};
	// With nothing to offer here, what lies further is the answer, so it opens by itself.
	const furtherOpen = $derived(further || !offered);
	const furtherNote = $derived(
		[next[0] && `most in reach: ${areaLabel(next[0].area.id)}`, view.maybe.length && `${view.maybe.length} maybe here`, view.later.length && `${view.later.length} for later`]
			.filter(Boolean)
			.join(' · ')
	);

	// A new area starts with a short list again.
	$effect.pre(() => {
		void areaId;
		more = openMaybe = openLater = further = false;
		chosen = undefined;
	});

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

	{#if p.lift && !p.setupDone && !p.log?.length}
		<div class="card banner setup">
			<a class="banner-link grow" href={to.setup()}>
				<Icon name="wand" />
				<span class="grow"><strong>Already playing?</strong><br /><span class="muted small">Quick setup marks what you already have in a few taps.</span></span>
				<Icon name="chevron" />
			</a>
			<button class="dismiss hit" aria-label="Hide Quick setup" title="Hide. Quick setup stays under More." onclick={() => app.updateProfile(p.id, { setupDone: true })}><Icon name="x" size={18} /></button>
		</div>
	{/if}

	<section class="where" aria-label="Where you are">
		<div class="row place">
			<h1 class="area-name dream-name grow">{areaName}</h1>
			<button class="btn" onclick={() => (picker = true)}>Change</button>
		</div>
		{#if !known}<button class="chip small-chip" onclick={() => app.setReveal(revealKey.area(view.area.id), 2)}><Icon name="eye" size={14} />Show area name</button>{/if}
	</section>

	<QuickFind />

	{#each missed as m (m.source.id)}
		<FollowUps source={m.source} items={m.items} title={`After ${m.source.name}: did you also get…?`} />
	{/each}

	{#if unlock}
		<section class="card unlock" aria-label="New paths">
			<div class="row">
				<span class="spark lit"><Icon name="sparkle" size={22} /></span>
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

	<section class="offer" aria-label="In reach here">
		{#if offered}
			{#key offered.item.id}
				<HintCard item={offered.item} status={offered.status} reasons={offered.reasons} feature />
			{/key}
			{#if waiting.length}
				<div class="waiting">
					{#each waiting.slice(0, WAITING) as r (r.item.id)}
						<button class="wait" onclick={() => (chosen = r.item.id)} aria-label={`Bring forward: ${displayName(r.item, 0, p)}`} title={displayName(r.item, 0, p)}>
							<Silhouette item={r.item} size={48} known={itemKnown(r.item, 0, p)} />
						</button>
					{/each}
					<span class="small muted grow">{waiting.length} more in reach</span>
					<button class="chip" aria-expanded={more} onclick={() => (more = !more)}>{more ? 'Fewer' : 'Show all'}</button>
				</div>
				{#if more}
					<div class="stack">
						{#each waiting as r (r.item.id)}
							<HintCard item={r.item} status={r.status} reasons={r.reasons} />
						{/each}
					</div>
				{/if}
			{/if}
		{:else}
			<div class="card empty">
				{left ? `Nothing ${tracked ? 'you track ' : ''}is in reach here right now.` : `You have done everything ${tracked ? 'you track ' : ''}here.`}
				{#if next.length}<br />Try one of the areas below.{/if}
			</div>
		{/if}
	</section>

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
			<div class="ready-list">
				{#each ready.slice(0, 4) as { a } (a.id)}
					<AchievementCard {a} flat badge={false} />
				{/each}
			</div>
			{#if ready.length > 4}<a class="small" href={to.tracker()}>{ready.length - 4} more in the Tracker</a>{/if}
		</section>
	{/if}

	{#if tracking}
		<TrackScope />
	{/if}

	<div class="row toggles" aria-label="While you play" role="group">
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

	{#if next.length || elsewhere.length || view.maybe.length || view.later.length}
		<button class="row further" aria-expanded={furtherOpen} onclick={() => (further = !furtherOpen)}>
			<span class="grow"><span class="further-label">Further</span>{#if furtherNote}<span class="small muted further-note">{furtherNote}</span>{/if}</span>
			<Icon name={furtherOpen ? 'down' : 'chevron'} size={16} />
		</button>
	{/if}

	{#if furtherOpen}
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
	{/if}

	{#if !app.durable}
		<div class="card small warn-card"><Icon name="warning" size={18} /> This browser is not saving data permanently (private mode?). Export a backup under More → Backup.</div>
	{/if}
</main>

<AreaPicker bind:open={picker} focus={tracked} />

<style>
	.banner {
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
	.banner.setup {
		gap: 4px;
		padding-right: 6px;
	}
	.banner-link {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: var(--tap);
		color: inherit;
		text-decoration: none;
	}
	.dismiss {
		flex: none;
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--muted);
		cursor: pointer;
	}
	@media (hover: hover) and (pointer: fine) {
		.dismiss:hover {
			background: color-mix(in srgb, var(--text) 8%, transparent);
		}
	}
	.where {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 6px 2px 2px;
	}
	.place {
		align-items: flex-end;
		gap: 12px;
	}
	.area-name {
		font-size: 2.1rem;
		line-height: 1.05;
		color: var(--accent-strong);
		text-wrap: balance;
	}
	.toggles {
		flex-wrap: wrap;
		gap: 12px 8px;
		padding-top: 4px;
	}
	.further {
		width: 100%;
		min-height: 52px;
		padding: 8px 4px;
		gap: 10px;
		border: 0;
		border-top: 1px solid var(--line);
		border-radius: 0;
		background: none;
		color: var(--text);
		text-align: left;
	}
	.further-label {
		display: block;
		font-family: var(--font-dream);
		font-size: 1.15rem;
		font-style: italic;
		color: var(--accent-strong);
	}
	.further-note {
		display: block;
	}
	.offer {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.waiting {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
		padding: 0 2px;
	}
	.wait {
		display: grid;
		border-radius: 50%;
	}
	@media (hover: hover) and (pointer: fine) {
		.wait:hover :global(.plate) {
			border-color: var(--locked);
		}
	}
	.wait:active {
		transform: scale(0.96);
	}
	.small-chip {
		align-self: flex-start;
		min-height: 30px;
		font-size: 0.78rem;
	}
	.unlock {
		display: flex;
		flex-direction: column;
		gap: 10px;
		/* What a mark opened: essence, the light of found things. Gold stays for what was earned. */
		border-color: color-mix(in srgb, var(--essence) 30%, var(--line-2));
		background:
			radial-gradient(100% 120% at 0% 0%, color-mix(in srgb, var(--essence) 8%, transparent), transparent 60%),
			var(--surface);
	}
	.ready-card {
		display: flex;
		flex-direction: column;
		gap: 10px;
		border-color: color-mix(in srgb, var(--gold) 45%, var(--line));
	}
	.ready-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.ready-list > :global(* + *) {
		border-top: 1px solid var(--line);
		padding-top: 12px;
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
	.spark.lit {
		color: var(--essence);
	}
	/* A wrapping chip row: nothing to scroll, so nothing may clip the hit areas, and 12px between lines. */
	.chips.wrap {
		flex-wrap: wrap;
		overflow: visible;
		row-gap: 12px;
		padding: 0;
		margin-top: 0;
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
