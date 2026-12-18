/**
 * Pure evaluation of a profile against the dataset: completion %, requirements, item status,
 * exclusive choices, missable content and achievement status. No side effects.
 */
import {
	ITEMS,
	ITEM_BY_ID,
	AREA_BY_ID,
	COMPLETION,
	ACHIEVEMENTS,
	CHOICES,
	POINTS_OF_NO_RETURN,
	CATEGORIES
} from '#lib/data/index.ts';
import type { AchievementDef, AchievementRule, CategoryId, CompletionEntry, CompletionRule, ItemDef, Req } from '#lib/data/types.ts';
import { isDone, levelOf, maxLevel, reached, type Profile } from './progress';

/* ------------------------------------------------------------------ counting */

export function countCategory(p: Profile, category: CategoryId, level?: number): number {
	const items = ITEMS.filter((i) => i.category === category);
	if (category === 'charm') {
		// Charm variants share a slot: count distinct charm numbers.
		return new Set(items.filter((i) => isDone(p, i)).map((i) => i.charm!.number)).size;
	}
	return items.filter((i) => reached(p, i, level)).length;
}

export function totalInCategory(category: CategoryId): number {
	if (category === 'charm') return new Set(ITEMS.filter((i) => i.category === 'charm').map((i) => i.charm!.number)).size;
	return ITEMS.filter((i) => i.category === category).length;
}

/* ------------------------------------------------------------------ requirements */

export function reqMet(req: Req | undefined, p: Profile): boolean {
	if (!req) return true;
	if (typeof req === 'string') {
		if (req.startsWith('count:')) {
			const [, cat, n] = req.split(':');
			return countCategory(p, cat as CategoryId) >= Number(n);
		}
		const item = ITEM_BY_ID.get(req);
		return item ? isDone(p, item) : false;
	}
	if ('all' in req) return req.all.every((r) => reqMet(r, p));
	return req.any.some((r) => reqMet(r, p));
}

/** One unmet requirement: a single item / count, or a set of alternatives. */
export type Missing =
	| { kind: 'item'; id: string }
	| { kind: 'count'; category: CategoryId; need: number; have: number }
	| { kind: 'any'; options: Missing[] }
	| { kind: 'all'; options: Missing[] };

export function missingReqs(req: Req | undefined, p: Profile): Missing[] {
	if (!req || reqMet(req, p)) return [];
	if (typeof req === 'string') {
		if (req.startsWith('count:')) {
			const [, cat, n] = req.split(':');
			return [{ kind: 'count', category: cat as CategoryId, need: Number(n), have: countCategory(p, cat as CategoryId) }];
		}
		return [{ kind: 'item', id: req }];
	}
	if ('all' in req) return req.all.flatMap((r) => missingReqs(r, p));
	// Each option is shown as what it still lacks: one entry, an "all of" group, or the options of a nested "any".
	const options = req.any.flatMap((r): Missing[] => {
		const m = missingReqs(r, p);
		if (m.length === 1) return m[0].kind === 'any' ? m[0].options : m;
		return m.length ? [{ kind: 'all', options: m }] : [];
	});
	return [{ kind: 'any', options }];
}

/** Joins lists of missing requirements, keeping the first of any repeated entry (an item and its area often share one). */
export function mergeMissing(...lists: Missing[][]): Missing[] {
	const seen = new Set<string>();
	return lists.flat().filter((m) => {
		const key = JSON.stringify(m);
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}

/* ------------------------------------------------------------------ choices & missables */

/** item id -> [choice id, option index] */
const SIDE = new Map<string, [string, number]>();
for (const c of CHOICES)
	c.options.forEach((o, i) => {
		for (const id of [o.item, ...(o.includes ?? [])]) SIDE.set(id, [c.id, i]);
	});

function sideDone(p: Profile, choiceId: string, index: number): boolean {
	const c = CHOICES.find((x) => x.id === choiceId)!;
	const o = c.options[index];
	return [o.item, ...(o.includes ?? [])].some((id) => {
		const it = ITEM_BY_ID.get(id);
		return it ? levelOf(p, id) > 0 : false;
	});
}

/** Option index already taken in a choice on this profile, or -1. */
export function choiceTaken(p: Profile, choiceId: string): number {
	const c = CHOICES.find((x) => x.id === choiceId);
	if (!c) return -1;
	return c.options.findIndex((_, i) => sideDone(p, choiceId, i));
}

/** The item belongs to one side of a choice and another side has already happened. */
export function isExcluded(p: Profile, id: string): boolean {
	const side = SIDE.get(id);
	if (!side) return false;
	const [choiceId, index] = side;
	const c = CHOICES.find((x) => x.id === choiceId)!;
	return c.options.some((_, i) => i !== index && sideDone(p, choiceId, i));
}

/** The item had to be done before a point of no return that has already been passed. */
export function isMissed(p: Profile, id: string): boolean {
	const item = ITEM_BY_ID.get(id);
	if (!item || isDone(p, item)) return false;
	return POINTS_OF_NO_RETURN.some((pnr) => pnr.doFirst.includes(id) && pnr.triggers.some((t) => levelOf(p, t) > 0));
}

/* ------------------------------------------------------------------ item status */

export type ItemStatus = 'done' | 'partial' | 'available' | 'uncertain' | 'locked' | 'excluded' | 'missed';

export function itemStatus(p: Profile, item: ItemDef): ItemStatus {
	const lvl = levelOf(p, item.id);
	if (lvl >= maxLevel(item)) return 'done';
	if (isExcluded(p, item.id)) return 'excluded';
	if (isMissed(p, item.id)) return 'missed';
	const own = reqMet(item.requires, p);
	const area = reqMet(AREA_BY_ID.get(item.area)?.requires, p);
	if (own && area) return lvl > 0 ? 'partial' : 'available';
	if (lvl > 0) return 'partial';
	// Area routes are always guidance; approximated requirements are uncertain by definition.
	if (own && !area) return 'uncertain';
	return item.approx ? 'uncertain' : 'locked';
}

export const STATUS_LABEL: Record<ItemStatus, string> = {
	done: 'Done',
	partial: 'In progress',
	available: 'Reachable now',
	uncertain: 'Maybe reachable',
	locked: 'Locked',
	excluded: 'Excluded by a choice',
	missed: 'Missed on this save'
};

export function matchesFilter(status: ItemStatus, filter: 'all' | 'missing' | 'done' | 'available' | 'unavailable'): boolean {
	switch (filter) {
		case 'all':
			return true;
		case 'done':
			return status === 'done';
		case 'missing':
			return status !== 'done';
		case 'available':
			return status === 'available' || status === 'partial' || status === 'uncertain';
		case 'unavailable':
			return status === 'locked' || status === 'excluded' || status === 'missed';
	}
}

/** Items whose `requires` mention this item directly: what finishing it can open up. */
export const DEPENDENTS = new Map<string, string[]>();
function collect(req: Req | undefined, out: Set<string>) {
	if (!req) return;
	if (typeof req === 'string') {
		if (!req.startsWith('count:')) out.add(req);
	} else ('all' in req ? req.all : req.any).forEach((r) => collect(r, out));
}
for (const i of ITEMS) {
	const s = new Set<string>();
	collect(i.requires, s);
	for (const r of s) DEPENDENTS.set(r, [...(DEPENDENTS.get(r) ?? []), i.id]);
}

/* ------------------------------------------------------------------ completion */

function completionRuleMet(rule: CompletionRule, p: Profile): boolean {
	switch (rule.kind) {
		case 'item':
			return isDone(p, ITEM_BY_ID.get(rule.item)!);
		case 'any':
			return rule.items.some((id) => isDone(p, ITEM_BY_ID.get(id)!));
		case 'count':
			return countCategory(p, rule.category) >= rule.atLeast;
	}
}

export interface CompletionResult {
	percent: number;
	max: number;
	entries: { entry: CompletionEntry; done: boolean }[];
	groups: { group: string; done: number; total: number }[];
}

export function completion(p: Profile): CompletionResult {
	const entries = COMPLETION.map((entry) => ({ entry, done: completionRuleMet(entry.rule, p) }));
	const groups: CompletionResult['groups'] = [];
	for (const { entry, done } of entries) {
		let g = groups.find((x) => x.group === entry.group);
		if (!g) groups.push((g = { group: entry.group, done: 0, total: 0 }));
		g.total += entry.percent;
		if (done) g.done += entry.percent;
	}
	return { percent: entries.reduce((s, e) => s + (e.done ? e.entry.percent : 0), 0), max: 112, entries, groups };
}

/** The checklist category a completion entry is tracked in (so every entry lives in exactly one list). */
export function completionCategory(e: CompletionEntry): CategoryId {
	if (e.rule.kind === 'count') return e.rule.category;
	return ITEM_BY_ID.get(e.rule.kind === 'item' ? e.rule.item : e.rule.items[0])!.category;
}

/** Completion per checklist category, in checklist order: done and total percent. */
export function completionByCategory(r: CompletionResult): { category: CategoryId; name: string; done: number; total: number }[] {
	return CATEGORIES.map((c) => {
		const list = r.entries.filter((x) => completionCategory(x.entry) === c.id);
		return {
			category: c.id,
			name: c.name,
			done: list.reduce((s, x) => s + (x.done ? x.entry.percent : 0), 0),
			total: list.reduce((s, x) => s + x.entry.percent, 0)
		};
	}).filter((c) => c.total > 0);
}

/** Items that contribute directly or via a count to completion. */
export const COMPLETION_ITEM_IDS: Set<string> = new Set(
	COMPLETION.flatMap((c) =>
		c.rule.kind === 'item' ? [c.rule.item] : c.rule.kind === 'any' ? c.rule.items : ITEMS.filter((i) => i.category === (c.rule as { category: CategoryId }).category).map((i) => i.id)
	)
);

/** Completion entry ids an item can help with (for the detail view). */
export function completionFor(id: string): CompletionEntry[] {
	const item = ITEM_BY_ID.get(id);
	return COMPLETION.filter((c) => (c.rule.kind === 'item' ? c.rule.item === id : c.rule.kind === 'any' ? c.rule.items.includes(id) : item?.category === c.rule.category));
}

export function anyEndingDone(p: Profile): boolean {
	return ITEMS.some((i) => i.category === 'ending' && isDone(p, i));
}

/* ------------------------------------------------------------------ everything */

export const EVERYTHING_ITEMS = ITEMS.filter((i) => i.everything !== false);

export interface Tally {
	done: number;
	total: number;
}

export function tally(p: Profile, items: ItemDef[]): Tally {
	let done = 0;
	let total = 0;
	for (const i of items) {
		const m = maxLevel(i);
		total += m;
		done += Math.min(levelOf(p, i.id), m);
	}
	return { done, total };
}

/**
 * Everything goal for one save. Once an exclusive choice is made, the side not taken leaves
 * the total, so 100% stays reachable on a single save. Missed items stay in (they were missable).
 */
export function everything(p: Profile): Tally & { byCategory: { id: CategoryId; name: string; tally: Tally }[] } {
	const items = EVERYTHING_ITEMS.filter((i) => !isExcluded(p, i.id));
	return {
		...tally(p, items),
		byCategory: CATEGORIES.map((c) => ({ id: c.id, name: c.name, tally: tally(p, items.filter((i) => i.category === c.id)) })).filter((c) => c.tally.total > 0)
	};
}

/* ------------------------------------------------------------------ achievements */

export function ruleItems(rule: AchievementRule): string[] {
	switch (rule.kind) {
		case 'item':
			return [rule.item];
		case 'any':
		case 'all':
			return rule.items;
		case 'and':
			return rule.rules.flatMap(ruleItems);
		default:
			return [];
	}
}

export function achievementRuleMet(rule: AchievementRule, p: Profile, pct?: number): boolean {
	switch (rule.kind) {
		case 'item':
			return isDone(p, ITEM_BY_ID.get(rule.item)!);
		case 'all':
			return rule.items.every((id) => reached(p, ITEM_BY_ID.get(id)!, rule.level));
		case 'any':
			return rule.items.some((id) => isDone(p, ITEM_BY_ID.get(id)!));
		case 'count':
			return countCategory(p, rule.category, rule.level) >= rule.atLeast;
		case 'completion':
			return (pct ?? completion(p).percent) >= rule.percent && anyEndingDone(p);
		case 'and':
			return rule.rules.every((r) => achievementRuleMet(r, p, pct));
		case 'manual':
			return false;
	}
}

/** Progress towards an achievement, e.g. 12 / 23 grubs. Undefined when not countable. */
export function achievementProgress(a: AchievementDef, p: Profile, pct?: number): Tally | undefined {
	const r = a.rule;
	if (r.kind === 'count') return { done: Math.min(countCategory(p, r.category, r.level), r.atLeast), total: r.atLeast };
	if (r.kind === 'all') return { done: r.items.filter((id) => reached(p, ITEM_BY_ID.get(id)!, r.level)).length, total: r.items.length };
	if (r.kind === 'completion') return { done: Math.min(pct ?? completion(p).percent, r.percent), total: r.percent };
	return undefined;
}

export type AchievementStatus = 'unlocked' | 'ready' | 'available' | 'locked' | 'separate-run' | 'missed';

export const ACHIEVEMENT_STATUS_LABEL: Record<AchievementStatus, string> = {
	unlocked: 'Unlocked',
	ready: 'Looks earned – confirm',
	available: 'Possible now',
	locked: 'Not yet available',
	'separate-run': 'Needs another save',
	missed: 'Not possible on this save'
};

export function achievementStatus(a: AchievementDef, p: Profile, pct?: number): AchievementStatus {
	if (p.achievements[a.id]) return 'unlocked';
	if (a.excludes?.some((x) => p.achievements[x])) return 'missed';
	const items = ruleItems(a.rule);
	if (a.rule.kind === 'item' && (isExcluded(p, a.rule.item) || isMissed(p, a.rule.item))) return 'missed';
	if (a.run === 'steel-soul' && p.kind !== 'steel-soul') return 'separate-run';
	if (a.run === 'speedrun' && p.kind !== 'speedrun' && a.id !== 'speed_completion') return 'separate-run';
	if (achievementRuleMet(a.rule, p, pct)) return 'ready';
	if (items.length === 0) return 'available';
	const open = items.map((id) => ITEM_BY_ID.get(id)!).filter((i) => !isDone(p, i));
	const statuses = open.map((i) => itemStatus(p, i));
	if (a.rule.kind === 'item' || a.rule.kind === 'any') {
		if (statuses.every((s) => s === 'excluded' || s === 'missed')) return 'missed';
		return statuses.some((s) => s === 'available' || s === 'partial' || s === 'uncertain') ? 'available' : 'locked';
	}
	return statuses.some((s) => s === 'available' || s === 'partial' || s === 'uncertain') ? 'available' : 'locked';
}

export function achievementSummary(p: Profile) {
	const pct = completion(p).percent;
	const list = ACHIEVEMENTS.map((a) => ({ a, status: achievementStatus(a, p, pct) }));
	return { list, unlocked: list.filter((x) => x.status === 'unlocked').length, total: ACHIEVEMENTS.length };
}

/** Achievements confirmed on any profile. */
export function globalAchievements(profiles: Profile[]): Map<string, string[]> {
	const out = new Map<string, string[]>();
	for (const p of profiles) for (const id of Object.keys(p.achievements)) out.set(id, [...(out.get(id) ?? []), p.name]);
	return out;
}

/* ------------------------------------------------------------------ toggling helpers */

/**
 * Quests an item cannot be had without: those its `requires` names outright or in an `all`.
 * Alternatives (`any`) are left out, as nothing says which one the player took.
 */
export function requiredQuests(req: Req | undefined, out: string[] = []): string[] {
	if (!req) return out;
	if (typeof req === 'string') {
		if (ITEM_BY_ID.get(req)?.category === 'quest') out.push(req);
	} else if ('all' in req) req.all.forEach((r) => requiredQuests(r, out));
	return out;
}

/** All items implied by finishing `id`, recursively (not including `id`): what it implies, and the quests it requires. */
export function impliedBy(id: string): string[] {
	let hit = IMPLIED.get(id);
	if (!hit) IMPLIED.set(id, (hit = walkImplied(id)));
	return hit.slice();
}
const IMPLIED = new Map<string, string[]>();
function walkImplied(id: string): string[] {
	const seen = new Set<string>();
	const walk = (x: string) => {
		const item = ITEM_BY_ID.get(x);
		for (const y of [...(item?.implies ?? []), ...requiredQuests(item?.requires)]) {
			if (y === id || seen.has(y)) continue;
			seen.add(y);
			walk(y);
		}
	};
	walk(id);
	return [...seen];
}
