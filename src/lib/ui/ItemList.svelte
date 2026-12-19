<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { ItemDef } from '#lib/data/types.ts';
	import { AREA_BY_ID, CATEGORY_BY_ID, AREAS, CATEGORIES } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { itemStatus, matchesFilter, COMPLETION_ITEM_IDS, completionFor, tally } from '#lib/logic/evaluate.ts';
	import type { StatusFilter } from '#lib/logic/progress.ts';
	import ItemRow from './ItemRow.svelte';
	import ItemCard from './ItemCard.svelte';
	import ListHeader from './ListHeader.svelte';
	import Sheet from './Sheet.svelte';
	import Icon from './Icon.svelte';
	import { spoil } from './spoil.svelte.ts';
	import { areaKnown, categoryKnown, categoryName, itemKnown } from '#lib/logic/guide.ts';
	import { shortNames, uniformPoints } from './listNames.ts';

	let {
		items,
		groupBy = 'group',
		controls = true,
		groups: areaOption = false,
		hidden = 0,
		category = false,
		emptyText = 'Nothing here with the current filters.'
	}: {
		items: ItemDef[];
		groupBy?: 'group' | 'area' | 'category' | 'none';
		controls?: boolean;
		/** Offer Group by area in Tune (a category's own list). */
		groups?: boolean;
		/** How many the tracked subset leaves out. */
		hidden?: number;
		/**
		 * A category's own list: the header steps aside while reading down and comes back on the way
		 * up, section headings stay in view and open Jump to, a percent every thing shares is said
		 * once, and rows say what tells them apart (see ItemRow `category`).
		 */
		category?: boolean;
		emptyText?: string;
	} = $props();

	const FILTERS: { id: StatusFilter; label: string }[] = [
		{ id: 'all', label: 'All' },
		{ id: 'missing', label: 'Missing' },
		{ id: 'available', label: 'Reachable' },
		{ id: 'unavailable', label: 'Not yet' },
		{ id: 'done', label: 'Done' }
	];

	const points = (id: string) => completionFor(id).reduce((s, c) => (c.rule.kind === 'count' ? s : s + c.percent), 0);
	/** R32: when every thing here counts the same toward 112%, the count line says it once; a done row keeps its gold badge. */
	const each = $derived(category ? uniformPoints(items, points) : 0);
	const pointsFor = (id: string) => {
		const n = points(id) || undefined;
		return each && app.level(id) < 1 ? undefined : n;
	};

	const rows = $derived.by(() => {
		const p = app.profile;
		const s = app.settings;
		return items
			.filter((i) => !controls || !s.onlyCompletion || COMPLETION_ITEM_IDS.has(i.id))
			.map((item) => ({ item, status: itemStatus(p, item) }))
			.filter((r) => !controls || matchesFilter(r.status, s.filter))
			.filter((r) => s.showExcluded || (r.status !== 'excluded' && r.status !== 'missed'));
	});

	/** Sorted into areas, the areas the save has not found make one section at the end. */
	const UNFOUND = 'Undiscovered areas';
	/** Sections named after a thing the save hides (a questline) make one section at the end, named by the category's kind. */
	const UNNAMED = '\u0000unnamed';

	/**
	 * The sections of a category's own list whose heading would name something the save hides: a
	 * thing in it is called just that ("Delicate Flower") or starts with it ("Zote: rescue in
	 * Deepnest"), and none of those is known yet. Worked out over the whole category, so a heading
	 * does not come and go with the filters.
	 */
	const hiddenGroups = $derived.by(() => {
		const out = new Set<string>();
		if (!category || groupBy !== 'group') return out;
		const byGroup = new Map<string, ItemDef[]>();
		for (const i of items) if (i.group) byGroup.set(i.group, [...(byGroup.get(i.group) ?? []), i]);
		for (const [g, list] of byGroup) {
			const named = list.filter((i) => i.name === g || i.name.startsWith(`${g}: `));
			if (named.length && !named.some((i) => itemKnown(i, spoil.level, app.profile))) out.add(g);
		}
		return out;
	});

	const groups = $derived.by(() => {
		const map = new Map<string, typeof rows>();
		const area = (i: ItemDef) => {
			const a = AREA_BY_ID.get(i.area);
			if (!a) return i.area;
			return category && !areaKnown(a, spoil.level, app.profile) ? UNFOUND : a.name;
		};
		const key = (i: ItemDef) =>
			groupBy === 'area' ? area(i) : groupBy === 'category' ? CATEGORY_BY_ID.get(i.category)!.name : groupBy === 'group' ? (i.group && hiddenGroups.has(i.group) ? UNNAMED : (i.group ?? '')) : '';
		for (const r of rows) {
			const k = key(r.item);
			if (!map.has(k)) map.set(k, []);
			map.get(k)!.push(r);
		}
		const order = groupBy === 'area' ? AREAS.map((a) => a.name) : groupBy === 'category' ? CATEGORIES.map((c) => c.name) : [];
		// Headings never name an area or a category the player has not come across.
		const label = (name: string, first: ItemDef) => {
			const p = app.profile;
			if (name === UNFOUND && category) return UNFOUND;
			if (name === UNNAMED) return `Undiscovered ${CATEGORY_BY_ID.get(first.category)!.noun}s`;
			if (groupBy === 'area') return areaKnown(AREA_BY_ID.get(first.area)!, spoil.level, p) ? name : 'Undiscovered area';
			if (groupBy === 'category') return categoryName(first.category, spoil.level, p);
			return categoryKnown(first.category, p, spoil.level) ? name : name && 'Undiscovered';
		};
		return [...map.entries()]
			.sort((a, b) => (order.length ? rank(order, a[0]) - rank(order, b[0]) : Number(a[0] === UNNAMED) - Number(b[0] === UNNAMED)))
			.map(([name, list]) => ({ name, label: label(name, list[0].item), list, t: tally(app.profile, list.map((r) => r.item)) }));
	});

	/** Where a heading goes in the page: in the game's order, the unfound areas last. */
	function rank(order: string[], name: string) {
		const i = order.indexOf(name);
		return i < 0 ? order.length : i;
	}

	/**
	 * What each row says instead of its full name, when every name it shares a list with starts with
	 * the same kind: the page title or the section heading already says it. Worked out over the whole
	 * category (or each of its groups), never over what a filter left, so a name does not change as
	 * the filters do.
	 */
	const short = $derived(category ? shortNames(items, groupBy === 'group') : new Map<string, string>());

	// The count follows 112% only like the rows do; the status chips only pick which rows show.
	const total = $derived(tally(app.profile, controls && app.settings.onlyCompletion ? items.filter((i) => COMPLETION_ITEM_IDS.has(i.id)) : items));

	/* ------------------------------------------------ the header that steps aside (category lists) */

	let root: HTMLDivElement | undefined = $state();
	let head: HTMLDivElement | undefined = $state();
	let chipRow: HTMLDivElement | undefined = $state();
	/** The header is out of the way: the player is reading down the list. */
	let away = $state(false);
	let headH = $state(0);
	let stuck = $state(-1);
	let fade = $state({ l: false, r: false });
	/** When the header last stepped aside, and where it was: a tap there just after is not taken as a mark. */
	let moved = { at: 0, top: 0, bottom: 0 };
	let jumping = false;
	/** Reading down this far steps the header aside. */
	const STEP = 24;
	/**
	 * Coming back takes more than a nudge: about a row and a bit of slow scrolling up, or a quick
	 * flick up (px per ms). A nudge to see a row cut off at the top must not cover it again.
	 */
	const BACK = 72;
	const FLICK = 1;
	/** A tap that starts this soon after the header stepped aside, where it was, was aimed at it. */
	const GUARD = 300;

	const barBottom = () => (head ? parseFloat(getComputedStyle(head).top) || 0 : 0);

	function setAway(v: boolean) {
		if (v === away) return;
		// Only stepping aside uncovers rows a tap meant for the header could land on. Coming back
		// covers them with the header's own controls, which a tap may reach at once.
		if (v) {
			const top = barBottom();
			moved = { at: performance.now(), top, bottom: top + headH };
		}
		away = v;
	}

	function edges() {
		if (!chipRow) return;
		const { scrollLeft, scrollWidth, clientWidth } = chipRow;
		fade = { l: scrollLeft > 2, r: scrollLeft + clientWidth < scrollWidth - 2 };
	}

	onMount(() => {
		if (!category || !controls) return;
		let last = scrollY;
		let run = 0;
		let since = 0;
		const onScroll = () => {
			const y = scrollY;
			const d = y - last;
			const now = performance.now();
			last = y;
			if (head && root) {
				// It steps aside only once the place it takes at the top of the page has gone under the top bar,
				// so it always uncovers the list, never an empty gap where it was.
				const natural = root.getBoundingClientRect().top + y;
				const pinned = y >= natural - barBottom() - 2;
				if (!pinned) {
					run = 0;
					setAway(false);
				} else if (jumping) {
					run = 0;
				} else if (head.querySelector(':focus-visible')) {
					// Never hide what has the keyboard focus. A tapped chip keeps focus too, but not a
					// visible one: it must not stop the header stepping aside for the rest of the list.
					run = 0;
				} else {
					if (d !== 0 && Math.sign(d) === Math.sign(run)) run += d;
					else if (d !== 0) {
						run = d;
						since = now - 16;
					}
					const speed = Math.abs(run) / Math.max(16, now - since);
					if (run > STEP) setAway(true);
					else if (run < -BACK || (run < -STEP && speed > FLICK)) setAway(false);
				}
			}
			whichStuck();
		};
		const ro = new ResizeObserver(() => {
			headH = head?.offsetHeight ?? 0;
			edges();
		});
		if (head) ro.observe(head);
		if (chipRow) ro.observe(chipRow);
		addEventListener('scroll', onScroll, { passive: true });
		onScroll();
		return () => {
			removeEventListener('scroll', onScroll);
			ro.disconnect();
		};
	});

	/** The section whose heading is held under the header, for the hairline under it and for Jump to. */
	function whichStuck() {
		if (!root) return;
		const line = barBottom() + (away ? 0 : headH) + 1;
		const secs = [...root.querySelectorAll<HTMLElement>('section.grp')];
		let s = -1;
		secs.forEach((el, i) => {
			if (el.getBoundingClientRect().top <= line) s = i;
		});
		stuck = s;
	}
	$effect(() => {
		void away;
		void groups;
		whichStuck();
	});

	/**
	 * A tap on a row where the header was, begun in the moment it stepped aside, was aimed at the
	 * header: it marks nothing and opens nothing, and the row does not answer the press either, so
	 * it never looks taken. Decided when the finger comes down; the keyboard is never held back,
	 * and neither are the header's own controls.
	 */
	let held: Element | null = null;
	let swallow = false;
	function release() {
		held?.removeAttribute('data-held');
		held = null;
	}
	function guardDown(e: PointerEvent) {
		release();
		swallow = performance.now() - moved.at <= GUARD && e.clientY >= moved.top && e.clientY <= moved.bottom;
		if (!swallow) return;
		held = (e.target as Element).closest('.row-item, .card-item');
		held?.setAttribute('data-held', '');
	}
	function guardCancel() {
		swallow = false;
		release();
	}
	function guard(e: MouseEvent) {
		const stop = swallow && e.detail > 0;
		swallow = false;
		release();
		if (!stop) return;
		e.preventDefault();
		e.stopPropagation();
	}

	let jumpOpen = $state(false);
	let here = $state(-1);
	function openJump() {
		whichStuck();
		here = stuck;
		jumpOpen = true;
	}
	async function jump(i: number) {
		jumpOpen = false;
		const sec = root?.querySelectorAll<HTMLElement>('section.grp')[i];
		if (!sec) return;
		await tick();
		jumping = true;
		away = true;
		moved = { at: performance.now(), top: barBottom(), bottom: barBottom() + headH };
		swallow = false;
		// Instant: a long list scrolled smoothly takes the player through everything in between.
		scrollTo({ top: sec.getBoundingClientRect().top + scrollY - barBottom(), behavior: 'instant' });
		requestAnimationFrame(() => {
			jumping = false;
			whichStuck();
			sec.querySelector<HTMLElement>('.sec-btn')?.focus({ preventScroll: true });
		});
	}
</script>

{#if controls}
	<div
		class="controls"
		class:category
		class:away={category && away}
		bind:this={head}
		onfocusin={() => setAway(false)}
	>
		<ListHeader layout groups={areaOption} {hidden} />
		<div class="chips filters" class:fade-l={category && fade.l} class:fade-r={category && fade.r} role="group" aria-label="Filter" bind:this={chipRow} onscroll={edges}>
			{#each FILTERS as f (f.id)}
				<button class="chip" aria-pressed={app.settings.filter === f.id} onclick={() => app.updateSettings({ filter: f.id })}>{f.label}</button>
			{/each}
		</div>
		<p class="count small muted">
			<strong>{total.done}</strong> of {total.total} done{#if app.settings.onlyCompletion}{' · 112% only'}{/if}{#if each}{` · each counts ${each}% toward 112%`}{/if}
		</p>
	</div>
{/if}

<div class="items" class:category bind:this={root} style:--held="{away || !controls ? 0 : headH}px" onpointerdowncapture={category ? guardDown : undefined} onpointercancelcapture={category ? guardCancel : undefined} onclickcapture={category ? guard : undefined}>
	{#if rows.length === 0}
		<div class="empty card">{emptyText}</div>
	{:else}
		{#each groups as g, i (g.name)}
			<svelte:element this={category ? 'section' : 'div'} class={category ? 'grp' : 'plain'} aria-label={category && g.name ? g.label : undefined}>
				{#if g.name}
					{#if category}
						<h2 class="section-title sec" class:stuck={stuck === i}>
							{#if groups.length >= 3}
								<button class="sec-btn" aria-haspopup="dialog" aria-label={`${g.label}, ${g.t.done} of ${g.t.total} done. Jump to another section`} onclick={openJump}>
									<span class="lab">{g.label}</span><span class="n" class:full={g.t.done === g.t.total}>{g.t.done}/{g.t.total}</span><Icon name="updown" size={16} />
								</button>
							{:else}
								<span class="lab">{g.label}</span><span class="n" class:full={g.t.done === g.t.total}>{g.t.done}/{g.t.total}</span>
							{/if}
						</h2>
					{:else}
						<div class="section-title"><span>{g.label}</span><span>{g.t.done}/{g.t.total}</span></div>
					{/if}
				{/if}
				{#if app.settings.view === 'grid'}
					<div class="grid">
						{#each g.list as r (r.item.id)}
							<ItemCard item={r.item} status={r.status} points={category ? pointsFor(r.item.id) : points(r.item.id) || undefined} short={short.get(r.item.id)} />
						{/each}
					</div>
				{:else}
					<div class="list">
						{#each g.list as r (r.item.id)}
							<ItemRow
								item={r.item}
								status={r.status}
								points={category ? pointsFor(r.item.id) : points(r.item.id) || undefined}
								short={short.get(r.item.id)}
								area={!(category && groupBy === 'area')}
								{category}
							/>
						{/each}
					</div>
				{/if}
			</svelte:element>
		{/each}
	{/if}
</div>

{#if category}
	<Sheet bind:open={jumpOpen} title="Jump to">
		<div class="list jump">
			{#each groups as g, i (g.name)}
				<button class="jump-row" class:here={i === here} aria-current={i === here ? 'true' : undefined} aria-label={`${g.label}, ${g.t.done} of ${g.t.total} done`} onclick={() => jump(i)}>
					<span class="grow">{g.label}</span><span class="n" class:full={g.t.done === g.t.total}>{g.t.done}/{g.t.total}</span>
				</button>
			{/each}
		</div>
	</Sheet>
{/if}

<style>
	.controls {
		position: sticky;
		top: calc(var(--top-h) + var(--safe-t));
		z-index: 5;
		background: color-mix(in srgb, var(--bg) 92%, transparent);
		backdrop-filter: blur(8px);
		margin: 0 -14px 4px;
		padding: 8px 14px 6px;
	}
	/*
	 * A category's header steps aside while the player reads down and comes back on the way up.
	 * It keeps its place in the page (sticky, moved only by a transform), so nothing below it ever
	 * moves; while away it takes no taps, and focus moving into it (the keyboard) brings it back.
	 */
	.controls.category {
		margin-bottom: 0;
		border-bottom: 1px solid transparent;
		transition:
			transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
			border-color 200ms;
	}
	.controls.category.away {
		pointer-events: none;
		transform: translateY(calc(-100% - 1px));
		transition-duration: 160ms;
		transition-timing-function: cubic-bezier(0.4, 0, 1, 1);
	}
	.filters {
		margin-top: 2px;
	}
	/* R38: a chip row that scrolls fades at the edge it can scroll towards. A mask: only the opacity of the colour counts. */
	.filters.fade-r {
		mask-image: linear-gradient(to right, var(--bg) calc(100% - 36px), transparent);
	}
	.filters.fade-l {
		mask-image: linear-gradient(to left, var(--bg) calc(100% - 36px), transparent);
	}
	.filters.fade-l.fade-r {
		mask-image: linear-gradient(to right, transparent, var(--bg) 36px, var(--bg) calc(100% - 36px), transparent);
	}
	.count {
		margin: 0 2px;
	}
	.count strong {
		color: var(--text);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
		gap: 10px;
	}
	.plain {
		display: contents;
	}
	.category .empty {
		margin-top: 8px;
	}
	/*
	 * Section headings stay in view under the header (or the top bar while it is away), each pushed
	 * on by the next. The Label voice, the count with tabular figures, essence once the section is
	 * complete; a hairline only while held.
	 */
	.sec {
		position: sticky;
		top: calc(var(--top-h) + var(--safe-t) + var(--held));
		z-index: 4;
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: var(--tap);
		margin: 8px -14px 0;
		padding: 0 16px;
		background: color-mix(in srgb, var(--bg) 92%, transparent);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid transparent;
		transition:
			top 200ms cubic-bezier(0.22, 1, 0.36, 1),
			border-color 200ms;
	}
	.sec.stuck {
		border-bottom-color: var(--line);
	}
	.sec-btn {
		display: flex;
		align-items: center;
		gap: 6px;
		width: calc(100% + 32px);
		min-height: var(--tap);
		margin: 0 -16px;
		padding: 0 16px;
		font: inherit;
		letter-spacing: inherit;
		text-transform: inherit;
		color: inherit;
		text-align: left;
	}
	.sec-btn:active {
		background: var(--surface-2);
	}
	.sec-btn :global(svg) {
		flex: 0 0 auto;
		color: var(--faint);
	}
	.lab {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.n {
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.02em;
	}
	/* A finished count is lit, as everywhere: found is essence. */
	.n.full {
		color: var(--essence);
	}
	.grp > :global(.list),
	.grp > .grid {
		margin-top: 2px;
	}
	/* A guarded tap (see guard) gets no press answer: the row and its mark stay as they are. */
	.items :global([data-held] .main:active),
	.items :global([data-held] .label:active),
	.items :global([data-held] .art:active) {
		background: transparent;
	}
	.items :global([data-held] .press) {
		transform: none;
	}
	.jump {
		margin-bottom: 6px;
	}
	.jump-row {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		min-height: 52px;
		padding: 0 14px;
		text-align: left;
		color: var(--text);
	}
	.jump-row:active {
		background: var(--surface-2);
	}
	.jump-row .n {
		color: var(--muted);
		font-size: 0.85rem;
	}
	.jump-row .n.full {
		color: var(--essence);
	}
	/* Where you are: the essence hairline, as in Where are you? */
	.jump-row.here {
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--essence) 55%, var(--line-2));
		background: color-mix(in srgb, var(--essence) 9%, transparent);
		border-radius: var(--radius-sm);
	}
	.jump-row.here .grow {
		color: var(--essence);
		font-weight: 600;
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.controls.category,
		.controls.category.away,
		.sec {
			transition: none;
		}
	}
</style>
