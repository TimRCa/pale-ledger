<script lang="ts">
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { page } from '$app/state';
	import { tick } from 'svelte';
	import { ITEM_BY_ID, AREA_BY_ID, CATEGORY_BY_ID, ACHIEVEMENTS, CHOICES, POINTS_OF_NO_RETURN, ITEMS_BY_CATEGORY, inGameOrder } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { maxLevel, type SpoilerLevel } from '#lib/logic/progress.ts';
	import { itemStatus, missingReqs, completionFor, DEPENDENTS, STATUS_LABEL, impliedBy } from '#lib/logic/evaluate.ts';
	import {
		displayName,
		itemKnown,
		knownWithoutAsking,
		canAskName,
		nameOnly,
		revealKey,
		categoryOf,
		categoryKnown,
		areaKnown,
		SOMETHING,
		guideText,
		markerUrl,
		itemWiki,
		wikiFileUrl,
		achievementName
	} from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Missing from '#lib/ui/Missing.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Silhouette from '#lib/ui/Silhouette.svelte';
	import ItemMap from '#lib/ui/ItemMap.svelte';
	import Loadout from '#lib/ui/Loadout.svelte';
	import FollowUps from '#lib/ui/FollowUps.svelte';
	import { hasLoadout } from '#lib/logic/loadout.ts';
	import Reveal from '#lib/ui/Reveal.svelte';
	import Ladder from '#lib/ui/Ladder.svelte';
	import GotIt from '#lib/ui/GotIt.svelte';
	import { whisperFragments } from '#lib/data/whispers.ts';
	import { itemPoints } from '#lib/ui/art.ts';
	import { to } from '#lib/ui/nav.ts';
	import { replace } from '#lib/ui/history.svelte.ts';

	/*
	 * A thing's own page, as an entry in the Hunter's Journal: its plate, name and kind; the mark;
	 * the Descent (where it is, then its whisper, hint and full guide, each opened on request and
	 * remembered for this save); then the ledger of what it needs, what it is tied to, links and
	 * notes; and the neighbouring entries, to turn the page.
	 */

	const item = $derived(ITEM_BY_ID.get(page.params.id ?? ''));
	const guideLevel = $derived(item ? app.reveal(item.id) : 0);
	const heard = $derived(item ? app.reveal(revealKey.whisper(item.id)) > 0 : false);
	function setLevel(l: SpoilerLevel) {
		if (!item) return;
		const deeper = l > guideLevel;
		app.setReveal(item.id, l);
		if (deeper) void follow();
	}
	const whisper = $derived({
		heard,
		hear: () => {
			if (!item) return;
			app.setReveal(revealKey.whisper(item.id), 1);
			void follow();
		}
	});

	/*
	 * Each step opens above the ladder, which pushes the next step down: on a small phone under the
	 * bottom nav. After a step opens, the page follows it so the ladder is back above the nav, but
	 * never so far that the step just opened starts above the top bar (reading it comes first).
	 */
	let descent = $state<HTMLElement>();
	async function follow() {
		await tick();
		const root = descent;
		const lit = root?.querySelectorAll<HTMLElement>('.node.lit');
		const opened = lit?.[lit.length - 1];
		const steps = root?.querySelector<HTMLElement>('.node.tip .steps');
		if (!opened || !steps) return;
		const top = (document.querySelector('header.top')?.getBoundingClientRect().bottom ?? 56) + 12;
		const bottom = (document.querySelector('nav[aria-label="Main"]')?.getBoundingClientRect().top ?? innerHeight) - 12;
		// The steps' 48px targets reach 4px past their 40px pills.
		const by = Math.min(steps.getBoundingClientRect().bottom + 4 - bottom, opened.getBoundingClientRect().top - top);
		if (by <= 0) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollBy({ top: by, behavior: still ? 'instant' : 'smooth' });
	}
	// Peeks for other things on this page (requirement names, achievement and warning details): they close on a new page.
	let missOpen = $state(false);
	let reqOpen = $state(false);
	let moreOpen = $state(false);
	let descOpen = $state(false);
	/** Groups of undiscovered twins in Helps unlock that are opened into their chips (by their shared name). */
	let twinsOpen = $state<string[]>([]);
	$effect.pre(() => {
		void page.params.id;
		missOpen = reqOpen = moreOpen = descOpen = false;
		twinsOpen = [];
	});

	const lvl = $derived(item ? app.level(item.id) : 0);
	const max = $derived(item ? maxLevel(item) : 1);
	const done = $derived(lvl >= max);
	const status = $derived(item ? itemStatus(app.profile, item) : 'locked');
	const known = $derived(item ? itemKnown(item, spoil.level, app.profile) : false);
	const name = $derived(item ? displayName(item, spoil.level, app.profile) : 'Not found');
	const askName = $derived(item ? canAskName(item, spoil.level, app.profile) : false);
	const onlyName = $derived(item ? nameOnly(item, app.profile) : false);
	const catName = $derived(item ? categoryOf(item, spoil.level, app.profile) : undefined);
	const area = $derived(item ? AREA_BY_ID.get(item.area) : undefined);
	const cat = $derived(item ? CATEGORY_BY_ID.get(item.category) : undefined);
	// The area is named only where the player knows it (or asked this thing's hint, which may name it).
	const areaName = $derived(area && areaKnown(area, Math.max(spoil.level, guideLevel) as SpoilerLevel, app.profile) ? area.name : undefined);
	const moreLevel = $derived<SpoilerLevel>(moreOpen ? 2 : spoil.level);
	const missing = $derived(item ? missingReqs(item.requires, app.profile) : []);
	const areaMissing = $derived(area ? missingReqs(area.requires, app.profile) : []);
	const comp = $derived(item ? completionFor(item.id) : []);
	const pct = $derived(comp.reduce((s, c) => (c.rule.kind === 'count' ? s : s + c.percent), 0));
	const achs = $derived(item ? ACHIEVEMENTS.filter((a) => a.related.includes(item.id) || (a.rule.kind === 'count' && a.rule.category === item.category)) : []);
	const choice = $derived(item?.choice ? CHOICES.find((c) => c.id === item!.choice) : undefined);
	const pnrs = $derived(item ? POINTS_OF_NO_RETURN.filter((p) => p.triggers.includes(item!.id) || p.doFirst.includes(item!.id)) : []);
	const opens = $derived(item ? (DEPENDENTS.get(item.id) ?? []).map((id) => ITEM_BY_ID.get(id)!).slice(0, 12) : []);
	/*
	 * Helps unlock: each named thing is a chip; undiscovered things that would read the same
	 * ("Undiscovered quest step" five times) are one quiet chip with their count, which opens into
	 * their own chips (each still a link to its page, under the same name as before). A lone
	 * undiscovered thing keeps its chip.
	 */
	const unlocks = $derived.by(() => {
		const ids = opens.map((o) => o.id);
		const shown = opens.map((o) => ({ o, n: nameOf(o.id) }));
		const chips: { id: string; label: string }[] = [];
		const twins = new Map<string, { noun: string; ids: string[] }>();
		for (const { o, n } of shown) {
			const twin = !itemKnown(o, spoil.level, app.profile) && shown.filter((x) => x.n === n).length > 1;
			if (!twin) chips.push({ id: o.id, label: labelIn(o.id, ids) });
			else twins.set(n, { noun: CATEGORY_BY_ID.get(o.category)!.noun, ids: [...(twins.get(n)?.ids ?? []), o.id] });
		}
		const groups = [...twins].map(([n, { noun, ids }]) => ({
			name: n,
			ids,
			said: n === SOMETHING ? `${ids.length} undiscovered things` : `${ids.length} undiscovered ${plural(noun)}`
		}));
		return { chips, groups };
	});
	const toggleTwins = (n: string) => (twinsOpen = twinsOpen.includes(n) ? twinsOpen.filter((x) => x !== n) : [...twinsOpen, n]);
	const implied = $derived(item ? impliedBy(item.id).map((id) => ITEM_BY_ID.get(id)!) : []);
	const fav = $derived(item ? app.profile.favorites.includes(item.id) : false);
	const later = $derived(item ? app.profile.later.includes(item.id) : false);
	const hasMap = $derived(item ? itemPoints(item).length > 0 : false);
	let note = $state('');
	$effect(() => {
		note = item ? (app.profile.notes[item.id] ?? '') : '';
	});
	/*
	 * Notes are kept as they are typed (a moment after the last key), and at once when the field
	 * loses focus, the app goes to the background (the player is back in the game) or the page
	 * turns, so switching away never loses what was written.
	 */
	let unsaved: { id: string; text: string } | undefined;
	let noteTimer: ReturnType<typeof setTimeout> | undefined;
	function keepNote() {
		clearTimeout(noteTimer);
		noteTimer = undefined;
		if (!unsaved) return;
		const { id, text } = unsaved;
		unsaved = undefined;
		if ((app.profile.notes[id] ?? '') !== text) app.setNote(id, text);
	}
	function typed() {
		if (!item) return;
		unsaved = { id: item.id, text: note };
		clearTimeout(noteTimer);
		noteTimer = setTimeout(keepNote, 600);
	}
	$effect(() => {
		void item?.id;
		return keepNote;
	});
	$effect(() => {
		const away = () => document.visibilityState === 'hidden' && keepNote();
		document.addEventListener('visibilitychange', away);
		window.addEventListener('pagehide', keepNote);
		return () => {
			document.removeEventListener('visibilitychange', away);
			window.removeEventListener('pagehide', keepNote);
		};
	});

	const nameOf = (id: string) => displayName(ITEM_BY_ID.get(id)!, spoil.level, app.profile);
	/**
	 * A name in a list on this page, with its kind when it would otherwise read as this entry or as
	 * another name in the same list (False Knight the boss, and its Hunter's Journal entry). Only
	 * a known name gets its kind; an undiscovered one already says what kind it is.
	 */
	function labelIn(id: string, others: string[]): string {
		const n = ITEM_BY_ID.get(id)!;
		const shown = nameOf(id);
		if (!itemKnown(n, spoil.level, app.profile)) return shown;
		const clash = shown === name || others.some((o) => o !== id && nameOf(o) === shown);
		const kind = clash ? categoryOf(n, spoil.level, app.profile) : undefined;
		return kind ? `${shown} · ${kind}` : shown;
	}
	/** "journal entry" → "journal entries", "boss" → "bosses", "pale ore" stays. */
	const plural = (noun: string) => (/[^aeiou]y$/.test(noun) ? noun.slice(0, -1) + 'ies' : /(s|sh|ch|x)$/.test(noun) ? noun + 'es' : /ore$/.test(noun) ? noun : noun + 's');
	const costText = $derived.by(() => {
		const c = item?.cost;
		if (!c) return '';
		return [c.geo && `${c.geo} Geo`, c.paleOre && `${c.paleOre} Pale Ore`, c.essence && `${c.essence} Essence`, c.grubs && `${c.grubs} Grubs`, c.note].filter(Boolean).join(' + ');
	});
	const hasFacts = $derived(!!item && known && !!(item.charm || item.journal || item.essence || costText));

	// Turn the page: the entries either side of this one, in the order its Checklist list shows them.
	// Only in a category the player knows exists; each neighbour is named and drawn by its own spoiler state.
	const neighbours = $derived.by(() => {
		if (!item || !categoryKnown(item.category, app.profile)) return { prev: undefined, next: undefined };
		const list = inGameOrder(item.category, ITEMS_BY_CATEGORY.get(item.category) ?? []);
		const i = list.findIndex((x) => x.id === item.id);
		return { prev: list[i - 1], next: list[i + 1] };
	});
	function turn(e: MouseEvent, id: string) {
		if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		// A page turn replaces the entry, so Back returns to the list it was opened from.
		void replace(to.item(id));
	}

	// The bar repeats the name only once the page's own heading has scrolled under it.
	let heading = $state<HTMLElement>();
	let headingAway = $state(false);
	$effect(() => {
		if (!heading || typeof IntersectionObserver === 'undefined') return;
		const bar = document.querySelector('header.top')?.getBoundingClientRect().height ?? 56;
		const io = new IntersectionObserver(([e]) => (headingAway = !e.isIntersecting && e.boundingClientRect.top < bar), { rootMargin: `-${Math.round(bar)}px 0px 0px 0px` });
		io.observe(heading);
		return () => io.disconnect();
	});
</script>

<TopBar title={name} back={cat ? to.category(cat.id) : to.checklist()} reveal={item ? headingAway : undefined} />

<main class="page entry">
	{#if item && cat && area}
		<!-- The plate and name: the entry's head, centred like the one thing Here offers. -->
		<header class="head">
			{#key item.id}
				<Silhouette {item} size={104} {known} found={lvl > 0} lit={done || heard || guideLevel > 0} lift />
			{/key}
			<h1 bind:this={heading}>
				{#if askName}
					<button class="ask hit" onclick={() => app.setReveal(revealKey.name(item!.id), 1)} aria-label={`Show the name of this ${name.replace(/^Undiscovered /, '')}`}>
						<span>{name}</span><Icon name="eye" size={16} />
					</button>
				{:else}
					{name}
				{/if}
			</h1>
			<p class="kind">{catName ?? 'Undiscovered category'}{known && item.group ? ` · ${item.group}` : ''}</p>
			<p class="badges">
				<span class="badge" class:done={status === 'done'}>{STATUS_LABEL[status]}</span>
				{#if pct}<span class="badge" class:gold={done} title="Counts toward 112%">{pct}%</span>{/if}
			</p>
			{#if known}
				<!-- A name shown only because the player asked must not also show what the item leads to: the description has its own switch. -->
				{#if knownWithoutAsking(item, app.profile) || descOpen}
					<p class="desc">{item.summary}</p>
				{/if}
				{#if !knownWithoutAsking(item, app.profile)}
					<div class="desc-ask">
						{#if !descOpen}<span class="tiny muted">The description can reveal what this leads to.</span>{/if}
						<Reveal bind:open={descOpen} show="Show description" hide="Hide" />
					</div>
				{/if}
			{/if}
		</header>

		{#if item.missable && !done}
			<div class="missable">
				<Icon name="warning" size={18} />
				<span class="grow">{missOpen || guideLevel === 2 ? item.missable : 'This can be missed.'}</span>
				{#if guideLevel < 2}<Reveal bind:open={missOpen} show="Show how" hide="Hide" />{/if}
			</div>
		{/if}

		<!-- The mark: one thing, or each of its levels. -->
		<div class="mark">
			{#if max === 1}
				<GotIt block on={lvl > 0} onclick={() => app.toggle(item!.id)} />
			{:else}
				<div class="levels" role="group" aria-label="Level">
					{#each item.levels ?? [] as l, i (l)}
						<button class="lv press" class:on={lvl > i} aria-pressed={lvl > i} onclick={() => app.setLevel(item!.id, lvl === i + 1 ? i : i + 1)}>
							<Icon name={lvl > i ? 'check' : 'minus'} size={16} />{l}
						</button>
					{/each}
				</div>
			{/if}
			<div class="keep">
				<button class="chip quiet" aria-pressed={fav} onclick={() => app.toggleList('favorites', item!.id)}><Icon name={fav ? 'star-filled' : 'star'} size={16} />Favourite</button>
				<button class="chip quiet" aria-pressed={later} onclick={() => app.toggleList('later', item!.id)}><Icon name={later ? 'bookmark-filled' : 'bookmark'} size={16} />Later</button>
			</div>
		</div>

		{#if done}
			{#key item.id}<FollowUps source={item} />{/key}
		{/if}

		<!--
			The Descent: from the place, down one root, into the thing. Where is always there; the whisper,
			the hint and the full guide each hang from it once opened (and are remembered for this save).
			Only the next step is offered, with Hide back to spoiler-free. A heard whisper stays.
		-->
		<section class="descent" aria-label="Guide" bind:this={descent}>
			<div class="node where">
				<h2>Where</h2>
				<p class="place">
					<a class="area-link hit" class:dream={!!areaName} href={to.area(area.id)}>{areaName ?? 'Undiscovered area'}</a>{#if known && areaName && item.place}<span class="at">{item.place}</span>{/if}
				</p>
			</div>
			{#if heard}
				<div class="node lit" class:past={guideLevel > 0}>
					<h2>Whisper</h2>
					<p class="whisper"><span class="sr-only">Whisper: </span>{#each whisperFragments(item) as f, i (i)}<span class="frag" style:--i={i}>…{f}…</span>{' '}{/each}</p>
				</div>
			{/if}
			{#if guideLevel >= 1}
				<div class="node lit" class:past={guideLevel > 1}>
					<h2>Hint</h2>
					<p class="text">{guideText(item, 1).text}</p>
				</div>
			{/if}
			{#if guideLevel === 2}
				<div class="node lit">
					<h2>How to get it</h2>
					<p class="text">{item.how}</p>
					{#if item.boss}<p class="fight"><span class="muted">Start the fight:</span> {item.boss.encounter}</p>{/if}
					{#if hasMap}
						<div class="map"><ItemMap items={[item]} zoomTo showAll card={false} cooperative label={`Map showing where ${known ? item.name : 'this'} is`} /></div>
					{/if}
				</div>
			{/if}
			<div class="node tip">
				<div class="steps"><Ladder level={guideLevel} set={setLevel} what={nameOf(item.id)} named={onlyName} {whisper} /></div>
				{#if !known && guideLevel < 2}
					<p class="tiny muted">{(item.spoiler ?? 0) >= 2 ? 'A big story spoiler: the name shows at Full guide.' : 'Hint shows the name and where to look.'}</p>
				{:else if guideLevel === 1 && hasMap}
					<p class="tiny muted">Full guide also shows the spot on the map.</p>
				{:else if guideLevel > 0 || heard}
					<p class="tiny muted">Remembered for this save, everywhere in the app.</p>
				{/if}
			</div>
		</section>

		{#if hasLoadout(item.id)}
			<div class="loadout">{#key item.id}<Loadout {item} />{/key}</div>
		{/if}

		<!-- The ledger: ruled sections of the same page, not cards. -->
		{#if hasFacts}
			<section class="sec" aria-labelledby="details">
				<h2 id="details">Details</h2>
				<dl>
					{#if item.charm}
						<div><dt>Charm</dt><dd>#{item.charm.number} · {item.charm.notches} notch{item.charm.notches === 1 ? '' : 'es'}</dd></div>
						<div class="long"><dt>Effect</dt><dd>{item.charm.effect}</dd></div>
					{/if}
					{#if item.journal}
						<div><dt>Hunter's notes</dt><dd>{item.journal.kills > 1 ? `${item.journal.kills} kills` : item.journal.kills === 0 ? 'Complete once recorded' : 'Complete on first kill'}{item.journal.required ? '' : ' · optional'}</dd></div>
						{#if item.journal.note}<div class="long"><dt>Note</dt><dd>{item.journal.note}</dd></div>{/if}
					{/if}
					{#if item.essence}<div><dt>Essence</dt><dd>{item.essence}</dd></div>{/if}
					{#if costText}<div><dt>Price</dt><dd>{costText}</dd></div>{/if}
				</dl>
			</section>
		{/if}

		{#if missing.length || areaMissing.length || item.reqNote}
			<section class="sec" aria-labelledby="reqs">
				<div class="sh">
					<h2 id="reqs">Requirements</h2>
					{#if missing.length || areaMissing.length}<Reveal bind:open={reqOpen} show="Show names" hide="Hide names" />{/if}
				</div>
				{#if missing.length}
					<p class="group">Still needed{item.approx ? ' (estimate)' : ''}</p>
					<Missing list={missing} level={reqOpen ? 2 : undefined} rows />
				{:else if item.requires}
					<p class="met"><Icon name="check" size={16} /> Item requirements met.</p>
				{/if}
				{#if areaMissing.length}
					<p class="group">Usual way into {areaName ?? 'this area'}</p>
					<Missing list={areaMissing} level={reqOpen ? 2 : undefined} rows />
				{/if}
				{#if item.reqNote && known}<p class="small">{item.reqNote}</p>{/if}
				<p class="tiny muted">Access is guidance from the dataset. Skips and alternative routes exist.</p>
			</section>
		{/if}

		{#if comp.length || achs.length || choice || pnrs.length}
			<section class="sec" aria-labelledby="tied">
				<div class="sh">
					<h2 id="tied">Tied to this</h2>
					{#if achs.length || choice || pnrs.length}<Reveal bind:open={moreOpen} show="Show details" hide="Hide details" />{/if}
				</div>
				<ul class="rows">
					{#each comp as c (c.id)}
						<li class="tie">
							<span class="mark-slot"><span class="badge" class:gold={done}>{c.percent}%</span></span>
							<span class="what">
								{known ? c.label : 'Counts towards completion'}
								{#if c.rule.kind === 'count'}<small>Counts as part of a set</small>{:else if c.rule.kind === 'any'}<small>Shared with alternatives, counts once</small>{/if}
							</span>
						</li>
					{/each}
					{#each achs as a (a.id)}
						<li>
							<a class="tie" href={to.achievement(a.id)}>
								<Silhouette icon="trophy" size={40} known={false} earned={!!app.profile.achievements[a.id]} />
								<span class="what">{achievementName(a, moreLevel, app.profile)}<small>Achievement</small></span>
								<Icon name="chevron" size={18} />
							</a>
						</li>
					{/each}
					{#if choice}
						<li class="tie warned">
							<span class="mark-slot"><Icon name="warning" size={20} /></span>
							<span class="what">
								Exclusive choice
								<span class="said">{moreLevel === 2 ? choice.description : choice.safeWarning}</span>
								<a class="about hit" href={to.choice(choice.id)}>About this choice</a>
							</span>
						</li>
					{/if}
					{#each pnrs as p (p.id)}
						<li class="tie warned">
							<span class="mark-slot"><Icon name="warning" size={20} /></span>
							<span class="what">
								Point of no return
								<span class="said">{moreLevel === 2 ? p.description : p.safeWarning}</span>
								<a class="about hit" href={to.choice(p.id)}>About this warning</a>
							</span>
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if (opens.length || implied.length) && known}
			<section class="sec" aria-labelledby="opens">
				{#if implied.length}
					<h2 id={opens.length ? undefined : 'opens'}>Marking this also marks</h2>
					<p class="small">{implied.map((i) => labelIn(i.id, implied.map((x) => x.id))).join(', ')}</p>
				{/if}
				{#if opens.length}
					<h2 id="opens" class:spaced={implied.length > 0}>Helps unlock</h2>
					<div class="links">
						{#each unlocks.chips as c (c.id)}<a class="chip" href={to.item(c.id)}>{c.label}</a>{/each}
						{#each unlocks.groups as g (g.name)}
							{@const open = twinsOpen.includes(g.name)}
							<button class="chip quiet twins" aria-expanded={open} onclick={() => toggleTwins(g.name)}>{g.said}<Icon name="chevron" size={16} /></button>
							{#if open}
								{#each g.ids as id, i (id)}<a class="chip" href={to.item(id)} aria-label={`${g.name}, ${i + 1} of ${g.ids.length}`}>{g.name}</a>{/each}
							{/if}
						{/each}
					</div>
				{/if}
			</section>
		{/if}

		<section class="sec" aria-labelledby="links">
			<h2 id="links">Links</h2>
			<div class="out">
				{#if item.markers?.length}
					{#each item.markers as m, i (m)}
						<a class="link-row" href={markerUrl(m)} target="_blank" rel="noopener"><Icon name="target" size={20} /><span>Show on interactive map{item.markers.length > 1 ? ` (${i + 1})` : ''}</span><Icon name="external" size={14} /></a>
					{/each}
				{:else}
					<a class="link-row" href={`https://hollowknightinteractivemap.com/areas/${area.mapSlug}`} target="_blank" rel="noopener"><Icon name="map" size={20} /><span>{areaName ?? 'This area'} on the interactive map</span><Icon name="external" size={14} /></a>
				{/if}
				<a class="link-row" href={itemWiki(item)} target="_blank" rel="noopener"><Icon name="book" size={20} /><span>Wiki page</span><Icon name="external" size={14} /></a>
				{#if item.image && known}
					<a class="link-row" href={wikiFileUrl(item.image)} target="_blank" rel="noopener"><Icon name="eye" size={20} /><span>Picture on the wiki</span><Icon name="external" size={14} /></a>
				{/if}
			</div>
		</section>

		<section class="sec">
			<label for="note"><h2>Notes</h2></label>
			<textarea id="note" bind:value={note} oninput={typed} onblur={keepNote} placeholder="Your own notes for this save"></textarea>
		</section>

		{#if neighbours.prev || neighbours.next}
			<nav class="turn" aria-label="Turn the page">
				{#if neighbours.prev}
					{@const n = neighbours.prev}
					{@const nName = displayName(n, spoil.level, app.profile)}
					<a class="leaf prev" href={to.item(n.id)} onclick={(e) => turn(e, n.id)} aria-label={`Previous: ${nName}`}>
						<Icon name="back" size={18} />
						<Silhouette item={n} size={40} known={itemKnown(n, spoil.level, app.profile)} found={app.level(n.id) > 0} lit={app.level(n.id) >= maxLevel(n)} />
						<span class="leaf-name">{nName}</span>
					</a>
				{:else}
					<span></span>
				{/if}
				{#if neighbours.next}
					{@const n = neighbours.next}
					{@const nName = displayName(n, spoil.level, app.profile)}
					<a class="leaf next" href={to.item(n.id)} onclick={(e) => turn(e, n.id)} aria-label={`Next: ${nName}`}>
						<span class="leaf-name">{nName}</span>
						<Silhouette item={n} size={40} known={itemKnown(n, spoil.level, app.profile)} found={app.level(n.id) > 0} lit={app.level(n.id) >= maxLevel(n)} />
						<Icon name="chevron" size={18} />
					</a>
				{/if}
			</nav>
		{/if}
	{:else}
		<div class="card empty">This element does not exist (any more).</div>
	{/if}
</main>

<style>
	.entry {
		display: flex;
		flex-direction: column;
	}

	/* ---------- Head */
	.head {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding-top: 8px;
	}
	.head h1 {
		margin-top: 14px;
		font-size: 1.35rem;
		line-height: 1.25;
		text-wrap: balance;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
	/* A hidden name: tap to see only the name (never for a big story spoiler). */
	.ask {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font: inherit;
		text-decoration: underline dotted var(--faint);
		text-underline-offset: 4px;
		text-align: center;
	}
	.ask :global(svg) {
		flex: 0 0 auto;
		color: var(--muted);
	}
	.kind {
		margin: 4px 0 0;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.badges {
		margin: 8px 0 0;
		display: flex;
		gap: 6px;
		justify-content: center;
		flex-wrap: wrap;
	}
	.desc {
		margin: 12px 0 0;
		max-width: 34ch;
		color: var(--muted);
		text-wrap: pretty;
	}
	.desc-ask {
		margin-top: 12px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
	}

	/* ---------- Can be missed: a warning ruled in orange, right before the mark */
	.missable {
		margin-top: 18px;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 6px 0;
		color: var(--warn);
		font-size: 0.9rem;
		border-block: 1px solid color-mix(in srgb, var(--warn) 35%, var(--line));
	}
	.missable :global(svg) {
		flex: 0 0 auto;
	}
	.grow {
		flex: 1;
		min-width: 0;
		padding: 8px 0;
	}

	/* ---------- The mark */
	.mark {
		margin-top: 18px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.levels {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
		gap: 8px;
	}
	.lv {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-height: var(--tap);
		padding: 0 14px;
		border-radius: 999px;
		border: 1px solid var(--line-2);
		font-weight: 600;
		font-size: 0.88rem;
		color: var(--muted);
	}
	.lv.on {
		background: color-mix(in srgb, var(--essence) 9%, transparent);
		border-color: color-mix(in srgb, var(--essence) 55%, transparent);
		color: var(--essence);
	}
	/* Favourite and Later: kept for this save, quiet until pressed. */
	.keep {
		display: flex;
		justify-content: center;
		gap: 12px 8px;
		flex-wrap: wrap;
	}
	.quiet:not([aria-pressed='true']) {
		background: transparent;
		border-color: transparent;
		color: var(--muted);
	}
	.mark + :global(.follow) {
		margin-top: 18px;
	}

	/* ---------- The Descent: one root from the place down into the thing */
	.descent {
		position: relative;
		margin-top: 26px;
		padding-left: 30px;
	}
	.descent::before {
		content: '';
		position: absolute;
		left: 8px;
		top: 12px;
		bottom: 28px;
		width: 1px;
		background: linear-gradient(var(--line-2), var(--line-2) 75%, transparent);
	}
	.node {
		position: relative;
		padding-bottom: 18px;
	}
	/* Each node is a knot on the root: a fact is a hollow knot, what you opened is lit. */
	.node::before {
		content: '';
		position: absolute;
		left: -27px;
		top: 6px;
		width: 11px;
		height: 11px;
		box-sizing: border-box;
		border-radius: 50%;
		background: var(--bg);
		border: 1px solid var(--line-2);
	}
	.node.where::before {
		background: radial-gradient(circle, var(--muted) 0 1.5px, var(--bg) 2px);
	}
	.node.lit::before {
		background: var(--essence);
		border-color: var(--essence);
		box-shadow: 0 0 10px 1px var(--essence-glow);
		transition: box-shadow 700ms ease-out;
	}
	.node.tip {
		padding-bottom: 0;
	}
	.node.tip::before {
		display: none;
	}
	.node h2 {
		font-size: 0.95rem;
		margin-bottom: 4px;
	}
	.node.past h2 {
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--muted);
	}
	.node p {
		margin: 0;
	}
	.text {
		text-wrap: pretty;
	}
	.past .text {
		color: var(--muted);
		font-size: 0.9rem;
	}
	.place {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 8px;
	}
	/* 36px tall so its 48px hit area stays inside the gaps around it. */
	.area-link {
		display: inline-flex;
		align-items: center;
		min-height: 36px;
		font-size: 0.95rem;
	}
	.area-link.dream {
		font-family: var(--font-dream);
		font-weight: 600;
		font-size: 1.15rem;
		letter-spacing: 0;
	}
	.at {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.whisper {
		font-size: 1.3rem;
	}
	.past .whisper {
		font-size: 1.05rem;
		opacity: 0.85;
	}
	.whisper .frag {
		display: inline-block;
		animation: surface 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
		animation-delay: calc(var(--i) * 320ms);
	}
	/* A whisper surfaces out of the dark, one fragment after another, as on Here. */
	@keyframes surface {
		from {
			opacity: 0;
			filter: blur(5px);
			transform: translateY(3px);
		}
	}
	.fight {
		margin-top: 10px !important;
		font-size: 0.9rem;
	}
	.map {
		margin-top: 12px;
	}
	.steps {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.tip .tiny {
		margin-top: 8px;
	}
	.loadout {
		margin-top: 18px;
	}

	/* ---------- The ledger: ruled sections */
	.sec {
		margin-top: 22px;
		padding-top: 18px;
		border-top: 1px solid var(--line);
	}
	.descent + .sec,
	.loadout + .sec {
		margin-top: 26px;
	}
	.sec h2 {
		font-size: 0.95rem;
	}
	.sec > h2 {
		margin-bottom: 8px;
	}
	.sec h2.spaced {
		margin-top: 16px;
	}
	.sh {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-height: 36px;
		margin-bottom: 4px;
	}
	.group {
		margin: 8px 0 0;
		font-size: 0.78rem;
		color: var(--muted);
	}
	.met {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--done);
		font-size: 0.88rem;
	}
	dl {
		margin: 0;
	}
	dl > div {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 16px;
		padding: 10px 0;
	}
	dl > div + div {
		border-top: 1px solid var(--line);
	}
	dl > div.long {
		flex-direction: column;
		gap: 2px;
	}
	dt {
		color: var(--muted);
		font-size: 0.85rem;
	}
	dd {
		margin: 0;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.long dd {
		text-align: left;
	}
	.rows {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.rows > li + li {
		border-top: 1px solid var(--line);
	}
	.tie {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 56px;
		color: var(--text);
	}
	a.tie > :global(svg:last-child) {
		color: var(--faint);
		flex: 0 0 auto;
	}
	a.tie:active {
		background: var(--surface);
	}
	.tie.warned {
		align-items: flex-start;
		padding: 12px 0 4px;
	}
	.mark-slot {
		flex: 0 0 40px;
		display: grid;
		place-items: center;
	}
	.warned .mark-slot {
		color: var(--warn);
		height: 24px;
	}
	.what {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.what small {
		font-size: 0.78rem;
		color: var(--muted);
	}
	.said {
		font-size: 0.88rem;
		color: var(--muted);
		margin-top: 2px;
	}
	.about {
		align-self: flex-start;
		display: inline-flex;
		align-items: center;
		min-height: 36px;
		font-size: 0.85rem;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 8px;
		padding: 6px 0;
	}
	/* A group of undiscovered twins: quiet like Favourite and Later; the chevron turns down once open. */
	.twins :global(svg) {
		transform: rotate(90deg);
	}
	.twins[aria-expanded='true'] :global(svg) {
		transform: rotate(-90deg);
	}
	.link-row {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: var(--tap);
		font-weight: 600;
		font-size: 0.92rem;
	}
	.link-row + .link-row {
		border-top: 1px solid var(--line);
	}
	.link-row span {
		flex: 1;
	}
	.link-row :global(svg) {
		color: var(--muted);
		flex: 0 0 auto;
	}
	textarea {
		width: 100%;
		margin-top: 10px;
	}

	/* ---------- Turn the page */
	.turn {
		margin-top: 22px;
		display: grid;
		grid-template-columns: 1fr 1fr;
		border-top: 1px solid var(--line);
		container-type: inline-size;
	}
	.leaf {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 72px;
		min-width: 0;
		color: var(--text);
		font-size: 0.9rem;
	}
	.leaf.next {
		justify-content: flex-end;
		text-align: right;
		border-left: 1px solid var(--line);
		padding-left: 10px;
	}
	.leaf.prev {
		padding-right: 10px;
	}
	.leaf > :global(svg) {
		color: var(--faint);
		flex: 0 0 auto;
	}
	.leaf-name {
		min-width: 0;
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow-wrap: break-word;
	}
	/*
	 * On a narrow phone half the page leaves a name about 80px beside its plate, too little for
	 * "Undiscovered": the name goes under the chevron and plate, across the whole half.
	 */
	@container (max-width: 380px) {
		.leaf {
			flex-wrap: wrap;
			align-content: center;
			row-gap: 6px;
			padding-block: 12px;
		}
		.leaf-name {
			flex: 1 0 100%;
		}
		.leaf.next .leaf-name {
			order: 1;
		}
	}
	.leaf:active {
		background: var(--surface);
	}
	@media (hover: hover) and (pointer: fine) {
		.leaf:hover .leaf-name,
		a.tie:hover .what {
			color: var(--accent-strong);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.whisper .frag {
			animation: none;
		}
	}
</style>
