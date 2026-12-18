import { describe, expect, it } from 'vitest';
import {
	ITEMS,
	ITEM_BY_ID,
	AREAS,
	CATEGORIES,
	COMPLETION,
	ACHIEVEMENTS,
	CHOICES,
	POINTS_OF_NO_RETURN,
	type Req,
	type AchievementRule,
	type CompletionRule
} from '../../src/lib/data';

function reqIds(r: Req | undefined, out: string[] = []): string[] {
	if (!r) return out;
	if (typeof r === 'string') {
		if (!r.startsWith('count:')) out.push(r);
	} else if ('all' in r) r.all.forEach((x) => reqIds(x, out));
	else r.any.forEach((x) => reqIds(x, out));
	return out;
}
function ruleIds(r: AchievementRule | CompletionRule): string[] {
	switch (r.kind) {
		case 'item':
			return [r.item];
		case 'any':
		case 'all':
			return r.items;
		case 'and':
			return r.rules.flatMap(ruleIds);
		default:
			return [];
	}
}
const byCat = (c: string) => ITEMS.filter((i) => i.category === c);

describe('dataset integrity', () => {
	it('has no duplicate ids', () => {
		const seen = new Set<string>();
		const dupes = ITEMS.map((i) => i.id).filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
		expect(dupes).toEqual([]);
		expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
		expect(new Set(COMPLETION.map((c) => c.id)).size).toBe(COMPLETION.length);
	});

	it('keeps a fight\'s reward locked until the fight is won', () => {
		// Something you pick up after a boss (an ability, a charm, a shard) must require that boss,
		// so it is never shown in reach before the fight. Items that are the fight itself (a trial
		// ending with it, an ending, a rescue) only imply it: they are done at the same moment.
		const sameMoment = ['colosseum', 'ending', 'quest'];
		const open: string[] = [];
		for (const i of ITEMS) {
			if (sameMoment.includes(i.category)) continue;
			const req = new Set(reqIds(i.requires));
			for (const y of i.implies ?? []) if (ITEM_BY_ID.get(y)?.category === 'boss' && !req.has(y)) open.push(`${i.id} implies ${y} but does not require it`);
		}
		expect(open).toEqual([]);
	});

	it('has no broken internal references', () => {
		const areaIds = new Set(AREAS.map((a) => a.id));
		const catIds = new Set(CATEGORIES.map((c) => c.id));
		const broken: string[] = [];
		for (const i of ITEMS) {
			if (!areaIds.has(i.area)) broken.push(`${i.id}: area ${i.area}`);
			i.extraAreas?.forEach((a) => !areaIds.has(a) && broken.push(`${i.id}: extraArea ${a}`));
			if (!catIds.has(i.category)) broken.push(`${i.id}: category ${i.category}`);
			for (const r of reqIds(i.requires)) if (!ITEM_BY_ID.has(r)) broken.push(`${i.id}: requires ${r}`);
			for (const r of i.implies ?? []) if (!ITEM_BY_ID.has(r)) broken.push(`${i.id}: implies ${r}`);
			if (i.choice && !CHOICES.some((c) => c.id === i.choice)) broken.push(`${i.id}: choice ${i.choice}`);
		}
		for (const a of AREAS) for (const r of reqIds(a.requires)) if (!ITEM_BY_ID.has(r)) broken.push(`area ${a.id}: requires ${r}`);
		for (const c of COMPLETION) for (const r of ruleIds(c.rule)) if (!ITEM_BY_ID.has(r)) broken.push(`completion ${c.id}: ${r}`);
		const achIds = new Set(ACHIEVEMENTS.map((a) => a.id));
		for (const a of ACHIEVEMENTS) {
			for (const r of [...ruleIds(a.rule), ...a.related]) if (!ITEM_BY_ID.has(r)) broken.push(`achievement ${a.id}: ${r}`);
			for (const x of a.excludes ?? []) if (!achIds.has(x)) broken.push(`achievement ${a.id}: excludes ${x}`);
		}
		for (const c of CHOICES) {
			for (const o of c.options) if (!ITEM_BY_ID.has(o.item)) broken.push(`choice ${c.id}: ${o.item}`);
			for (const r of c.doFirst) if (!ITEM_BY_ID.has(r)) broken.push(`choice ${c.id}: doFirst ${r}`);
			for (const x of c.achievements) if (!achIds.has(x)) broken.push(`choice ${c.id}: achievement ${x}`);
		}
		for (const p of POINTS_OF_NO_RETURN) for (const r of [...p.triggers, ...p.doFirst]) if (!ITEM_BY_ID.has(r)) broken.push(`pnr ${p.id}: ${r}`);
		expect(broken).toEqual([]);
	});

	it('requirement graph has no self-references', () => {
		const self = ITEMS.filter((i) => reqIds(i.requires).includes(i.id)).map((i) => i.id);
		expect(self).toEqual([]);
	});
});

describe('completion sources', () => {
	it('sum to exactly 112%', () => {
		expect(COMPLETION.reduce((s, c) => s + c.percent, 0)).toBe(112);
	});
	it('give 100% from the base game', () => {
		expect(COMPLETION.filter((c) => c.pack === 'base').reduce((s, c) => s + c.percent, 0)).toBe(100);
	});
	it('count 40 charm slots and never the same charm twice', () => {
		const charm = COMPLETION.filter((c) => c.id.startsWith('c-charm-'));
		expect(charm).toHaveLength(40);
		const used = charm.flatMap((c) => ruleIds(c.rule));
		expect(new Set(used).size).toBe(used.length);
		const allCharms = byCat('charm').map((i) => i.id);
		expect([...used].sort()).toEqual([...allCharms].sort());
	});
	it('reference each item at most once overall', () => {
		const used = COMPLETION.flatMap((c) => ruleIds(c.rule));
		expect(new Set(used).size).toBe(used.length);
	});
	it('count masks and vessels only as whole upgrades', () => {
		expect(COMPLETION.filter((c) => c.rule.kind === 'count' && c.rule.category === 'mask')).toHaveLength(4);
		expect(COMPLETION.filter((c) => c.rule.kind === 'count' && c.rule.category === 'vessel')).toHaveLength(3);
		const direct = COMPLETION.flatMap((c) => ruleIds(c.rule)).map((id) => ITEM_BY_ID.get(id)!.category);
		for (const cat of ['mask', 'vessel', 'grub', 'ore', 'notch'] as const) expect(direct).not.toContain(cat);
	});
	it('only Pantheons 1-4 count', () => {
		const p = COMPLETION.flatMap((c) => ruleIds(c.rule)).filter((id) => id.startsWith('pantheon-'));
		expect(p.sort()).toEqual(['pantheon-1-complete', 'pantheon-2-complete', 'pantheon-3-complete', 'pantheon-4-complete']);
	});
	it('counts the Grimm Troupe outcome once', () => {
		const fate = COMPLETION.filter((c) => ruleIds(c.rule).some((id) => id === 'grimm-nkg-ritual' || id === 'grimm-banishment'));
		expect(fate).toHaveLength(1);
		expect(fate[0].rule.kind).toBe('any');
	});
});

describe('achievements', () => {
	it('lists all 63', () => {
		expect(ACHIEVEMENTS).toHaveLength(63);
		expect(new Set(ACHIEVEMENTS.map((a) => a.name)).size).toBe(63);
	});
	it('marks exclusive pairs symmetrically', () => {
		for (const a of ACHIEVEMENTS)
			for (const x of a.excludes ?? []) {
				const other = ACHIEVEMENTS.find((b) => b.id === x)!;
				expect(other.excludes ?? [], `${x} should exclude ${a.id}`).toContain(a.id);
			}
	});
	it('marks separate-run achievements', () => {
		const runs = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a.run]));
		expect(runs.steelsoul).toBe('steel-soul');
		expect(runs.steelsoul_completion).toBe('steel-soul');
		expect(runs.speedrun_1).toBe('speedrun');
		expect(runs.speedrun_2).toBe('speedrun');
		expect(runs.speed_completion).toBe('speedrun');
	});
});

describe('collectible counts', () => {
	it.each([
		['grub', 46],
		['mask', 16],
		['vessel', 9],
		['ore', 6],
		['notch', 8],
		['root', 15],
		['dreamer', 3],
		['warrior', 7],
		['hall-of-gods', 44],
		['journal', 170]
	])('%s has %i entries', (cat, n) => {
		expect(byCat(cat)).toHaveLength(n);
	});
	it('has 40 distinct charm numbers', () => {
		expect(new Set(byCat('charm').map((c) => c.charm!.number)).size).toBe(40);
	});
	it('has 146 required journal entries', () => {
		expect(byCat('journal').filter((j) => j.journal?.required)).toHaveLength(146);
	});
	it('Whispering Roots hold 482 Essence', () => {
		expect(byCat('root').reduce((s, r) => s + (r.essence ?? 0), 0)).toBe(482);
	});
	it('has 13 area maps and 11 stag stations', () => {
		expect(ITEMS.filter((i) => i.category === 'map' && i.group === 'Area maps')).toHaveLength(13);
		expect(byCat('stag')).toHaveLength(11);
	});
	it('relic counts match the game', () => {
		const relic = (p: string) => ITEMS.filter((i) => i.category === 'relic' && i.id.startsWith(p)).length;
		expect(relic('journal-')).toBe(14);
		expect(relic('seal-')).toBe(17);
		expect(relic('idol-')).toBe(8);
		expect(relic('egg-')).toBe(4);
		expect(byCat('egg')).toHaveLength(21);
	});
	it('every item has text', () => {
		const bad = ITEMS.filter((i) => !i.name || !i.summary || !i.how).map((i) => i.id);
		expect(bad).toEqual([]);
	});
});

import markerIds from '../fixtures/imap-marker-ids.json';
describe('map deep links', () => {
	it('every marker id exists in the interactive map snapshot', () => {
		const known = new Set(markerIds as string[]);
		const missing = ITEMS.flatMap((i) => (i.markers ?? []).filter((m) => !known.has(m)).map((m) => `${i.id}: ${m}`));
		expect(missing).toEqual([]);
	});
});

import { existsSync } from 'node:fs';
import { MARKER_ICON, MARKER_POS, MAP_SIZE, CATEGORY_ART } from '../../src/lib/data/art.ts';
describe('bundled artwork', () => {
	const art = (f: string) => new URL(`../../static/art/${f}`, import.meta.url);
	it('has both map images', () => {
		expect(existsSync(art('map-full.webp'))).toBe(true);
		expect(existsSync(art('map-half.webp'))).toBe(true);
	});
	it('has a file for every icon a marker or category uses', () => {
		const names = new Set([...Object.values(MARKER_ICON), ...CATEGORY_ART, 'notch', 'egg', 'flame', 'ability-great-slash', 'ability-nail-upgrades', 'dreamer-dream-nail']);
		const missing = [...names].filter((n) => !existsSync(art(`icons/${n}.webp`)));
		expect(missing).toEqual([]);
	});
	it('places every marker inside the map', () => {
		for (const [id, [x, y]] of Object.entries(MARKER_POS)) {
			expect(x >= 0 && x <= MAP_SIZE.w && y >= 0 && y <= MAP_SIZE.h, id).toBe(true);
		}
	});
	it('has a position for every marker the dataset uses that the map still lists', () => {
		const used = ITEMS.flatMap((i) => i.markers ?? []).filter((m) => (markerIds as string[]).includes(m));
		expect(used.filter((m) => !MARKER_POS[m])).toEqual([]);
	});
});

import { ITEM_ART, CATEGORY_WIKI_ART } from '../../src/lib/data/wiki-art.ts';
import { completion, completionByCategory } from '../../src/lib/logic/evaluate.ts';
import { createProfile } from '../../src/lib/logic/progress.ts';
describe('wiki pictures', () => {
	it('has a file for every boss picture and only for real items', () => {
		const ids = new Set(ITEMS.map((i) => i.id));
		expect(Object.keys(ITEM_ART).filter((id) => !ids.has(id))).toEqual([]);
		const missing = [...new Set([...Object.values(ITEM_ART), ...Object.values(CATEGORY_WIKI_ART)])].filter((n) => !existsSync(new URL(`../../static/art/wiki/${n}.webp`, import.meta.url)));
		expect(missing).toEqual([]);
	});
	it('covers every boss, Warrior Dream, Hall of Gods statue and Hunter\'s Journal entry', () => {
		expect(ITEMS.filter((i) => ['boss', 'warrior', 'hall-of-gods', 'journal'].includes(i.category) && !ITEM_ART[i.id]).map((i) => i.id)).toEqual([]);
	});
});
describe('one list per item', () => {
	it('splits the 112% over checklist categories without losing any', () => {
		const cats = completionByCategory(completion(createProfile('Test', 'main')));
		expect(cats.reduce((s, c) => s + c.total, 0)).toBe(112);
		expect(cats.find((c) => c.category === 'charm')?.total).toBe(40);
	});
});

describe('hints', async () => {
	const { hintFor, HINT_IDS } = await import('../../src/lib/data/hints');
	const areaName = new Map(AREAS.map((a) => [a.id, a.name]));

	it('every item has a real hint, not just the area', () => {
		for (const i of ITEMS) {
			const h = hintFor(i);
			expect(h, i.id).not.toMatch(/^Look around /);
			expect(h, i.id).not.toBe(`Somewhere in ${areaName.get(i.area)}.`);
			expect(h, i.id).not.toBe(i.how);
		}
	});

	it('hints for hidden items do not give away their name', () => {
		for (const i of ITEMS) if ((i.spoiler ?? 0) > 0 && i.name.length > 4) expect(hintFor(i).toLowerCase(), i.id).not.toContain(i.name.toLowerCase());
	});

	it('hand-written hints only name items that exist', () => {
		for (const id of HINT_IDS) expect(ITEM_BY_ID.has(id), id).toBe(true);
	});
});

describe('whispers', async () => {
	const { whisperFor, whisperFragments, whisperSource, WHISPER_IDS } = await import('../../src/lib/data/whispers');
	const { hintFor } = await import('../../src/lib/data/hints');

	it('every item has a whisper of its own or of its family, never just its place', () => {
		for (const i of ITEMS) expect(whisperSource(i), i.id).not.toBe('fallback');
	});

	it('is a few short fragments', () => {
		for (const i of ITEMS) {
			const f = whisperFragments(i);
			expect(f.length, i.id).toBeGreaterThanOrEqual(1);
			expect(f.length, i.id).toBeLessThanOrEqual(3);
			for (const x of f) expect(x.split(' ').length, `${i.id}: ${x}`).toBeLessThanOrEqual(9);
		}
	});

	it('says less than the hint', () => {
		for (const i of ITEMS) expect(whisperFragments(i).join(' ').length, i.id).toBeLessThan(hintFor(i).length);
	});

	it('never gives a number the hint does not', () => {
		for (const i of ITEMS) {
			const hint = hintFor(i);
			for (const n of whisperFragments(i).join(' ').match(/\d+/g) ?? []) expect(hint, `${i.id}: ${n}`).toContain(n);
		}
	});

	it('never names the item', () => {
		for (const i of ITEMS) {
			const w = whisperFor(i).toLowerCase();
			for (const n of [i.name, ...(i.aliases ?? [])]) if (n.length > 4) expect(w, i.id).not.toContain(n.toLowerCase());
		}
	});

	it('hand-written whispers only belong to items that exist', () => {
		for (const id of WHISPER_IDS) expect(ITEM_BY_ID.has(id), id).toBe(true);
	});
});

import { CHARM_INVENTORY_ORDER, inGameOrder, journalEntry } from '../../src/lib/data/index.ts';
describe('in-game order', () => {
	it('places each of the 40 charm slots exactly once', () => {
		expect([...CHARM_INVENTORY_ORDER].sort((a, b) => a - b)).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
	});
	it('lists charms like the inventory and keeps shared-slot forms together', () => {
		const names = inGameOrder('charm', byCat('charm')).map((i) => i.name);
		expect(names.slice(0, 3)).toEqual(['Wayward Compass', 'Gathering Swarm', 'Stalwart Shell']);
		expect(names.indexOf('Unbreakable Heart')).toBe(names.indexOf('Fragile Heart') + 1);
		expect(names.at(-1)).toBe('Void Heart');
	});
	it('ties every boss and warrior to a Hunter\'s Journal entry', () => {
		const missing = [...byCat('boss'), ...byCat('warrior')].filter((i) => !journalEntry(i)).map((i) => i.id);
		expect(missing).toEqual([]);
	});
	it('lists bosses in journal order, dream versions after the original', () => {
		const ids = inGameOrder('boss', byCat('boss')).map((i) => i.id);
		expect(ids.slice(0, 2)).toEqual(['boss-vengefly-king', 'boss-gruz-mother']);
		expect(ids.indexOf('boss-failed-champion')).toBe(ids.indexOf('boss-false-knight') + 1);
		expect(ids.indexOf('boss-soul-tyrant')).toBe(ids.indexOf('boss-soul-master') + 1);
	});
});
