import { describe, expect, it } from 'vitest';
import { ITEM_BY_ID } from '#lib/data/index.ts';
import { CHARM_ROLE, DEFAULT_PICKS, LOADOUTS } from '#lib/data/loadouts.ts';
import { createProfile, maxLevel, type Profile } from '#lib/logic/progress.ts';
import { loadout, notchesOwned, hasLoadout } from '#lib/logic/loadout.ts';

const mark = (p: Profile, ...ids: string[]) => {
	for (const id of ids) p.items[id] = maxLevel(ITEM_BY_ID.get(id)!);
	return p;
};
const charmExists = (key: string) =>
	key === 'strength' || key === 'heart' ? ITEM_BY_ID.has(`charm-fragile-${key}`) && ITEM_BY_ID.has(`charm-unbreakable-${key}`) : ITEM_BY_ID.get(`charm-${key}`)?.category === 'charm';

describe('loadout data', () => {
	it('names real fights and real charms, each with a reason', () => {
		for (const [id, l] of Object.entries(LOADOUTS)) {
			expect(ITEM_BY_ID.has(id), id).toBe(true);
			expect(l.style.length).toBeGreaterThan(5);
			for (const k of l.picks) expect(charmExists(k), `${id}: ${k}`).toBe(true);
			for (const k of Object.keys(l.why ?? {})) expect(l.picks.includes(k), `${id}: why ${k}`).toBe(true);
		}
		for (const k of [...DEFAULT_PICKS, ...Object.keys(CHARM_ROLE)]) expect(charmExists(k), k).toBe(true);
		for (const k of DEFAULT_PICKS) expect(CHARM_ROLE[k], k).toBeTruthy();
	});
	it('covers every boss and Warrior Dream', () => {
		for (const it of ITEM_BY_ID.values()) if (it.category === 'boss' || it.category === 'warrior') expect(hasLoadout(it.id), it.id).toBe(true);
	});
});

describe('building a loadout', () => {
	it('starts with 3 notches and counts found ones', () => {
		const p = createProfile('t', 'main');
		expect(notchesOwned(p)).toBe(3);
		mark(p, 'notch-salubra-1', 'notch-fog-canyon');
		expect(notchesOwned(p)).toBe(5);
	});
	it('only uses owned charms and never more notches than owned', () => {
		const p = mark(createProfile('t', 'main'), 'charm-quick-slash', 'charm-fragile-strength', 'charm-grubsong', 'charm-longnail');
		const l = loadout(p, 'boss-hornet-protector')!;
		expect(l.used).toBeLessThanOrEqual(l.notches);
		expect(l.picks.map((x) => x.charm.id)).toEqual(['charm-fragile-strength']); // 3 notches: strength first
		mark(p, 'notch-salubra-1', 'notch-salubra-2', 'notch-salubra-3');
		const l2 = loadout(p, 'boss-hornet-protector')!;
		expect(l2.picks.map((x) => x.charm.id)).toEqual(['charm-fragile-strength', 'charm-quick-slash']);
		expect(l2.picks[0].fragile).toBe(true);
	});
	it('prefers the Unbreakable charm, and Fragile does not break in a dream fight', () => {
		const p = mark(createProfile('t', 'main'), 'charm-unbreakable-strength');
		expect(loadout(p, 'boss-false-knight')!.picks[0].charm.id).toBe('charm-unbreakable-strength');
		const q = mark(createProfile('t', 'main'), 'charm-fragile-strength');
		expect(loadout(q, 'warrior-xero')!.picks[0].fragile).toBe(false);
	});
	it('skips charms that need an ability you lack', () => {
		const p = mark(createProfile('t', 'main'), 'charm-shaman-stone', 'charm-sharp-shadow');
		const ids = loadout(p, 'boss-soul-master')!.picks.map((x) => x.charm.id);
		expect(ids).not.toContain('charm-shaman-stone');
		expect(ids).not.toContain('charm-sharp-shadow');
		mark(p, 'spell-vengeful-spirit');
		expect(loadout(p, 'boss-soul-master')!.picks.map((x) => x.charm.id)).toContain('charm-shaman-stone');
	});
	it('suggests missing charms, but never the fight\'s own reward', () => {
		const l = loadout(createProfile('t', 'main'), 'boss-flukemarm')!;
		expect(l.picks).toEqual([]);
		expect(l.missing.length).toBeGreaterThan(0);
		expect(l.missing.map((c) => c.id)).not.toContain('charm-flukenest');
		expect(loadout(createProfile('t', 'main'), 'charm-grubsong')).toBeUndefined();
	});
});
