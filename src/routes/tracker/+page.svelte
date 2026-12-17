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
	import Progress from '#lib/ui/Progress.svelte';
	import SpoilerToggle from '#lib/ui/SpoilerToggle.svelte';
	import HintCard from '#lib/ui/HintCard.svelte';
	import AchievementCard from '#lib/ui/AchievementCard.svelte';
	import { achievementPicture } from '#lib/ui/art.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Picture from '#lib/ui/Picture.svelte';
	import Icon from '#lib/ui/Icon.svelte';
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
	<section class="card goals" aria-label="Goals">
		<a href={to.completion()}><Progress value={comp.percent} max={112} size={78} label="Completion" sub="of 112%" /></a>
		<a href={to.achievements()}><Progress value={ach.unlocked} max={ach.total} size={78} label="Achievements" sub="of 63" /></a>
		<a href={to.everything()}><Progress value={every.total ? Math.floor((every.done / every.total) * 100) : 0} max={100} size={78} label="Everything" sub="%" /></a>
	</section>
	<p class="muted small center">
		{comp.percent >= 112 ? '112% reached. Pure Completion also needs you to finish the game afterwards.' : `${112 - comp.percent}% to go for 112%.`}
	</p>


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
		<section class="summary" aria-label="Tracked categories">
			{#each sections as s (s.cat.id)}
				<a class="stat" href={`#cat-${s.cat.id}`}>
					<span class="stat-top"><Icon name={catIcon(s.cat.id)} size={18} /><span class="stat-name">{categoryName(s.cat.id, spoil.level, p)}</span></span>
					<span class="stat-num">{s.t.done}<span class="faint">/{s.t.total}</span></span>
					<span class="bar"><span style:width="{s.t.total ? (s.t.done / s.t.total) * 100 : 0}%"></span></span>
				</a>
			{/each}
			{#if achSection}
				<a class="stat" href="#cat-achievements">
					<span class="stat-top"><Icon name="trophy" size={18} /><span class="stat-name">Achievements</span></span>
					<span class="stat-num">{achSection.done}<span class="faint">/{achSection.total}</span></span>
					<span class="bar"><span style:width="{(achSection.done / achSection.total) * 100}%"></span></span>
				</a>
			{/if}
		</section>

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
								<span class="pic"><Picture item={t.item} size={44} /></span>
								{#if lvl >= m}<span class="tick"><Icon name="check" size={12} /></span>{:else if m > 1 && lvl > 0}<span class="lv">{lvl}/{m}</span>{/if}
								{#if t.status === 'locked'}<span class="lock"><Icon name="lock" size={12} /></span>{/if}
								{#if t.item.charm && known}<span class="num">{t.item.charm.number}</span>{/if}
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
								<span class="pic">{#if pic}<img src={pic} alt="" width="44" height="44" />{:else}<Icon name="trophy" size={30} />{/if}</span>
								{#if t.status === 'unlocked'}<span class="tick gold"><Icon name="check" size={12} /></span>
								{:else if t.status === 'ready'}<span class="tick ready">!</span>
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
		gap: 8px;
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
	.preset[aria-pressed='true'] {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 12%, var(--surface));
	}
	.icons {
		display: flex;
		gap: 6px;
		color: var(--accent);
		margin-bottom: 2px;
	}
	.cats {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.goals {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 6px;
		justify-items: center;
		color: var(--text);
	}
	.goals a {
		color: inherit;
	}
	.center {
		text-align: center;
		margin: -4px 0 0;
	}
	.summary {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 8px;
	}
	.stat {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 10px 12px;
		border-radius: var(--radius-sm);
		background: var(--surface);
		border: 1px solid var(--line);
		color: var(--text);
	}
	.stat-top {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--muted);
		font-size: 0.78rem;
		min-width: 0;
	}
	.stat-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.stat-num {
		font-size: 1.35rem;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}
	.stat-num .faint {
		font-size: 0.85rem;
		font-weight: 500;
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
		gap: 4px;
		padding: 8px 4px 6px;
		border-radius: 12px;
		background: var(--surface);
		border: 1px solid var(--line);
		min-height: 92px;
	}
	.pic {
		width: 48px;
		height: 48px;
		display: grid;
		place-items: center;
		color: var(--accent);
		transition: filter 0.2s;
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
	/* Not yet got: dimmed, so the collection "lights up" as you play. */
	.tile:not(.full) .pic {
		filter: grayscale(0.85) brightness(0.7);
	}
	.tile.available:not(.full),
	.tile.partial:not(.full) {
		border-color: color-mix(in srgb, var(--accent) 35%, var(--line));
	}
	.tile.available:not(.full) .pic,
	.tile.partial:not(.full) .pic {
		filter: grayscale(0.4) brightness(0.9);
	}
	.tile.locked .pic {
		filter: grayscale(1) brightness(0.45);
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
		border-color: color-mix(in srgb, var(--done) 50%, var(--line));
		background: radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--done) 14%, var(--surface)), var(--surface) 70%);
	}
	.tile.full .label {
		color: var(--text);
	}
	.tile.hidden .label {
		color: var(--faint);
	}
	.tick,
	.lock,
	.lv,
	.num {
		position: absolute;
		font-size: 0.62rem;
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
		color: #06140e;
	}
	.lock {
		top: 6px;
		right: 6px;
		color: var(--faint);
	}
	.lv {
		top: 5px;
		right: 5px;
		padding: 1px 5px;
		border-radius: 99px;
		background: var(--accent);
		color: #0b0f17;
	}
	.num {
		top: 5px;
		left: 7px;
		color: var(--faint);
	}
	.group-name {
		margin: 10px 2px 6px;
		color: var(--faint);
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}
	.tile.ach .pic {
		color: var(--faint);
	}
	/* Achievements stay dark until confirmed, so the trophy wall fills in as you confirm. */
	.tile.ach:not(.full):not(.ready) .pic {
		filter: grayscale(0.9) brightness(0.55);
	}
	.tile.ach.full .pic {
		color: var(--gold);
	}
	.tile.ach.full {
		border-color: color-mix(in srgb, var(--gold) 55%, var(--line));
		background: radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--gold) 14%, var(--surface)), var(--surface) 70%);
	}
	.tile.ready {
		border-color: color-mix(in srgb, var(--gold) 70%, var(--line));
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--gold) 30%, transparent), 0 0 14px color-mix(in srgb, var(--gold) 20%, transparent);
	}
	.tile.ready .pic {
		filter: none;
	}
	.tile.separate-run {
		opacity: 0.55;
	}
	.tick.gold {
		background: var(--gold);
		color: #1b1406;
	}
	.tick.ready {
		background: var(--gold);
		color: #1b1406;
		font-size: 0.72rem;
	}
	.mini {
		position: absolute;
		left: 10px;
		right: 10px;
		bottom: 4px;
		height: 3px;
		border-radius: 3px;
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
