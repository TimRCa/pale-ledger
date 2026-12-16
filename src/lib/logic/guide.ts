/**
 * Recommendations, spoiler masking, links and search.
 */
import { ITEMS, ITEM_BY_ID, AREAS, AREA_BY_ID, CATEGORY_BY_ID, ACHIEVEMENTS, POINTS_OF_NO_RETURN, CHOICES } from '#lib/data/index.ts';
import type { AchievementDef, AreaDef, CategoryId, ItemDef, PointOfNoReturn, ChoiceDef } from '#lib/data/types.ts';
import { COMPLETION_ITEM_IDS, DEPENDENTS, itemStatus, choiceTaken, type ItemStatus } from './evaluate';
import { isDone, levelOf, type Profile, type SpoilerLevel } from './progress';

/* ------------------------------------------------------------------ links */

export const MAP_SITE = 'https://hollowknightinteractivemap.com';
export const markerUrl = (marker: string) => `${MAP_SITE}/?m=${encodeURIComponent(marker)}`;
export const areaMapUrl = (area: AreaDef) => `${MAP_SITE}/areas/${area.mapSlug}`;
export const wikiUrl = (title: string) => `https://hollowknight.wiki/w/${encodeURI(title.replace(/ /g, '_'))}`;
export const itemWiki = (item: ItemDef) => wikiUrl(item.wiki ?? item.name);
export const wikiFileUrl = (file: string) => wikiUrl(`File:${file}`);

/* ------------------------------------------------------------------ spoilers */

/** Whether the item's name and details may be shown at this spoiler level. */
export function revealed(item: { spoiler?: number }, level: SpoilerLevel, done = false): boolean {
	return done || (item.spoiler ?? 0) <= level;
}

export function displayName(item: ItemDef, level: SpoilerLevel, p?: Profile): string {
	const done = p ? levelOf(p, item.id) > 0 : false;
	if (revealed(item, level, done)) return item.name;
	return `Undiscovered ${CATEGORY_BY_ID.get(item.category)!.noun}`;
}

export function achievementName(a: AchievementDef, level: SpoilerLevel, unlocked: boolean): string {
	return revealed(a, level, unlocked) ? a.name : 'Hidden achievement';
}

/** Guide text for the spoiler level: full instructions, a hint, or nothing. */
export function guideText(item: ItemDef, level: SpoilerLevel): { text: string; kind: 'full' | 'hint' | 'none' } {
	if (level === 2) return { text: item.how, kind: 'full' };
	if (level === 1) return { text: item.hint ?? `Look around ${AREA_BY_ID.get(item.area)!.name}${item.place ? ` (${item.place})` : ''}.`, kind: 'hint' };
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
}

/**
 * Live search over names, aliases, areas and categories. Entries above the spoiler level only
 * match on their exact name or alias (you already know it), and never via area or category.
 */
export function search(query: string, level: SpoilerLevel, p?: Profile, limit = 60): SearchHit[] {
	const q = norm(query);
	if (!q) return [];
	const words = q.split(' ');
	const hits: SearchHit[] = [];
	for (const e of INDEX) {
		const known = e.spoiler <= level || (p && e.kind === 'item' && levelOf(p, e.id) > 0) || (p && e.kind === 'achievement' && !!p.achievements[e.id]);
		let score = 0;
		if (known) {
			if (e.n === q) score = 120;
			else if (e.n.startsWith(q)) score = 100;
			else if (e.n.split(' ').some((w) => w.startsWith(q))) score = 85;
			else if (e.n.includes(q)) score = 70;
			else if (e.a.some((a) => a.startsWith(q) || a.includes(` ${q}`))) score = 60;
			else if (words.every((w) => e.n.includes(w) || e.a.some((a) => a.includes(w)) || e.c.includes(w))) score = words.some((w) => e.n.includes(w)) ? 45 : 25;
		} else if (q.length >= 4 && (e.n === q || e.a.includes(q) || e.n.startsWith(q))) {
			score = 50;
		}
		if (score) {
			if (e.kind === 'area') score += 5;
			hits.push({ kind: e.kind, id: e.id, name: e.name, context: e.context, score });
		}
	}
	return hits.sort((a, b) => b.score - a.score || a.name.length - b.name.length).slice(0, limit);
}
