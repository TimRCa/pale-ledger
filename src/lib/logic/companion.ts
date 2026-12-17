/**
 * Companion logic: what matters where the player is standing, what just opened up, what the
 * last session brought, and the preset groups for the Tracker. Pure functions over (data, profile).
 */
import { ACHIEVEMENTS, AREAS, AREA_BY_ID, CATEGORIES, CHOICES, COMPLETION, ITEMS, ITEMS_BY_AREA, ITEM_BY_ID, POINTS_OF_NO_RETURN } from '#lib/data/index.ts';
import type { AchievementDef, AreaDef, AreaId, CategoryId, ChoiceDef, ItemDef, PointOfNoReturn } from '#lib/data/types.ts';
import { DEPENDENTS, achievementStatus, impliedBy, choiceTaken, completion, completionCategory, itemStatus, reqMet, ruleItems, tally, type AchievementStatus, type ItemStatus, type Tally } from './evaluate';
import { priority } from './guide';
import { isDone, levelOf, type LogEntry, type Profile } from './progress';

const isOpen = (s: ItemStatus) => s === 'available' || s === 'partial';
const inArea = (item: ItemDef, area: string) => item.area === area || !!item.extraAreas?.includes(area as AreaId);

/* ------------------------------------------------------------------ what you track */

/**
 * What the player tracks: whole categories, plus (when achievements are tracked) every item that
 * still helps toward an achievement this save can earn. Functions also take a plain category list.
 */
export interface Focus {
	categories: CategoryId[];
	items?: Set<string>;
}
type FocusArg = Focus | CategoryId[] | undefined;

const norm = (f: FocusArg): Focus | undefined => (Array.isArray(f) ? (f.length ? { categories: f } : undefined) : f);
/** Whether an item is in focus (everything is when nothing is tracked). */
export const inFocus = (item: ItemDef, f: FocusArg): boolean => {
	const x = norm(f);
	return !x || x.categories.includes(item.category) || !!x.items?.has(item.id);
};
/** Tracked on purpose (its whole category), as opposed to everything. */
const explicit = (item: ItemDef, f: FocusArg) => !!norm(f)?.categories.includes(item.category);

/** Achievements still open on this save (not confirmed, not ruled out, not for another save). */
const OPEN_ACH: AchievementStatus[] = ['ready', 'available', 'locked'];

/** Items that still help toward an open achievement: its rule's items, or a whole category for "collect n" rules. */
export function achievementItemIds(p: Profile): Set<string> {
	const pct = completion(p).percent;
	const out = new Set<string>();
	for (const a of ACHIEVEMENTS) {
		if (!OPEN_ACH.includes(achievementStatus(a, p, pct))) continue;
		for (const id of [...ruleItems(a.rule), ...a.related]) out.add(id);
		const counts = a.rule.kind === 'count' ? [a.rule] : a.rule.kind === 'and' ? a.rule.rules.filter((r) => r.kind === 'count') : [];
		for (const r of counts) for (const i of ITEMS) if (i.category === (r as { category: CategoryId }).category) out.add(i.id);
	}
	return out;
}

/** The player's focus from their settings, or undefined when nothing is tracked. */
export function makeFocus(p: Profile, categories: CategoryId[], achievements: boolean): Focus | undefined {
	if (!categories.length && !achievements) return undefined;
	return { categories, items: achievements ? achievementItemIds(p) : undefined };
}

/**
 * Whether an achievement belongs to what the player tracks: all of them when achievements are
 * tracked, else those about a tracked category (e.g. the boss achievements when tracking bosses).
 */
export function achievementInFocus(a: AchievementDef, categories: CategoryId[], achievements: boolean): boolean {
	if (achievements || !categories.length) return true;
	return achievementItems(a).some((i) => categories.includes(i.category));
}

/** Items an achievement is about (for its picture and "only this area"). */
export function achievementItems(a: AchievementDef): ItemDef[] {
	const ids = [...ruleItems(a.rule), ...a.related];
	const list = ids.map((id) => ITEM_BY_ID.get(id)).filter((i): i is ItemDef => !!i);
	if (a.rule.kind === 'count') {
		const cat = a.rule.category;
		list.push(...ITEMS.filter((i) => i.category === cat));
	}
	return [...new Set(list)];
}

/* ------------------------------------------------------------------ where you are */

export interface HereRow {
	item: ItemDef;
	status: ItemStatus;
	score: number;
	reasons: string[];
}

export interface HereView {
	area: AreaDef;
	/** Open and reachable here, most useful first. */
	reachable: HereRow[];
	/** Probably reachable (approximate requirements or the area's usual way in not met). */
	maybe: HereRow[];
	/** Here, but something is still needed first. */
	later: HereRow[];
	tally: Tally;
	pnrs: PointOfNoReturn[];
	choices: ChoiceDef[];
}

/** Everything about one area for the Here screen, limited to the tracked categories when `focus` is given. */
export function hereView(p: Profile, areaId: AreaId, focus?: FocusArg): HereView {
	const area = AREA_BY_ID.get(areaId) ?? AREAS[0];
	const all = ITEMS_BY_AREA.get(area.id) ?? [];
	const items = all.filter((i) => inFocus(i, focus));
	const rows: HereRow[] = [];
	for (const item of items) {
		const status = itemStatus(p, item);
		if (status === 'done' || status === 'excluded' || status === 'missed') continue;
		// Reference-only entries (hitless runs) only show up when their category is tracked on purpose.
		if (item.everything === false && !explicit(item, focus)) continue;
		rows.push({ item, status, ...priority(p, item) });
	}
	const byScore = (a: HereRow, b: HereRow) => b.score - a.score || a.item.name.localeCompare(b.item.name);
	const ids = new Set(all.map((i) => i.id));
	return {
		area,
		reachable: rows.filter((r) => isOpen(r.status)).sort(byScore),
		maybe: rows.filter((r) => r.status === 'uncertain').sort(byScore),
		later: rows.filter((r) => r.status === 'locked').sort(byScore),
		tally: tally(
			p,
			items.filter((i) => i.everything !== false || explicit(i, focus)).filter((i) => itemStatus(p, i) !== 'excluded')
		),
		pnrs: POINTS_OF_NO_RETURN.filter((x) => !x.triggers.some((t) => levelOf(p, t) > 0) && [...x.triggers, ...x.doFirst].some((t) => ids.has(t))),
		choices: CHOICES.filter((c) => choiceTaken(p, c.id) < 0 && (c.area === area.id || c.options.some((o) => ids.has(o.item))))
	};
}

export interface AreaChoice {
	area: AreaDef;
	open: boolean;
	tally: Tally;
	/** Reachable open items here (in focus). */
	reachable: number;
	/** Last time something here was marked, 0 if never. */
	lastSeen: number;
}

/** Every area with what is left and reachable there, for the area picker and "where to next". */
export function areaChoices(p: Profile, focus?: FocusArg): AreaChoice[] {
	const seen = new Map<string, number>();
	for (const e of p.log ?? []) {
		const it = ITEM_BY_ID.get(e.id);
		if (it) seen.set(it.area, Math.max(seen.get(it.area) ?? 0, e.at));
	}
	return AREAS.map((area) => {
		const items = (ITEMS_BY_AREA.get(area.id) ?? []).filter((i) => i.everything !== false && inFocus(i, focus));
		let reachable = 0;
		for (const i of items) if (isOpen(itemStatus(p, i))) reachable++;
		return { area, open: reqMet(area.requires, p), tally: tally(p, items), reachable, lastSeen: seen.get(area.id) ?? 0 };
	});
}

/** Whether an area's name may be shown: always once something there is marked. */
export { areaKnown } from './guide';

/** Best areas to head to next: most reachable things left, excluding the current one. */
export function whereNext(p: Profile, focus?: FocusArg, limit = 3): AreaChoice[] {
	return areaChoices(p, focus)
		.filter((a) => a.area.id !== p.lastArea && a.reachable > 0)
		.sort((a, b) => b.reachable - a.reachable)
		.slice(0, limit);
}

/** The area Here starts in: the remembered one, else the area of the latest mark, else King's Pass. */
export function currentArea(p: Profile): AreaId {
	if (p.lastArea && AREA_BY_ID.has(p.lastArea as AreaId)) return p.lastArea as AreaId;
	const last = p.log?.at(-1);
	const it = last ? ITEM_BY_ID.get(last.id) : undefined;
	return it?.area ?? 'kings-pass';
}

/** The area to follow to after marking `item`: stay if the item also belongs to the current area. */
export function followArea(item: ItemDef, current?: string): AreaId {
	return current && inArea(item, current) ? (current as AreaId) : item.area;
}

/* ------------------------------------------------------------------ you might have missed */

/** Marks that can have something to pick up right after them: fights. */
const FOLLOW_SOURCES: CategoryId[] = ['boss', 'warrior', 'dreamer', 'colosseum', 'grimm'];
/** Never suggested as a follow-up: they come with the fight itself, or are other fights and goals. */
const NOT_FOLLOW_UPS: CategoryId[] = ['journal', 'boss', 'warrior', 'dreamer', 'ending', 'hall-of-gods', 'pantheon', 'colosseum'];

export interface FollowUp {
	item: ItemDef;
	/** `reward`: only got by winning this fight. `nearby`: in the same area and needed this fight. */
	kind: 'reward' | 'nearby';
}

/**
 * "Did you also get…?" after a fight: its rewards, and things in the same area that the fight
 * opened (reachable now, not reachable without it). Only open items, never ones the player
 * waved off; at most `limit`.
 */
export function followUps(p: Profile, sourceId: string, limit = 3, focus?: Focus): FollowUp[] {
	const src = ITEM_BY_ID.get(sourceId);
	if (!src || !FOLLOW_SOURCES.includes(src.category) || levelOf(p, sourceId) === 0) return [];
	const waved = new Set((p.dismissed ?? []).filter((k) => k.startsWith(`${sourceId}>`)).map((k) => k.slice(sourceId.length + 1)));
	const open = (i: ItemDef) => {
		// Choices are the player's call: never nudge toward one side.
		if (isDone(p, i) || waved.has(i.id) || (focus && !inFocus(i, focus)) || i.everything === false || i.choice || NOT_FOLLOW_UPS.includes(i.category)) return false;
		const s = itemStatus(p, i);
		return s !== 'excluded' && s !== 'missed';
	};
	const out: FollowUp[] = [];
	for (const i of ITEMS) if (i.implies?.includes(sourceId) && open(i)) out.push({ item: i, kind: 'reward' });
	// Only what the fight itself opened, judged as things stood when it was marked: a later mark
	// (an ability, say) that opens more things behind an old fight must not bring its card back.
	const then = asMarked(p, sourceId);
	const before = withLevels(then, { [sourceId]: 0 });
	for (const id of DEPENDENTS.get(sourceId) ?? []) {
		const i = ITEM_BY_ID.get(id)!;
		if (out.some((o) => o.item.id === id)) continue;
		if (!inArea(i, src.area) && !(src.extraAreas ?? []).some((a) => inArea(i, a))) continue;
		if (open(i) && isOpen(itemStatus(p, i)) && isOpen(itemStatus(then, i)) && !isOpen(itemStatus(before, i))) out.push({ item: i, kind: 'nearby' });
	}
	return out.slice(0, limit);
}

/**
 * The profile as it was right after `id` was last marked: marks logged after it are taken back,
 * with what they implied. Without a logged mark of `id`, the profile as it is.
 */
function asMarked(p: Profile, id: string): Profile {
	const log = p.log ?? [];
	const k = log.findLastIndex((e) => e.id === id && e.level > 0);
	if (k < 0) return p;
	const earlier = log.slice(0, k + 1);
	const levels: Record<string, number> = {};
	const back = (x: string) => {
		if (x !== id) levels[x] = earlier.findLast((e) => e.id === x)?.level ?? 0;
	};
	for (const e of log.slice(k + 1)) {
		back(e.id);
		impliedBy(e.id).forEach(back);
	}
	return withLevels(p, levels);
}

/** Recent fights (newest first) from the given log entries that still have follow-ups. */
export function recentFollowUps(p: Profile, entries: LogEntry[], sources = 2, focus?: Focus): { source: ItemDef; items: FollowUp[] }[] {
	const out: { source: ItemDef; items: FollowUp[] }[] = [];
	const seen = new Set<string>();
	for (const e of [...entries].reverse()) {
		if (seen.has(e.id)) continue;
		seen.add(e.id);
		const items = followUps(p, e.id, 3, focus);
		if (items.length) out.push({ source: ITEM_BY_ID.get(e.id)!, items });
		if (out.length >= sources) break;
	}
	return out;
}

/* ------------------------------------------------------------------ what just opened up */

function withLevels(p: Profile, levels: Record<string, number>): Profile {
	const items = { ...p.items };
	for (const [id, l] of Object.entries(levels)) {
		if (l > 0) items[id] = l;
		else delete items[id];
	}
	return { ...p, items };
}

/** Items that are reachable now but were not before `id` was marked. */
export function opensUp(p: Profile, id: string): ItemDef[] {
	const item = ITEM_BY_ID.get(id);
	if (!item || !isDone(p, item)) return [];
	const before = withLevels(p, { [id]: 0 });
	return ITEMS.filter((i) => i.id !== id && i.everything !== false && isOpen(itemStatus(p, i)) && !isOpen(itemStatus(before, i)));
}

export interface Unlock {
	item: ItemDef;
	at: number;
	opened: ItemDef[];
}

/** The latest marks that opened something up (newest first), from the given log entries. */
export function recentUnlocks(p: Profile, entries: LogEntry[], limit = 2, window = 12): Unlock[] {
	const out: Unlock[] = [];
	const seen = new Set<string>();
	for (const e of [...entries].reverse().slice(0, window)) {
		if (seen.has(e.id)) continue;
		seen.add(e.id);
		const item = ITEM_BY_ID.get(e.id);
		if (!item) continue;
		const opened = opensUp(p, e.id).filter((i) => !isDone(p, i));
		if (opened.length) out.push({ item, at: e.at, opened });
		if (out.length >= limit) break;
	}
	return out;
}

/** How long "new paths" stays on Here: until this many newer marks, or this long after the mark. */
export const PATHS_MARKS = 3;
export const PATHS_TIME = 30 * 60 * 1000;

/** Key in profile.dismissed for a "new paths" card the player closed (per mark, so a later mark shows again). */
export const pathsKey = (u: Unlock): string => `${u.item.id}>paths@${u.at}`;

/**
 * The "new paths" card for Here: the newest of the last few marks that opened something up,
 * limited to the focus, unless it is older than PATHS_TIME or the player closed it.
 */
export function newPaths(p: Profile, entries: LogEntry[], focus?: Focus, now = Date.now()): Unlock | undefined {
	const u = recentUnlocks(p, entries, PATHS_MARKS, PATHS_MARKS).find((x) => x.opened.some((i) => inFocus(i, focus)));
	if (!u || now - u.at > PATHS_TIME || p.dismissed?.includes(pathsKey(u))) return undefined;
	return { ...u, opened: u.opened.filter((i) => inFocus(i, focus)) };
}

/* ------------------------------------------------------------------ sessions */

/** A break longer than this starts a new session. */
export const SESSION_GAP = 90 * 60 * 1000;

export interface Session {
	start: number;
	end: number;
	entries: LogEntry[];
	/** Items marked in the session that are still marked. */
	items: ItemDef[];
	areas: AreaId[];
	/** Completion % gained in the session. */
	gained: number;
}

function groupLog(log: LogEntry[]): LogEntry[][] {
	const groups: LogEntry[][] = [];
	for (const e of log) {
		const g = groups.at(-1);
		if (g && e.at - g.at(-1)!.at <= SESSION_GAP) g.push(e);
		else groups.push([e]);
	}
	return groups;
}

function summarize(p: Profile, entries: LogEntry[], now: number): Session {
	const first = new Map<string, number>();
	for (const e of entries) if (!first.has(e.id)) first.set(e.id, e.level - 1);
	const items = [...first.keys()].map((id) => ITEM_BY_ID.get(id)).filter((i): i is ItemDef => !!i && levelOf(p, i.id) > 0);
	const areas = [...new Set(items.map((i) => i.area))];
	const before = completion(withLevels(p, Object.fromEntries(first))).percent;
	return { start: entries[0].at, end: entries.at(-1)!.at, entries, items, areas, gained: Math.max(0, now - before) };
}

/** The log split into play sessions, oldest first. */
export function sessions(p: Profile): Session[] {
	const now = completion(p).percent;
	return groupLog(p.log ?? []).map((g) => summarize(p, g, now));
}

/** The newest session, and whether it is still going (last mark within the session gap). */
export function latestSession(p: Profile, at = Date.now()): { session: Session; ongoing: boolean } | undefined {
	const g = groupLog(p.log ?? []).at(-1);
	if (!g) return undefined;
	const session = summarize(p, g, completion(p).percent);
	return { session, ongoing: at - session.end <= SESSION_GAP };
}

/* ------------------------------------------------------------------ tracker presets */

export interface Preset {
	id: string;
	name: string;
	description: string;
	categories: CategoryId[];
	/** Also track the 63 achievements. */
	achievements?: boolean;
}

/** Categories in checklist order. */
export const categoryOrder = (cats: CategoryId[]): CategoryId[] => CATEGORIES.map((c) => c.id).filter((c) => cats.includes(c));

const COMPLETION_CATS = (): CategoryId[] => categoryOrder([...new Set(COMPLETION.map(completionCategory))]);

/**
 * What we suggest for a playthrough: everything that counts toward 112%, what leads there
 * (notches and ore to use it, grubs for their rewards, NPC quests that open shops and fights)
 * and the endings. Left out: long lists that are their own goal (journal, Hall of Gods, roots…)
 * and conveniences (maps, benches, stags, relics, chests).
 */
const RECOMMENDED_CATS = (): CategoryId[] => categoryOrder([...COMPLETION_CATS(), 'notch', 'ore', 'grub', 'quest', 'ending']);

export const PRESETS: Preset[] = [
	{ id: 'recommended', name: 'Recommended', description: 'Everything for 112%, plus the notches, ore, grubs and quests that lead there, and the endings.', categories: RECOMMENDED_CATS() },
	{ id: 'bosses-charms', name: 'Bosses & charms', description: 'Every fight and every charm.', categories: ['boss', 'warrior', 'dreamer', 'charm'] },
	{ id: 'achievements', name: 'Achievement hunter', description: 'All 63 achievements, and on Here what still helps toward them.', categories: [], achievements: true },
	{ id: 'completion', name: '112% essentials', description: 'Only what counts toward the completion percentage.', categories: COMPLETION_CATS() },
	{ id: 'collector', name: 'Collector', description: 'Grubs, mask shards, vessels, ore, notches, relics, eggs and more.', categories: ['grub', 'mask', 'vessel', 'ore', 'notch', 'root', 'relic', 'egg'] },
	{ id: 'explorer', name: 'Explorer', description: 'Maps, benches, stags, trams, keys, secrets and chests.', categories: ['map', 'bench', 'stag', 'travel', 'key', 'secret', 'chest'] },
	{ id: 'hunter', name: 'Hunter', description: "The Hunter's Journal.", categories: ['journal'] },
	{ id: 'godhome', name: 'Godhome', description: 'Pantheons, bindings and the Hall of Gods.', categories: ['pantheon', 'hall-of-gods'] }
];

/** Items of a category in tracker order (charms by number, others as in the dataset). */
export function trackerItems(category: CategoryId): ItemDef[] {
	const list = ITEMS.filter((i) => i.category === category);
	return category === 'charm' ? [...list].sort((a, b) => a.charm!.number - b.charm!.number) : list;
}
