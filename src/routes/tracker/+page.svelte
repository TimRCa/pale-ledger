<script lang="ts">
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { CATEGORIES, CATEGORY_BY_ID, AREA_BY_ID, ITEM_BY_ID, ACHIEVEMENT_BY_ID } from '#lib/data/index.ts';
	import type { AchievementDef, CategoryId, ItemDef } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { maxLevel } from '#lib/logic/progress.ts';
	import { completion, achievementSummary, everything, itemStatus, tally, matchesFilter, achievementProgress, ACHIEVEMENT_STATUS_LABEL, type ItemStatus, type AchievementStatus } from '#lib/logic/evaluate.ts';
	import { displayName, itemKnown, achievementName, achievementKnown, achievementVeiled, categoryName, categoryKnown, categoryOf } from '#lib/logic/guide.ts';
	import { PRESETS, categoryOrder, trackerItems, currentArea, areaKnown, achievementItems, type Preset } from '#lib/logic/companion.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import HintCard from '#lib/ui/HintCard.svelte';
	import AchievementCard from '#lib/ui/AchievementCard.svelte';
	import { achievementPicture } from '#lib/ui/art.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Silhouette from '#lib/ui/Silhouette.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Pips from '#lib/ui/Pips.svelte';
	import { to } from '#lib/ui/nav.ts';

	type Filter = 'all' | 'missing' | 'available';
	const FILTERS: { id: Filter; label: string }[] = [
		{ id: 'all', label: 'All' },
		{ id: 'missing', label: 'Missing' },
		{ id: 'available', label: 'In reach' }
	];

	let editing = $state(false);
	let filter = $state<Filter>('all');
	let onlyHere = $state(false);
	let openId = $state<string | null>(null);
	let openAch = $state<string | null>(null);
	let sheetOpen = $state(false);

	// Back to the Tracker keeps its filter (never the spoiler level, see +layout); the sheet stays closed.
	export const snapshot = {
		capture: () => ({ filter, onlyHere }),
		restore: (v: { filter: Filter; onlyHere: boolean }) => {
			filter = v.filter;
			onlyHere = v.onlyHere;
		}
	};

	const p = $derived(app.profile);
	const focus = $derived(categoryOrder(app.settings.focus));
	const trackAch = $derived(app.settings.trackAchievements);
	const choosing = $derived(editing || (focus.length === 0 && !trackAch));
	const comp = $derived(completion(p));
	const ach = $derived(achievementSummary(p));
	const every = $derived(everything(p));
	const here = $derived(AREA_BY_ID.get(currentArea(p))!);
	const hereName = $derived(areaKnown(here, spoil.level, p) ? here.name : 'this area');

	const sections = $derived(
		focus.map((c) => {
			const all = trackerItems(c);
			const tiles = all
				.filter((i) => !onlyHere || i.area === here.id || i.extraAreas?.includes(here.id))
				.map((item) => ({ item, status: itemStatus(p, item) }))
				.filter((t) => matchesFilter(t.status, filter));
			return { cat: CATEGORY_BY_ID.get(c)!, tiles, t: tally(p, all.filter((i) => itemStatus(p, i) !== 'excluded')) };
		})
	);
	/** Achievement tiles, grouped as in the game's list. */
	const achSection = $derived.by(() => {
		if (!trackAch) return undefined;
		const tiles = ach.list
			.filter(({ a }) => !onlyHere || achievementItems(a).some((i) => i.area === here.id || i.extraAreas?.includes(here.id)))
			.filter(({ status }) => achMatches(status, filter));
		const groupOf = (a: AchievementDef) => (achievementVeiled(a, spoil.level, p) ? 'Hidden for now' : a.group);
		const groups = [...new Set(tiles.map((t) => groupOf(t.a)))].map((g) => ({ group: g, tiles: tiles.filter((t) => groupOf(t.a) === g) }));
		return { groups, count: tiles.length, done: ach.unlocked, total: ach.total };
	});
	const goals = $derived([
		{
			label: 'Completion',
			href: to.completion(),
			value: `${comp.percent}%`,
			of: 'of 112%',
			frac: comp.percent / 112,
			note: comp.percent >= 112 ? '112% reached. Pure Completion also needs you to finish the game afterwards.' : `${112 - comp.percent}% to go for 112%.`
		},
		{ label: 'Achievements', href: to.achievements(), value: `${ach.unlocked}`, of: `of ${ach.total}`, frac: ach.total ? ach.unlocked / ach.total : 0, note: '' },
		{ label: 'Everything', href: to.everything(), value: `${every.total ? Math.floor((every.done / every.total) * 100) : 0}%`, of: 'of everything', frac: every.total ? every.done / every.total : 0, note: '' }
	]);
	const shown = $derived(sections.reduce((s, x) => s + x.tiles.length, 0) + (achSection?.count ?? 0));
	const openItem = $derived(openId ? ITEM_BY_ID.get(openId) : undefined);
	const openAchievement = $derived(openAch ? ACHIEVEMENT_BY_ID.get(openAch) : undefined);

	function achMatches(s: AchievementStatus, f: Filter) {
		if (f === 'missing') return s !== 'unlocked';
		if (f === 'available') return s === 'ready' || s === 'available';
		return true;
	}

	/** Quests are tracked by default: a fresh choice starts with them. */
	const withQuests = (cats: CategoryId[]): CategoryId[] => (cats.includes('quest') ? cats : [...cats, 'quest']);
	function setFocus(cats: CategoryId[], achievements = trackAch) {
		// Stay in the chooser until the player confirms, even on the very first pick.
		editing = true;
		app.updateSettings({ focus: categoryOrder(cats), trackAchievements: achievements, questsAdded: true });
	}
	const pickPreset = (pr: Preset) => setFocus(withQuests(pr.categories), !!pr.achievements);
	function toggleCat(c: CategoryId) {
		if (focus.includes(c)) setFocus(focus.filter((x) => x !== c));
		else setFocus(focus.length || trackAch ? [...focus, c] : withQuests([c]));
	}
	/** A preset counts as chosen with or without the quests added to it. */
	const samePreset = (pr: Preset) => {
		const rest = focus.filter((c) => c !== 'quest' || pr.categories.includes('quest'));
		return !!pr.achievements === trackAch && pr.categories.length === rest.length && pr.categories.every((c) => rest.includes(c));
	};
	const chosen = $derived(focus.length + (trackAch ? 1 : 0));
	/** Categories still unnamed at the page's spoiler level. */
	const unnamed = $derived(CATEGORIES.filter((c) => !categoryKnown(c.id, p, spoil.level)).length);
	function open(item: ItemDef) {
		openId = item.id;
		openAch = null;
		sheetOpen = true;
	}
	function openA(a: AchievementDef) {
		openAch = a.id;
		openId = null;
		sheetOpen = true;
	}
	const achKnown = (a: AchievementDef) => achievementKnown(a, spoil.level, p);
	const achPic = (a: AchievementDef) => {
		const first = achievementItems(a)[0];
		return achievementPicture(a, achKnown(a) && (!first || itemKnown(first, spoil.level, p)));
	};
	const catIcon = (c: CategoryId) => (categoryKnown(c, p, spoil.level) ? CATEGORY_BY_ID.get(c)!.icon : 'unknown');
	const tileLabel = (item: ItemDef, s: ItemStatus) => {
		const name = displayName(item, spoil.level, p);
		const lvl = app.level(item.id);
		const m = maxLevel(item);
		return `${name}: ${m > 1 ? `level ${lvl} of ${m}` : lvl ? 'done' : s === 'locked' ? 'needs more' : s === 'excluded' || s === 'missed' ? 'not possible on this save' : 'not done'}`;
	};
</script>

<TopBar title="Tracker" />

<main class="page stack">
	<!-- The three goals as a ruled list: what you have, against what there is. -->
	<section class="list goals" aria-label="Goals">
		{#each goals as g (g.label)}
			<a class="goal" href={g.href}>
				<span class="g-name">{g.label}{#if g.note}<span class="g-note small muted">{g.note}</span>{/if}</span>
				<span class="g-val">{g.value}<span class="faint">&nbsp;{g.of}</span></span>
				<Icon name="chevron" size={16} />
				<span class="bar"><span style:width="{Math.min(g.frac, 1) * 100}%"></span></span>
			</a>
		{/each}
	</section>

	{#if choosing}
		<section class="stack" aria-label="Choose what to track">
			<div>
				<h2>What do you want to track?</h2>
				<p class="small muted">Pick a set, or your own mix of categories. Here and this page then show just that, along with NPC quests. You can change it any time.</p>
			</div>
			<div class="presets">
				{#each PRESETS.filter((pr) => !pr.categories.length || pr.categories.some((c) => categoryKnown(c, p, spoil.level))) as pr (pr.id)}
					<button class="preset" aria-pressed={samePreset(pr)} onclick={() => pickPreset(pr)}>
						<span class="icons">{#if pr.achievements}<Icon name="trophy" size={18} />{/if}{#each pr.categories.filter((c) => categoryKnown(c, p, spoil.level)).slice(0, 4) as c (c)}<Icon name={CATEGORY_BY_ID.get(c)!.icon} size={18} />{/each}</span>
						<strong>{pr.name}</strong>
						<span class="tiny muted">{pr.description}</span>
					</button>
				{/each}
			</div>
			<div class="section-title"><span>Or pick categories</span><span>{chosen} chosen</span></div>
			<div class="row names-row">
				<SpoilerToggle bind:level={spoil.level} label="Names" max={1} />
				{#if unnamed}
					<span class="tiny faint">{unnamed} categor{unnamed > 1 ? 'ies' : 'y'} you have not come across yet stay unnamed. Pick Hint to name them here, or:</span>
					<button class="chip" onclick={() => (app.setLift({ categories: true }), app.notify('Categories are named on this save. Change it under More → Spoiler protection.'))}><Icon name="eye" size={14} />Always name categories</button>
				{:else}
					<span class="tiny faint">Every category is named.</span>
				{/if}
			</div>
			<div class="cats" role="group" aria-label="Categories to track">
				<button class="chip" aria-pressed={trackAch} onclick={() => setFocus(focus, !trackAch)}><Icon name="trophy" size={16} />Achievements</button>
				{#each CATEGORIES as c (c.id)}
					<button class="chip" aria-pressed={focus.includes(c.id)} onclick={() => toggleCat(c.id)}><Icon name={catIcon(c.id)} size={16} />{categoryName(c.id, spoil.level, p)}</button>
				{/each}
			</div>
			{#if chosen}
				<button class="btn primary block" onclick={() => ((editing = false), scrollTo({ top: 0 }))}><Icon name="check" />Track {chosen} categor{chosen > 1 ? 'ies' : 'y'}</button>
			{/if}
		</section>
	{:else}
		<nav class="chips jump" aria-label="Tracked categories">
			{#each sections as s (s.cat.id)}
				<a class="chip" href={`#cat-${s.cat.id}`}><Icon name={catIcon(s.cat.id)} size={16} />{categoryName(s.cat.id, spoil.level, p)}<span class="n">{s.t.done}/{s.t.total}</span></a>
			{/each}
			{#if achSection}
				<a class="chip" href="#cat-achievements"><Icon name="trophy" size={16} />Achievements<span class="n">{achSection.done}/{achSection.total}</span></a>
			{/if}
		</nav>

		<div class="controls">
			<div class="chips" role="group" aria-label="Filter">
				{#each FILTERS as f (f.id)}<button class="chip" aria-pressed={filter === f.id} onclick={() => (filter = f.id)}>{f.label}</button>{/each}
				<button class="chip" aria-pressed={onlyHere} onclick={() => (onlyHere = !onlyHere)}><Icon name="pin" size={16} />Only {hereName}</button>
				<button class="chip" onclick={() => (editing = true)}><Icon name="sliders" size={16} />Change</button>
			</div>
			<SpoilerToggle bind:level={spoil.level} label="Names" />
		</div>

		{#if shown === 0}
			<div class="card empty">Nothing tracked matches this filter{onlyHere ? ` in ${hereName}` : ''}.</div>
		{/if}

		{#each sections as s (s.cat.id)}
			{#if s.tiles.length}
				<section id={`cat-${s.cat.id}`} class="cat" aria-label={categoryName(s.cat.id, spoil.level, p)}>
					<div class="section-title"><span>{categoryName(s.cat.id, spoil.level, p)}</span><span>{s.t.done}/{s.t.total}</span></div>
					<div class="tiles">
						{#each s.tiles as t (t.item.id)}
							{@const lvl = app.level(t.item.id)}
							{@const m = maxLevel(t.item)}
							{@const known = itemKnown(t.item, spoil.level, p)}
							<button
								class="tile {t.status}"
								class:full={lvl >= m}
								class:hidden={!known}
								aria-label={tileLabel(t.item, t.status)}
								onclick={() => open(t.item)}
							>
								<Silhouette item={t.item} size={52} {known} found={lvl > 0} lit={lvl >= m} />
								{#if lvl >= m}<span class="tick"><Icon name="check" size={12} /></span>{:else if m > 1 && lvl > 0}<span class="lv"><Pips level={lvl} max={m} /></span>{/if}
								{#if t.status === 'locked'}<span class="lock"><Icon name="lock" size={12} /></span>{/if}
								<span class="label">{known ? t.item.name : '?'}</span>
							</button>
						{/each}
					</div>
				</section>
			{/if}
		{/each}

		{#if achSection?.count}
			<section id="cat-achievements" class="cat" aria-label="Achievements">
				<div class="section-title"><span>Achievements</span><span>{achSection.done}/{achSection.total}</span></div>
				{#each achSection.groups as g (g.group)}
					<div class="group-name tiny">{g.group}</div>
					<div class="tiles">
						{#each g.tiles as t (t.a.id)}
							{@const known = achKnown(t.a)}
							{@const pic = achPic(t.a)}
							{@const prog = t.status === 'unlocked' ? undefined : achievementProgress(t.a, p)}
							<button
								class="tile ach {t.status}"
								class:full={t.status === 'unlocked'}
								class:hidden={!known}
								aria-label={`${achievementName(t.a, spoil.level, p)}: ${ACHIEVEMENT_STATUS_LABEL[t.status].toLowerCase()}`}
								onclick={() => openA(t.a)}
							>
								<Silhouette src={pic} icon="trophy" size={52} known={!!pic} found={t.status === 'unlocked' || t.status === 'ready'} earned={t.status === 'unlocked'} />
								{#if t.status === 'unlocked'}<span class="tick gold"><Icon name="check" size={12} /></span>
								{:else if t.status === 'ready'}<span class="tick ready" title="Looks earned"><Icon name="trophy" size={11} /></span>
								{:else if t.status === 'locked'}<span class="lock"><Icon name="lock" size={12} /></span>
								{:else if t.status === 'separate-run'}<span class="lock" title="Needs another save"><Icon name="user" size={12} /></span>{/if}
								<span class="label">{known ? t.a.name : '?'}</span>
								{#if prog && prog.done > 0}<span class="mini"><span style:width="{(prog.done / prog.total) * 100}%"></span></span>{/if}
							</button>
						{/each}
					</div>
				{/each}
			</section>
		{/if}
	{/if}
</main>

<Sheet bind:open={sheetOpen} title={openItem ? (categoryOf(openItem, spoil.level, p) ?? 'Something undiscovered') : openAchievement ? 'Achievement' : ''}>
	{#if openItem}
		<HintCard item={openItem} flat showArea />
		<a class="btn block details" href={to.item(openItem.id)}>All details<Icon name="chevron" size={16} /></a>
	{:else if openAchievement}
		<AchievementCard a={openAchievement} flat />
		<a class="btn block details" href={to.achievement(openAchievement.id)}>All details<Icon name="chevron" size={16} /></a>
	{/if}
</Sheet>

<style>
	h2 {
		font-size: 1.15rem;
	}
	.names-row {
		flex-wrap: wrap;
		gap: 12px 8px;
	}
	.presets {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 10px;
	}
	.preset {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 4px;
		text-align: left;
		padding: 12px;
		border-radius: var(--radius);
		background: var(--surface);
		border: 1px solid var(--line);
	}
	@media (hover: hover) and (pointer: fine) {
		.preset:hover {
			border-color: var(--locked);
		}
	}
	/* A chosen set is an essence hairline, like a pressed chip. */
	.preset[aria-pressed='true'] {
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line-2));
		background: color-mix(in srgb, var(--essence) 7%, var(--surface));
	}
	.icons {
		display: flex;
		gap: 6px;
		color: var(--muted);
		margin-bottom: 2px;
	}
	.preset[aria-pressed='true'] .icons {
		color: var(--essence);
	}
	.cats {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 8px;
	}
	.goal {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto;
		align-items: center;
		column-gap: 10px;
		row-gap: 8px;
		min-height: 56px;
		padding: 12px 14px;
		color: var(--text);
	}
	.goal:active {
		background: var(--surface-2);
	}
	.goal :global(svg) {
		color: var(--faint);
	}
	.g-name {
		display: flex;
		flex-direction: column;
		gap: 2px;
		font-weight: 600;
	}
	.g-note {
		font-weight: 400;
	}
	.g-val {
		font-weight: 650;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.g-val .faint {
		font-size: 0.85rem;
		font-weight: 500;
	}
	.goal .bar {
		grid-column: 1 / -1;
	}
	.jump {
		padding-top: 4px;
	}
	.jump .n {
		color: var(--faint);
		font-variant-numeric: tabular-nums;
	}
	.controls {
		position: sticky;
		top: calc(var(--top-h) + var(--safe-t));
		z-index: 5;
		background: color-mix(in srgb, var(--bg) 92%, transparent);
		backdrop-filter: blur(8px);
		margin: 0 -14px;
		padding: 8px 14px 6px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.cat {
		scroll-margin-top: calc(var(--top-h) + var(--safe-t) + 110px);
	}
	/* A page of the Hunter's Journal: every thing a plate, found ones lit. */
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
		gap: 8px;
	}
	.tile {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 10px 4px 8px;
		border-radius: var(--radius-sm);
		background: var(--surface);
		border: 1px solid var(--line);
		min-height: 100px;
	}
	@media (hover: hover) and (pointer: fine) {
		.tile:hover {
			border-color: var(--locked);
		}
	}
	.label {
		font-size: 0.68rem;
		line-height: 1.15;
		color: var(--muted);
		text-align: center;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
		max-width: 100%;
	}
	/* In reach: a lavender hairline shows the way (wayfinding, not light). */
	.tile.available:not(.full),
	.tile.partial:not(.full) {
		border-color: color-mix(in srgb, var(--accent) 35%, var(--line));
	}
	/* Needs more first: the plate recedes a step, its shadow still readable. */
	.tile.locked :global(.plate) {
		opacity: 0.72;
	}
	.tile.excluded,
	.tile.missed {
		opacity: 0.35;
	}
	.tile.excluded .label,
	.tile.missed .label {
		text-decoration: line-through;
	}
	.tile.full {
		border-color: color-mix(in srgb, var(--essence) 28%, var(--line));
	}
	.tile.full .label {
		color: var(--text);
	}
	.tile.hidden .label {
		color: var(--faint);
	}
	.tick,
	.lock,
	.lv {
		position: absolute;
		font-size: 0.72rem;
		font-weight: 700;
	}
	.tick {
		top: 5px;
		right: 5px;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--done);
		color: var(--on-light);
	}
	.lock {
		top: 6px;
		right: 6px;
		color: var(--faint);
	}
	.lv {
		top: 5px;
		right: 5px;
		display: grid;
		padding: 5px 6px;
		border-radius: 99px;
		background: var(--surface-3);
	}
	.group-name {
		margin: 10px 2px 6px;
		color: var(--faint);
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}
	/* Achievements: pale gold only for what you have, or what the game already gave you. */
	.tile.ach.full {
		border-color: color-mix(in srgb, var(--gold) 40%, var(--line));
	}
	.tile.ready {
		border-color: color-mix(in srgb, var(--gold) 60%, var(--line));
	}
	.tile.separate-run {
		opacity: 0.55;
	}
	.tick.gold,
	.tick.ready {
		background: var(--gold);
		color: var(--on-gold);
	}
	.mini {
		position: absolute;
		left: 10px;
		right: 10px;
		bottom: 4px;
		height: 3px;
		border-radius: 999px;
		background: var(--surface-3);
		overflow: hidden;
	}
	.mini > span {
		display: block;
		height: 100%;
		background: var(--accent);
	}
	.details {
		margin-top: 12px;
	}
</style>
