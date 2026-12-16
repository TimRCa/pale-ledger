import 'fake-indexeddb/auto';
import { describe, expect, it, beforeEach } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { ITEM_BY_ID, CATEGORY_BY_ID, AREAS } from '#lib/data/index.ts';
import { createProfile, maxLevel, type Profile } from '#lib/logic/progress.ts';
import { hereView, opensUp, sessions, latestSession, recentUnlocks, PRESETS, followArea, currentArea, areaChoices, whereNext, trackerItems, SESSION_GAP } from '#lib/logic/companion.ts';
import { migrateProfile, migrateSettings } from '#lib/store/migrate.ts';
import { openStore } from '#lib/store/db.ts';
import { app } from '#lib/store/app.svelte.ts';

const mark = (p: Profile, ...ids: string[]) => {
	for (const id of ids) p.items[id] = maxLevel(ITEM_BY_ID.get(id)!);
	return p;
};

beforeEach(() => {
	globalThis.indexedDB = new IDBFactory();
});

describe('here view', () => {
	it('splits an area into reachable, maybe and later, never listing done items', () => {
		const p = createProfile('t', 'main');
		const v = hereView(p, 'greenpath');
		expect(v.reachable.length).toBeGreaterThan(0);
		const ids = [...v.reachable, ...v.maybe, ...v.later].map((r) => r.item.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(ids).toContain('ability-mothwing-cloak');
		mark(p, 'ability-mothwing-cloak');
		const ids2 = [...hereView(p, 'greenpath').reachable].map((r) => r.item.id);
		expect(ids2).not.toContain('ability-mothwing-cloak');
	});
	it('limits to the tracked categories', () => {
		const p = createProfile('t', 'main');
		const v = hereView(p, 'greenpath', ['charm']);
		for (const r of [...v.reachable, ...v.maybe, ...v.later]) expect(r.item.category).toBe('charm');
		expect(v.tally.total).toBeGreaterThan(0);
	});
	it('sorts reachable items by usefulness', () => {
		const v = hereView(createProfile('t', 'main'), 'forgotten-crossroads');
		const scores = v.reachable.map((r) => r.score);
		expect(scores).toEqual([...scores].sort((a, b) => b - a));
	});
});

describe('following the player', () => {
	it('moves to the item area unless the item also belongs to the current area', () => {
		const claw = ITEM_BY_ID.get('ability-mantis-claw')!;
		expect(followArea(claw, 'greenpath')).toBe('fungal-wastes');
		expect(followArea(claw, 'fungal-wastes')).toBe('fungal-wastes');
		const multi = [...ITEM_BY_ID.values()].find((i) => i.extraAreas?.length)!;
		expect(followArea(multi, multi.extraAreas![0])).toBe(multi.extraAreas![0]);
	});
	it('starts at King\'s Pass, then the remembered area', () => {
		const p = createProfile('t', 'main');
		expect(currentArea(p)).toBe('kings-pass');
		p.log = [{ id: 'ability-mantis-claw', level: 1, at: 1 }];
		expect(currentArea(p)).toBe('fungal-wastes');
		p.lastArea = 'greenpath';
		expect(currentArea(p)).toBe('greenpath');
	});
	it('lists every area for the picker and suggests where to go next', () => {
		const p = createProfile('t', 'main');
		p.lastArea = 'dirtmouth';
		expect(areaChoices(p)).toHaveLength(AREAS.length);
		const next = whereNext(p);
		expect(next.length).toBeGreaterThan(0);
		expect(next.every((a) => a.area.id !== 'dirtmouth' && a.reachable > 0)).toBe(true);
	});
});

describe('what opens up', () => {
	it('Mantis Claw opens things that were out of reach', () => {
		const p = mark(createProfile('t', 'main'), 'ability-mothwing-cloak');
		expect(opensUp(p, 'ability-mantis-claw')).toEqual([]); // not marked yet
		mark(p, 'ability-mantis-claw');
		const opened = opensUp(p, 'ability-mantis-claw');
		expect(opened.length).toBeGreaterThan(0);
		expect(opened.some((i) => i.id === 'ability-mantis-claw')).toBe(false);
		p.log = [{ id: 'ability-mantis-claw', level: 1, at: 10 }];
		expect(recentUnlocks(p, p.log)[0].item.id).toBe('ability-mantis-claw');
	});
});

describe('sessions', () => {
	it('splits the log at long breaks and counts completion gained', () => {
		const p = createProfile('t', 'main');
		mark(p, 'ability-mothwing-cloak', 'ability-mantis-claw', 'charm-grubsong');
		p.log = [
			{ id: 'ability-mothwing-cloak', level: 1, at: 1000 },
			{ id: 'ability-mantis-claw', level: 1, at: 1000 + 60_000 },
			{ id: 'charm-grubsong', level: 1, at: 1000 + 60_000 + SESSION_GAP + 1 }
		];
		const s = sessions(p);
		expect(s).toHaveLength(2);
		expect(s[0].items.map((i) => i.id)).toEqual(['ability-mothwing-cloak', 'ability-mantis-claw']);
		expect(s[0].gained).toBe(4);
		expect(s[1].gained).toBe(1);
		expect(latestSession(p, s[1].end + 1000)?.ongoing).toBe(true);
		expect(latestSession(p, s[1].end + SESSION_GAP + 1)?.ongoing).toBe(false);
	});
});

describe('tracker presets', () => {
	it('only name real categories, and 112% covers every completion category', () => {
		for (const pr of PRESETS) for (const c of pr.categories) expect(CATEGORY_BY_ID.has(c)).toBe(true);
		const comp = PRESETS.find((x) => x.id === 'completion')!;
		expect(comp.categories).toContain('charm');
		expect(comp.categories).toContain('boss');
		expect(comp.categories).not.toContain('grub');
	});
	it('orders charms by number', () => {
		const n = trackerItems('charm').map((i) => i.charm!.number);
		expect(n).toEqual([...n].sort((a, b) => a - b));
	});
});

describe('stored companion state', () => {
	it('migrates the log and the new settings safely', () => {
		const m = migrateProfile({ name: 'x', log: [{ id: 'b', level: 1, at: 5 }, { id: 'a', level: 1, at: 2 }, { id: 3 }, { id: 'c', level: 0, at: 1 }] });
		expect(m.log).toEqual([
			{ id: 'a', level: 1, at: 2 },
			{ id: 'b', level: 1, at: 5 }
		]);
		expect(migrateProfile({ name: 'x' }).log).toBeUndefined();
		const s = migrateSettings({ focus: ['charm', 'nope', 'charm', 'boss'], follow: false });
		expect(s.focus).toEqual(['charm', 'boss']);
		expect(s.follow).toBe(false);
		expect(s.keepAwake).toBe(false);
		expect(migrateSettings({}).follow).toBe(true);
	});
	it('logs marks, follows the area, and forgets a mark on undo', async () => {
		await app.init(await openStore());
		app.setHere('greenpath');
		app.toggle('ability-mantis-claw');
		expect(app.profile.lastArea).toBe('fungal-wastes');
		expect(app.profile.log?.map((e) => e.id)).toEqual(['ability-mantis-claw']);
		app.undo();
		expect(app.profile.log ?? []).toEqual([]);
		app.updateSettings({ follow: false });
		app.setHere('greenpath');
		app.toggle('ability-mantis-claw');
		expect(app.profile.lastArea).toBe('greenpath');
		app.updateSettings({ follow: true });
	});
});
