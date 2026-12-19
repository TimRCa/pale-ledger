/**
 * Recommendations, spoiler masking, links and search.
 */
import { ITEMS, ITEM_BY_ID, AREAS, AREA_BY_ID, CATEGORY_BY_ID, ACHIEVEMENTS, POINTS_OF_NO_RETURN, CHOICES, ITEMS_BY_AREA, ITEMS_BY_CATEGORY, ACHIEVEMENT_BY_ID } from '#lib/data/index.ts';
import type { AchievementDef, AreaDef, CategoryId, ItemDef, PointOfNoReturn, ChoiceDef } from '#lib/data/types.ts';
import { COMPLETION_ITEM_IDS, DEPENDENTS, itemStatus, choiceTaken, reqMet, achievementRuleMet, type ItemStatus } from './evaluate';
import { isDone, levelOf, NO_LIFT, type Lift, type Profile, type SpoilerLevel } from './progress';
import { hintFor } from '#lib/data/hints.ts';
import { SHOPS, shopOf } from '#lib/data/shops.ts';

/* ------------------------------------------------------------------ links */

export const MAP_SITE = 'https://hollowknightinteractivemap.com';
export const markerUrl = (marker: string) => `${MAP_SITE}/?m=${encodeURIComponent(marker)}`;
export const areaMapUrl = (area: AreaDef) => `${MAP_SITE}/areas/${area.mapSlug}`;
export const wikiUrl = (title: string) => `https://hollowknight.wiki/w/${encodeURI(title.replace(/ /g, '_'))}`;
export const itemWiki = (item: ItemDef) => wikiUrl(item.wiki ?? item.name);
export const wikiFileUrl = (file: string) => wikiUrl(`File:${file}`);

/* ------------------------------------------------------------------ spoilers */

/*
 * What the player knows. Every thing not found yet starts hidden (with protection Full, even the
 * harmless ones), and each opens up in one of these ways:
 *  - the player marked it (or, for an area, went there),
 *  - the game itself showed it: a category's `secret.revealWhen` (the Dreamers after the Dream Nail),
 *    or the stock of a shop the player has bought from (shops.ts),
 *  - the player asked to see more of that one thing, remembered in `Profile.reveal`: only its name
 *    (`name:<id>`, not for big story spoilers), its hint (1) or its full guide (2),
 *  - the page is peeking (the Spoiler-free · Hint · Full guide switch on a list, never remembered),
 *  - the save's spoiler protection (`Profile.lift`) is turned down for everyone of its kind.
 * `level` arguments below are the page's peek; the remembered per-thing level is added on top.
 */

/*
 * Spoiler protection of the active save (More → Spoiler protection). The app registers a getter,
 * so a component that asks what is known re-renders when the player changes it.
 */
let liftSource: () => Lift | undefined = () => NO_LIFT;
/** Read the spoiler protection from here on (the app passes its active profile's; tests can pass anything). */
export function useLift(source: () => Lift | undefined) {
	liftSource = source;
}
export const lift = (): Lift => liftSource() ?? NO_LIFT;

/** Whether something with a spoiler tier may be shown at this level. */
export function revealed(item: { spoiler?: number }, level: SpoilerLevel, done = false): boolean {
	return done || (item.spoiler ?? 0) <= level;
}

/**
 * Whether the name of a thing not found yet shows at this level. Unlike `revealed`, even a
 * harmless name needs at least a hint (or protection Light): Full hides every name.
 */
export const nameRevealed = (item: { spoiler?: number }, level: SpoilerLevel): boolean => level >= Math.max(1, item.spoiler ?? 0);

/** Keys for the remembered spoiler level of things that are not items. */
export const revealKey = {
	achievement: (id: string) => `ach:${id}`,
	area: (id: string) => `area:${id}`,
	warning: (id: string) => `warn:${id}`,
	/** Only the name of an item (value 1), without its hint. */
	name: (id: string) => `name:${id}`,
	/** The whisper of an item (value 1): the step before its hint. */
	whisper: (id: string) => `whisper:${id}`
};

/** The spoiler level the player chose for one thing (an item id or a `revealKey`). 0 when never asked. */
export function remembered(p: Profile | undefined, key: string): SpoilerLevel {
	return (p?.reveal?.[key] ?? 0) as SpoilerLevel;
}

/** What the player asked to see of one thing: the page's peek or the level they chose for it. */
const asked = (p: Profile | undefined, key: string, level: SpoilerLevel) => Math.max(level, remembered(p, key)) as SpoilerLevel;

/**
 * The level a thing's name is seen at: what the player asked for, and the save's protection for names.
 * Only for names: the name protection never names a secret category (that has its own switch).
 */
const peek = (p: Profile | undefined, key: string, level: SpoilerLevel) => {
	const l = lift();
	const global = key.startsWith('ach:') ? l.achievements : key.includes(':') ? 0 : l.names;
	return Math.max(asked(p, key, level), global) as SpoilerLevel;
};

/** Whether the player knows the area: visited, something marked there, its name asked for, or harmless. */
export function areaKnown(area: AreaDef, level: SpoilerLevel, p: Profile): boolean {
	if (lift().areas) return true;
	return revealed(area, peek(p, revealKey.area(area.id), level), p.lastArea === area.id || (ITEMS_BY_AREA.get(area.id) ?? []).some((i) => levelOf(p, i.id) > 0));
}

/** Whether the player knows that a category exists. Only categories marked `secret` can be unknown. */
export function categoryKnown(id: CategoryId, p: Profile, level: SpoilerLevel = 0): boolean {
	const c = CATEGORY_BY_ID.get(id)!;
	const s = c.secret;
	if (!s || level >= 1 || lift().categories) return true;
	if (s.knownWhen && reqMet(s.knownWhen, p)) return true;
	if (s.area && areaKnown(AREA_BY_ID.get(s.area)!, 0, p)) return true;
	return (ITEMS_BY_CATEGORY.get(id) ?? []).some((i) => levelOf(p, i.id) > 0);
}

const SHOP_ITEMS = new Map(SHOPS.map((s) => [s.id, ITEMS.filter((i) => shopOf(i) === s)]));

/** Whether the player has bought something in a shop, and so has seen what it sells. */
export function shopSeen(shopId: string, p: Profile): boolean {
	return (SHOP_ITEMS.get(shopId) ?? []).some((i) => levelOf(p, i.id) > 0);
}

/**
 * Whether the game has already shown this element by name: its category's `revealWhen`, or it is
 * on sale right now in a shop the player has bought from.
 */
export function shownByGame(item: ItemDef, p: Profile): boolean {
	const r = CATEGORY_BY_ID.get(item.category)!.secret?.revealWhen;
	if (r && reqMet(r, p)) return true;
	const shop = shopOf(item);
	return !!shop && shopSeen(shop.id, p) && (!item.requires || reqMet(item.requires, p));
}

/** Whether the player asked to see only this item's name. Never for big story spoilers. */
const nameAsked = (item: ItemDef, p: Profile) => (item.spoiler ?? 0) < 2 && remembered(p, revealKey.name(item.id)) > 0;

/**
 * Whether an item's name and details may be shown: marked, shown by the game, its name asked for,
 * or its spoiler tier is covered by the page's peek, the level the player chose for it or the
 * save's protection (and its category is known).
 */
export function itemKnown(item: ItemDef, level: SpoilerLevel, p?: Profile): boolean {
	if (!p) return nameRevealed(item, level);
	if (levelOf(p, item.id) > 0 || shownByGame(item, p)) return true;
	if (!categoryKnown(item.category, p, asked(p, item.id, level))) return false;
	if (nameAsked(item, p)) return true;
	return nameRevealed(item, peek(p, item.id, level)) && !namesUnknownPlace(item, asked(p, item.id, level), p);
}

/** Kinds of thing whose name is the place where it is: a bench, a stag station, a tram or lift stop, an area's map. */
const PLACE_NAMED = new Set<CategoryId>(['bench', 'stag', 'travel', 'map']);

/**
 * Whether a thing's name would say where it is, in a place the player has not found: its area or a
 * spot in it ("Grub (Kingdom's Edge camp)", "Map: Deepnest", "Stag Station: Distant Village"), or
 * another area it leads to ("Tram: Kingdom's Edge side"). Such a name stays hidden like any other
 * until the place is known, the name is asked for or the thing is marked, so the Area names
 * protection holds even where names are shown. `level` is what was asked for this thing.
 */
function namesUnknownPlace(item: ItemDef, level: SpoilerLevel, p: Profile): boolean {
	const own = AREA_BY_ID.get(item.area)!;
	const placed = PLACE_NAMED.has(item.category) || (!!item.place && item.name.includes(item.place)) || item.name.includes(own.name);
	if (placed && !areaKnown(own, level, p)) return true;
	return AREAS.some((a) => a !== own && item.name.includes(a.name) && !areaKnown(a, level, p));
}

/**
 * Whether a thing's area (and so the spot in it) may be said beside it: the player knows the area,
 * counting what was asked for this one thing. Everywhere a thing is listed with its place.
 */
export function areaShown(item: ItemDef, level: SpoilerLevel, p: Profile): boolean {
	return areaKnown(AREA_BY_ID.get(item.area)!, asked(p, item.id, level), p);
}

/**
 * Whether a hidden item's name may be shown on its own with one tap: its category is known, it is
 * no big story spoiler, and nothing shows it yet.
 */
export function canAskName(item: ItemDef, level: SpoilerLevel, p: Profile): boolean {
	return (item.spoiler ?? 0) < 2 && !itemKnown(item, level, p) && categoryKnown(item.category, p, asked(p, item.id, level));
}

/** Whether only the name was asked for (so Hide has something to take back even with no hint open). */
export function nameOnly(item: ItemDef, p: Profile): boolean {
	return nameAsked(item, p) && remembered(p, item.id) === 0;
}

/**
 * Whether the player knows the item without having asked to see it (no peek, no name, hint or
 * guide opened): marked, shown by the game, or its name is not hidden with the save's protection.
 */
export function knownWithoutAsking(item: ItemDef, p: Profile): boolean {
	if (levelOf(p, item.id) > 0 || shownByGame(item, p)) return true;
	return categoryKnown(item.category, p, 0) && nameRevealed(item, lift().names) && !namesUnknownPlace(item, 0, p);
}

/** The category name of an item, or undefined while the player does not know the category. */
export function categoryOf(item: ItemDef, level: SpoilerLevel, p: Profile): string | undefined {
	return itemKnown(item, level, p) || categoryKnown(item.category, p, asked(p, item.id, level)) ? CATEGORY_BY_ID.get(item.category)!.name : undefined;
}

/** A category's name for lists of categories. */
export function categoryName(id: CategoryId, level: SpoilerLevel, p: Profile): string {
	return categoryKnown(id, p, level) ? CATEGORY_BY_ID.get(id)!.name : 'Undiscovered category';
}

export const SOMETHING = 'Something undiscovered';

export function displayName(item: ItemDef, level: SpoilerLevel, p?: Profile): string {
	if (itemKnown(item, level, p)) return item.name;
	if (p && !categoryKnown(item.category, p, asked(p, item.id, level))) return SOMETHING;
	return `Undiscovered ${CATEGORY_BY_ID.get(item.category)!.noun}`;
}

/** Whether an achievement's items belong to a category the player does not know yet. */
function achievementSecret(a: AchievementDef, p: Profile, level: SpoilerLevel): boolean {
	const first = a.related.map((id) => ITEM_BY_ID.get(id)).find(Boolean);
	return !!first && !categoryKnown(first.category, p, level);
}

/**
 * Whether an achievement's name may be shown: confirmed, or everything it asks for is marked (the
 * player has done it, so the game has shown it), or asked for like any other hidden thing.
 */
export function achievementKnown(a: AchievementDef, level: SpoilerLevel, p?: Profile): boolean {
	if (!p) return revealed(a, level);
	if (p.achievements[a.id] || achievementRuleMet(a.rule, p)) return true;
	return !achievementSecret(a, p, asked(p, revealKey.achievement(a.id), level)) && revealed(a, peek(p, revealKey.achievement(a.id), level));
}

/** Whether even the achievement's group and hint would give a hidden category away. */
export function achievementVeiled(a: AchievementDef, level: SpoilerLevel, p: Profile): boolean {
	return !achievementKnown(a, level, p) && achievementSecret(a, p, asked(p, revealKey.achievement(a.id), level));
}

export function achievementName(a: AchievementDef, level: SpoilerLevel, p?: Profile): string {
	return achievementKnown(a, level, p) ? a.name : 'Hidden achievement';
}

/** Guide text for the spoiler level: full instructions, a nudge in the right direction, or only the area. */
export function guideText(item: ItemDef, level: SpoilerLevel): { text: string; kind: 'full' | 'hint' | 'none' } {
	if (level === 2) return { text: item.how, kind: 'full' };
	if (level === 1) return { text: hintFor(item), kind: 'hint' };
	return { text: `Somewhere in ${AREA_BY_ID.get(item.area)!.name}.`, kind: 'none' };
}

/* ------------------------------------------------------------------ recommendations */

export interface Warning {
	pnr?: PointOfNoReturn;
	choice?: ChoiceDef;
	pending: ItemDef[];
}

/** Irreversible steps that are reachable now while items that must come first are still open. */
export function warnings(p: Profile): Warning[] {
	const out: Warning[] = [];
	for (const pnr of POINTS_OF_NO_RETURN) {
		if (pnr.triggers.some((t) => levelOf(p, t) > 0)) continue;
		const reachable = pnr.triggers.some((t) => {
			const s = itemStatus(p, ITEM_BY_ID.get(t)!);
			return s === 'available' || s === 'partial';
		});
		const pending = pnr.doFirst.map((id) => ITEM_BY_ID.get(id)!).filter((i) => !isDone(p, i) && itemStatus(p, i) !== 'excluded');
		if (reachable && pending.length) out.push({ pnr, pending });
	}
	for (const c of CHOICES) {
		if (choiceTaken(p, c.id) >= 0) continue;
		const reachable = c.options.some((o) => {
			const s = itemStatus(p, ITEM_BY_ID.get(o.item)!);
			return s === 'available';
		});
		if (reachable) out.push({ choice: c, pending: c.doFirst.map((id) => ITEM_BY_ID.get(id)!).filter((i) => !isDone(p, i)) });
	}
	return out;
}

const ACH_ITEMS = new Set(ACHIEVEMENTS.flatMap((a) => a.related));

export interface Suggestion {
	item: ItemDef;
	status: ItemStatus;
	reasons: string[];
	score: number;
}

/** How much an open item matters right now, and why (completion, achievement, what it opens, missable). */
export function priority(p: Profile, item: ItemDef): { score: number; reasons: string[] } {
	const reasons: string[] = [];
	let score = 0;
	if (COMPLETION_ITEM_IDS.has(item.id)) {
		score += 4;
		reasons.push('Completion');
	}
	if (ACH_ITEMS.has(item.id)) {
		score += 3;
		reasons.push('Achievement');
	}
	const opens = (DEPENDENTS.get(item.id) ?? []).filter((d) => !isDone(p, ITEM_BY_ID.get(d)!)).length;
	if (opens) {
		score += Math.min(opens, 6);
		reasons.push(`Opens ${opens}`);
	}
	if (item.missable) {
		score += 3;
		reasons.push('Missable');
	}
	if (['ability', 'spell', 'key', 'dream-nail'].includes(item.category)) score += 2;
	if (p.lastArea && item.area === p.lastArea) score += 1;
	if (['bench', 'travel', 'journal', 'chest'].includes(item.category)) score -= 2;
	return { score, reasons };
}

/** Ranked next steps: reachable, open items that matter most. */
export function suggestions(p: Profile, opts: { area?: string; notArea?: string; categories?: CategoryId[]; filter?: (item: ItemDef) => boolean; limit?: number } = {}): Suggestion[] {
	const out: Suggestion[] = [];
	for (const item of ITEMS) {
		if (item.everything === false) continue;
		if (opts.categories?.length && !opts.categories.includes(item.category)) continue;
		if (opts.filter && !opts.filter(item)) continue;
		const status = itemStatus(p, item);
		if (status !== 'available' && status !== 'partial') continue;
		const inArea = (a: string) => item.area === a || item.extraAreas?.includes(a as never);
		if (opts.area && !inArea(opts.area)) continue;
		if (opts.notArea && inArea(opts.notArea)) continue;
		out.push({ item, status, ...priority(p, item) });
	}
	return out.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name)).slice(0, opts.limit ?? 8);
}

/* ------------------------------------------------------------------ search */

const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[’'`]/g, '')
		.replace(/[^a-z0-9#]+/g, ' ')
		.trim();

interface Entry {
	kind: 'item' | 'achievement' | 'area';
	id: string;
	name: string;
	aliases: string[];
	context: string;
	spoiler: number;
}

const INDEX: (Entry & { n: string; a: string[]; c: string })[] = [
	...ITEMS.map((i) => ({ kind: 'item' as const, id: i.id, name: i.name, aliases: i.aliases ?? [], context: `${CATEGORY_BY_ID.get(i.category)!.name} ${AREA_BY_ID.get(i.area)!.name} ${i.place ?? ''} ${i.group ?? ''}`, spoiler: i.spoiler ?? 0 })),
	...ACHIEVEMENTS.map((a) => ({ kind: 'achievement' as const, id: a.id, name: a.name, aliases: [a.steamKey.replace(/_/g, ' ')], context: `Achievement ${a.group}`, spoiler: a.spoiler })),
	...AREAS.map((a) => ({ kind: 'area' as const, id: a.id, name: a.name, aliases: a.aliases ?? [], context: 'Area', spoiler: a.spoiler ?? 0 }))
].map((e) => ({ ...e, n: norm(e.name), a: e.aliases.map(norm), c: norm(e.context) }));

export interface SearchHit {
	kind: Entry['kind'];
	id: string;
	name: string;
	context: string;
	score: number;
	/** The query is exactly the name or an alias: the player already knows what it is called. */
	exact: boolean;
}

/**
 * Live search over names, aliases, areas and categories. Things the player does not know yet only
 * match on their exact name, an alias, or the start of their name (4+ letters), never via area or
 * category, so a search never suggests what you have not heard of.
 */
export function search(query: string, level: SpoilerLevel, p?: Profile, limit = 60): SearchHit[] {
	const q = norm(query);
	if (!q) return [];
	const words = q.split(' ');
	const hits: SearchHit[] = [];
	for (const e of INDEX) {
		const known = !p
			? e.spoiler <= level
			: e.kind === 'item'
				? itemKnown(ITEM_BY_ID.get(e.id)!, level, p)
				: e.kind === 'achievement'
					? achievementKnown(ACHIEVEMENT_BY_ID.get(e.id)!, level, p)
					: areaKnown(AREA_BY_ID.get(e.id as AreaDef['id'])!, level, p);
		const exact = e.n === q || e.a.includes(q);
		let score = 0;
		if (known) {
			if (e.n === q) score = 120;
			else if (e.n.startsWith(q)) score = 100;
			else if (e.n.split(' ').some((w) => w.startsWith(q))) score = 85;
			else if (e.n.includes(q)) score = 70;
			else if (e.a.some((a) => a.startsWith(q) || a.includes(` ${q}`))) score = 60;
			else if (words.every((w) => e.n.includes(w) || e.a.some((a) => a.includes(w)) || e.c.includes(w))) score = words.some((w) => e.n.includes(w)) ? 45 : 25;
		} else if (q.length >= 4 && (exact || e.n.startsWith(q))) {
			score = 50;
		}
		if (score) {
			if (e.kind === 'area') score += 5;
			hits.push({ kind: e.kind, id: e.id, name: e.name, context: e.context, score, exact });
		}
	}
	return hits.sort((a, b) => b.score - a.score || a.name.length - b.name.length).slice(0, limit);
}
