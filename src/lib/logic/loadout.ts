/**
 * Charm loadout before a fight: the best charms the player owns that fit their notches, in the
 * boss's order of preference (data/loadouts.ts). Pure function over (data, profile).
 */
import { ITEM_BY_ID } from '#lib/data/index.ts';
import { CHARM_ROLE, DEFAULT_PICKS, LOADOUTS } from '#lib/data/loadouts.ts';
import type { ItemDef } from '#lib/data/types.ts';
import { countCategory } from './evaluate';
import { isDone, type Profile } from './progress';

/** Notches every save starts with. */
export const BASE_NOTCHES = 3;

/** Abilities or spells a charm needs to be any use. */
const NEEDS: Record<string, string[]> = {
	'sharp-shadow': ['ability-shade-cloak'],
	dashmaster: ['ability-mothwing-cloak'],
	flukenest: ['spell-vengeful-spirit'],
	'shaman-stone': ['spell-vengeful-spirit', 'spell-desolate-dive', 'spell-howling-wraiths'],
	'spell-twister': ['spell-vengeful-spirit', 'spell-desolate-dive', 'spell-howling-wraiths']
};

export const hasLoadout = (id: string): boolean => id in LOADOUTS;

/** Charm item for a key: `strength` / `heart` resolve to the Unbreakable charm when owned, else the Fragile one. */
function charmFor(p: Profile, key: string): ItemDef | undefined {
	if (key === 'strength' || key === 'heart') {
		const u = ITEM_BY_ID.get(`charm-unbreakable-${key}`)!;
		return isDone(p, u) ? u : ITEM_BY_ID.get(`charm-fragile-${key}`);
	}
	return ITEM_BY_ID.get(`charm-${key}`);
}

const usable = (p: Profile, key: string) => (NEEDS[key] ?? []).length === 0 || NEEDS[key].some((id) => isDone(p, ITEM_BY_ID.get(id)!));

export function notchesOwned(p: Profile): number {
	return BASE_NOTCHES + countCategory(p, 'notch');
}

export interface LoadoutPick {
	charm: ItemDef;
	cost: number;
	why: string;
	/** Picked for this boss in particular (rather than as an all-rounder). */
	forBoss: boolean;
	/** Breaks if you die (Fragile charms outside dream fights). */
	fragile: boolean;
}

export interface Loadout {
	style: string;
	notches: number;
	used: number;
	picks: LoadoutPick[];
	/** Charms the player does not own yet that would help here, best first. */
	missing: ItemDef[];
}

/** Suggested charms for a fight, or undefined when the item is not a fight with suggestions. */
export function loadout(p: Profile, bossId: string): Loadout | undefined {
	const def = LOADOUTS[bossId];
	if (!def) return undefined;
	const boss = ITEM_BY_ID.get(bossId);
	const dream = !!boss?.boss?.dream || boss?.category === 'warrior';
	const notches = notchesOwned(p);
	const picks: LoadoutPick[] = [];
	const seen = new Set<string>();
	let used = 0;
	for (const key of [...def.picks, ...DEFAULT_PICKS]) {
		if (seen.has(key)) continue;
		seen.add(key);
		const charm = charmFor(p, key);
		if (!charm || !isDone(p, charm) || !usable(p, key)) continue;
		const cost = charm.charm!.notches;
		if (used + cost > notches) continue;
		used += cost;
		picks.push({ charm, cost, why: def.why?.[key] ?? CHARM_ROLE[key] ?? charm.charm!.effect, forBoss: def.picks.includes(key), fragile: charm.id.startsWith('charm-fragile-') && !dream });
		if (used >= notches) break;
	}
	// Charms that would help but are not owned: never the fight's own reward.
	const missing = def.picks
		.map((key) => charmFor(p, key))
		.filter((c): c is ItemDef => !!c && !isDone(p, c) && !(c.implies ?? []).includes(bossId))
		.slice(0, 3);
	return { style: def.style, notches, used, picks, missing };
}
