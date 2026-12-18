import 'fake-indexeddb/auto';
import { describe, expect, it, beforeEach } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { ITEM_BY_ID, CATEGORY_BY_ID, AREAS, ACHIEVEMENT_BY_ID } from '#lib/data/index.ts';
import { createProfile, maxLevel, type Profile } from '#lib/logic/progress.ts';
import { followUps, recentFollowUps, makeFocus, achievementItemIds, achievementItems, inFocus, hereView, opensUp, sessions, latestSession, recentUnlocks, newPaths, pathsKey, PATHS_TIME, PRESETS, followArea, currentArea, areaChoices, whereNext, trackerItems, SESSION_GAP } from '#lib/logic/companion.ts';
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

describe('new paths card', () => {
	const setup = () => {
		const p = mark(createProfile('t', 'main'), 'ability-mothwing-cloak', 'ability-mantis-claw');
		const log = [{ id: 'ability-mantis-claw', level: 1, at: 1000 }];
		p.log = log;
		return { p, log };
	};
	it('shows the latest mark that opened something, only with tracked things', () => {
		const { p, log } = setup();
		const u = newPaths(p, log, undefined, 2000)!;
		expect(u.item.id).toBe('ability-mantis-claw');
		const charms = newPaths(p, log, makeFocus(p, ['charm'], false), 2000);
		if (charms) expect(charms.opened.every((i) => i.category === 'charm')).toBe(true);
		expect(newPaths(p, log, { categories: ['ending'] }, 2000)).toBeUndefined();
	});
	it('goes away after a while, after three newer marks, or when closed', () => {
		const { p, log } = setup();
		expect(newPaths(p, log, undefined, 1000 + PATHS_TIME + 1)).toBeUndefined();
		const later = [...log, ...['grub-1', 'grub-2', 'grub-3'].map((id, n) => ({ id, level: 1, at: 1100 + n }))];
		expect(newPaths(p, later, undefined, 2000)).toBeUndefined();
		p.dismissed = [pathsKey(newPaths(p, log, undefined, 2000)!)];
		expect(newPaths(p, log, undefined, 2000)).toBeUndefined();
		expect(newPaths(p, [{ id: 'ability-mantis-claw', level: 1, at: 1500 }], undefined, 2000)).toBeDefined(); // a new mark shows again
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
	it('recommends all of 112%, plus what leads there, and leaves the long side lists out', () => {
		const rec = PRESETS.find((x) => x.id === 'recommended')!;
		const comp = PRESETS.find((x) => x.id === 'completion')!;
		expect(PRESETS[0]).toBe(rec);
		for (const c of comp.categories) expect(rec.categories).toContain(c);
		for (const c of ['notch', 'ore', 'grub', 'quest', 'ending'] as const) expect(rec.categories).toContain(c);
		for (const c of ['journal', 'hall-of-gods', 'bench', 'chest'] as const) expect(rec.categories).not.toContain(c);
	});
	it('orders charms like the inventory and bosses like the journal', () => {
		expect(trackerItems('charm')[0].id).toBe('charm-wayward-compass');
		expect(trackerItems('boss')[0].id).toBe('boss-vengefly-king');
	});
});

describe('tracking achievements', () => {
	it('focuses on items that still help toward an open achievement', () => {
		const p = createProfile('t', 'main');
		const ids = achievementItemIds(p);
		expect(ids.has('boss-false-knight')).toBe(true); // Falsehood
		expect(ids.has('grub-crossroads-acid') || [...ids].some((id) => id.startsWith('grub-'))).toBe(true); // count rule: grubs
		const f = makeFocus(p, [], true)!;
		expect(inFocus(ITEM_BY_ID.get('boss-false-knight')!, f)).toBe(true);
		for (const r of hereView(p, 'forgotten-crossroads', f).reachable) expect(ids.has(r.item.id)).toBe(true);
	});
	it('drops an achievement once it is confirmed', () => {
		const p = createProfile('t', 'main');
		const a = ACHIEVEMENT_BY_ID.get('fk_defeat') ?? [...ACHIEVEMENT_BY_ID.values()].find((x) => x.rule.kind === 'item' && x.rule.item === 'boss-false-knight')!;
		const only = (q: Profile) => [...achievementItemIds(q)].filter((id) => id === 'boss-false-knight').length;
		expect(only(p)).toBe(1);
		p.achievements[a.id] = 1;
		// Still listed if another open achievement needs it, otherwise gone.
		const others = [...ACHIEVEMENT_BY_ID.values()].some((x) => x.id !== a.id && [...achievementItems(x)].some((i) => i.id === 'boss-false-knight'));
		expect(only(p)).toBe(others ? 1 : 0);
	});
	it('tracks nothing when nothing is chosen', () => {
		expect(makeFocus(createProfile('t', 'main'), [], false)).toBeUndefined();
	});
	it('every achievement has an item picture source or is a playthrough goal', () => {
		for (const a of ACHIEVEMENT_BY_ID.values()) if (!achievementItems(a).length) expect(['completion', 'manual', 'and', 'any'].includes(a.rule.kind)).toBe(true);
	});
});

// The Mantis Lords are past the Mothwing Cloak and Mantis Claw, so a save that beat them has both.
const AT_MANTIS = ['ability-mothwing-cloak', 'ability-mantis-claw'];

describe('you might have missed', () => {
	it('after a fight: its reward first, then what it opened in the same area', () => {
		const p = mark(createProfile('t', 'main'), ...AT_MANTIS, 'boss-mantis-lords');
		const f = followUps(p, 'boss-mantis-lords');
		expect(f[0]).toMatchObject({ kind: 'reward' });
		expect(f[0].item.id).toBe('charm-mark-of-pride');
		expect(f.length).toBeLessThanOrEqual(3);
		for (const x of f.slice(1)) {
			expect(x.kind).toBe('nearby');
			expect(x.item.area).toBe('fungal-wastes');
		}
	});
	it('nothing before the fight is marked, nothing done, nothing waved off', () => {
		const p = mark(createProfile('t', 'main'), ...AT_MANTIS);
		expect(followUps(p, 'boss-mantis-lords')).toEqual([]);
		mark(p, 'boss-mantis-lords', 'charm-mark-of-pride');
		expect(followUps(p, 'boss-mantis-lords').map((x) => x.item.id)).not.toContain('charm-mark-of-pride');
		const first = followUps(p, 'boss-mantis-lords')[0].item.id;
		p.dismissed = [`boss-mantis-lords>${first}`];
		expect(followUps(p, 'boss-mantis-lords').map((x) => x.item.id)).not.toContain(first);
	});
	it('never suggests endings, other fights, journal entries or one side of a choice', () => {
		const p = createProfile('t', 'main');
		for (const i of ITEM_BY_ID.values()) if (['boss', 'warrior', 'dreamer', 'colosseum', 'grimm'].includes(i.category)) mark(p, i.id);
		for (const i of ITEM_BY_ID.values())
			for (const f of followUps(p, i.id, 99)) {
				expect(['ending', 'boss', 'warrior', 'journal', 'hall-of-gods', 'pantheon', 'colosseum', 'dreamer']).not.toContain(f.item.category);
				expect(f.item.choice).toBeUndefined();
			}
		expect(followUps(p, 'boss-hollow-knight')).toEqual([]);
	});
	it('only asks about what the player tracks', () => {
		const p = mark(createProfile('t', 'main'), ...AT_MANTIS, 'boss-mantis-lords');
		const all = followUps(p, 'boss-mantis-lords');
		expect(all.some((x) => x.item.category !== 'charm')).toBe(true);
		const charms = followUps(p, 'boss-mantis-lords', 3, makeFocus(p, ['charm'], false));
		expect(charms.map((x) => x.item.id)).toEqual(['charm-mark-of-pride']);
		expect(followUps(p, 'boss-mantis-lords', 3, makeFocus(p, ['grub'], false))).toEqual([]);
	});
	it('an old fight does not come back when a later mark opens things behind it', () => {
		// Salubra's charms need Gruz Mother and a way across (the Mothwing Cloak, for one).
		const p = mark(createProfile('t', 'main'), 'boss-gruz-mother');
		expect(followUps(p, 'boss-gruz-mother', 99).map((x) => x.item.id)).not.toContain('charm-quick-focus');
		mark(p, 'boss-hornet-protector', 'ability-mothwing-cloak');
		p.log = [
			{ id: 'boss-gruz-mother', level: 1, at: 1 },
			{ id: 'ability-mothwing-cloak', level: 1, at: 2 }
		];
		expect(followUps(p, 'boss-gruz-mother', 99).filter((x) => x.kind === 'nearby')).toEqual([]);
		expect(recentFollowUps(p, p.log).map((x) => x.source.id)).not.toContain('boss-gruz-mother');
	});
	it('the fight still lists what it opened when the way there was already open', () => {
		const p = mark(createProfile('t', 'main'), 'boss-hornet-protector', 'ability-mothwing-cloak', 'boss-gruz-mother');
		p.log = [
			{ id: 'ability-mothwing-cloak', level: 1, at: 1 },
			{ id: 'boss-gruz-mother', level: 1, at: 2 }
		];
		const ids = followUps(p, 'boss-gruz-mother', 99).map((x) => x.item.id);
		expect(ids).toContain('charm-quick-focus');
		expect(ids).toContain('charm-steady-body');
		expect(recentFollowUps(p, p.log).map((x) => x.source.id)).toEqual(['boss-gruz-mother']);
		// Marked without the log (quick setup): judged as things are now.
		p.log = undefined;
		expect(followUps(p, 'boss-gruz-mother', 99).map((x) => x.item.id)).toContain('charm-quick-focus');
	});
	it('only abilities and other non-fights give no follow-ups', () => {
		const p = mark(createProfile('t', 'main'), 'ability-mothwing-cloak');
		expect(followUps(p, 'ability-mothwing-cloak')).toEqual([]);
	});
	it('collects them from the session, newest fight first', () => {
		const p = mark(createProfile('t', 'main'), 'boss-mantis-lords', 'boss-dung-defender');
		p.log = [
			{ id: 'boss-mantis-lords', level: 1, at: 1 },
			{ id: 'boss-dung-defender', level: 1, at: 2 }
		];
		expect(recentFollowUps(p, p.log).map((x) => x.source.id)).toEqual(['boss-dung-defender', 'boss-mantis-lords']);
	});
});

describe('reset progress', () => {
	it('clears the progress of one profile, keeps notes unless asked, and undoes in one step', async () => {
		await app.init(await openStore());
		const id = app.profile.id;
		app.toggle('ability-mothwing-cloak');
		app.setAchievement('fk_defeat', true, 'Falsehood');
		app.setNote('boss-false-knight', 'Use spells');
		app.toggleList('favorites', 'charm-grubsong');
		const other = app.createProfile('Other', 'custom');
		app.toggle('charm-grubsong');
		app.switchProfile(id);

		app.resetProgress(id);
		expect(app.profile.items).toEqual({});
		expect(app.profile.achievements).toEqual({});
		expect(app.profile.log).toBeUndefined();
		expect(app.profile.lastArea).toBeUndefined();
		expect(app.profile.notes['boss-false-knight']).toBe('Use spells');
		expect(app.profile.favorites).toEqual(['charm-grubsong']);
		expect(app.profiles.find((x) => x.id === other.id)!.items['charm-grubsong']).toBe(1);

		app.undo();
		expect(app.level('ability-mothwing-cloak')).toBe(1);
		expect(app.profile.achievements.fk_defeat).toBeTruthy();
		expect(app.profile.log?.length).toBe(1);

		app.resetProgress(id, { notes: true });
		expect(app.profile.notes).toEqual({});
		expect(app.profile.favorites).toEqual([]);
		await app.flush();
		const reloaded = (await (await openStore()).load()).profiles.find((x) => x.id === id)!;
		expect(reloaded.items).toEqual({});
		expect(reloaded.name).toBe(app.profile.name);
	});
	it('undo after resetting another profile acts on that profile', async () => {
		await app.init(await openStore());
		const main = app.profile.id;
		app.toggle('charm-grubsong');
		const other = app.createProfile('Other', 'custom');
		app.toggle('charm-wayward-compass');
		app.resetProgress(main);
		expect(app.toast?.profileId).toBe(main);
		app.undo(app.toast!.profileId);
		expect(app.profiles.find((x) => x.id === main)!.items['charm-grubsong']).toBe(1);
		expect(app.profiles.find((x) => x.id === other.id)!.items['charm-wayward-compass']).toBe(1);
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
		expect(migrateProfile({ name: 'x', dismissed: ['a>b', 'a>b', 'junk', 3] }).dismissed).toEqual(['a>b']);
		const s = migrateSettings({ focus: ['charm', 'nope', 'charm', 'boss'], follow: false });
		expect(s.focus).toEqual(['charm', 'boss', 'quest']);
		expect(s.follow).toBe(false);
		expect(s.keepAwake).toBe(false);
		expect(s.trackAchievements).toBe(false);
		expect(migrateSettings({ trackAchievements: true }).trackAchievements).toBe(true);
		expect(migrateSettings({}).follow).toBe(true);
	});
	it('keeps category lists sorted into areas for whoever had chosen By area, as its own option', () => {
		expect(migrateSettings({}).areaGroups).toBe(false);
		expect(migrateSettings({ groupBy: 'area' }).areaGroups).toBe(true);
		expect(migrateSettings({ groupBy: 'area' }).groupBy).toBe('area');
		// Once it is its own option, the view no longer decides it.
		expect(migrateSettings({ groupBy: 'area', areaGroups: false }).areaGroups).toBe(false);
		expect(migrateSettings({ groupBy: 'category', areaGroups: true }).areaGroups).toBe(true);
	});
	it('adds quests to a saved choice once, and keeps them off when unticked later', () => {
		const once = migrateSettings({ focus: ['charm'] });
		expect(once.focus).toEqual(['charm', 'quest']);
		expect(once.questsAdded).toBe(true);
		expect(migrateSettings({ focus: ['charm'], questsAdded: true }).focus).toEqual(['charm']);
		// Nothing chosen yet: the chooser adds them on the first pick.
		expect(migrateSettings({}).focus).toEqual([]);
		expect(migrateSettings({}).questsAdded).toBe(false);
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

describe('required quests', () => {
	it('marks the quest an item needs along with it, in one undo step', async () => {
		await app.init(await openStore());
		app.toggle('charm-gathering-swarm');
		expect(app.level('charm-gathering-swarm')).toBe(1);
		expect(app.level('quest-rescue-sly')).toBe(1);
		app.undo();
		expect(app.level('charm-gathering-swarm')).toBe(0);
		expect(app.level('quest-rescue-sly')).toBe(0);
	});
});
