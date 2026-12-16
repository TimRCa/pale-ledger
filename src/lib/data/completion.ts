import type { CompletionEntry, CompletionRule, Pack } from './types';

/**
 * Every source of game completion percentage. Sums to exactly 112%.
 *
 * Rules worth knowing:
 * - Charms count per charm slot (40), not per variant. Slot 36 counts once for any White Fragment,
 *   Kingsoul or Void Heart; slot 40 for Grimmchild or Carefree Melody; slots 23–25 for the Fragile
 *   or Unbreakable version.
 * - Mask Shards and Vessel Fragments only count as whole masks (4 shards) and whole vessels (3).
 * - Grubs, Pale Ore, Charm Notches, relics and the Pantheon of Hallownest give no completion.
 * - Grimm Troupe: Nightmare King Grimm or Banishment count once, whichever you choose.
 */

const item = (i: string): CompletionRule => ({ kind: 'item', item: i });
const any = (...items: string[]): CompletionRule => ({ kind: 'any', items });

function entry(id: string, label: string, percent: number, group: string, pack: Pack, rule: CompletionRule, note?: string): CompletionEntry {
	return { id, label, percent, group, pack, rule, note };
}

const BOSSES: [string, string][] = [
	['boss-gruz-mother', 'Gruz Mother'],
	['boss-false-knight', 'False Knight'],
	['boss-hornet-protector', 'Hornet Protector'],
	['boss-dung-defender', 'Dung Defender'],
	['boss-brooding-mawlek', 'Brooding Mawlek'],
	['boss-soul-master', 'Soul Master'],
	['boss-mantis-lords', 'Mantis Lords'],
	['boss-nosk', 'Nosk'],
	['boss-broken-vessel', 'Broken Vessel'],
	['boss-collector', 'The Collector'],
	['boss-uumuu', 'Uumuu'],
	['boss-hornet-sentinel', 'Hornet Sentinel'],
	['boss-traitor-lord', 'Traitor Lord'],
	['boss-watcher-knights', 'Watcher Knights']
];

/** Charm slots 1–36 (base game). Each entry: [slot, label, item ids that fill it]. */
const CHARM_SLOTS: [number, string, string[]][] = [
	[1, 'Gathering Swarm', ['charm-gathering-swarm']],
	[2, 'Wayward Compass', ['charm-wayward-compass']],
	[3, 'Grubsong', ['charm-grubsong']],
	[4, 'Stalwart Shell', ['charm-stalwart-shell']],
	[5, 'Baldur Shell', ['charm-baldur-shell']],
	[6, 'Fury of the Fallen', ['charm-fury-of-the-fallen']],
	[7, 'Quick Focus', ['charm-quick-focus']],
	[8, 'Lifeblood Heart', ['charm-lifeblood-heart']],
	[9, 'Lifeblood Core', ['charm-lifeblood-core']],
	[10, "Defender's Crest", ['charm-defenders-crest']],
	[11, 'Flukenest', ['charm-flukenest']],
	[12, 'Thorns of Agony', ['charm-thorns-of-agony']],
	[13, 'Mark of Pride', ['charm-mark-of-pride']],
	[14, 'Steady Body', ['charm-steady-body']],
	[15, 'Heavy Blow', ['charm-heavy-blow']],
	[16, 'Sharp Shadow', ['charm-sharp-shadow']],
	[17, 'Spore Shroom', ['charm-spore-shroom']],
	[18, 'Longnail', ['charm-longnail']],
	[19, 'Shaman Stone', ['charm-shaman-stone']],
	[20, 'Soul Catcher', ['charm-soul-catcher']],
	[21, 'Soul Eater', ['charm-soul-eater']],
	[22, 'Glowing Womb', ['charm-glowing-womb']],
	[23, 'Fragile / Unbreakable Heart', ['charm-fragile-heart', 'charm-unbreakable-heart']],
	[24, 'Fragile / Unbreakable Greed', ['charm-fragile-greed', 'charm-unbreakable-greed']],
	[25, 'Fragile / Unbreakable Strength', ['charm-fragile-strength', 'charm-unbreakable-strength']],
	[26, "Nailmaster's Glory", ['charm-nailmasters-glory']],
	[27, "Joni's Blessing", ['charm-jonis-blessing']],
	[28, 'Shape of Unn', ['charm-shape-of-unn']],
	[29, 'Hiveblood', ['charm-hiveblood']],
	[30, 'Dream Wielder', ['charm-dream-wielder']],
	[31, 'Dashmaster', ['charm-dashmaster']],
	[32, 'Quick Slash', ['charm-quick-slash']],
	[33, 'Spell Twister', ['charm-spell-twister']],
	[34, 'Deep Focus', ['charm-deep-focus']],
	[35, "Grubberfly's Elegy", ['charm-grubberflys-elegy']],
	[36, 'White Fragment / Kingsoul / Void Heart', ['charm-white-fragment-queen', 'charm-white-fragment-king', 'charm-kingsoul', 'charm-void-heart']]
];

const EQUIPMENT: [string, string][] = [
	['ability-mothwing-cloak', 'Mothwing Cloak'],
	['ability-mantis-claw', 'Mantis Claw'],
	['ability-crystal-heart', 'Crystal Heart'],
	['ability-monarch-wings', 'Monarch Wings'],
	['ability-ismas-tear', "Isma's Tear"],
	['ability-shade-cloak', 'Shade Cloak'],
	['ability-kings-brand', "King's Brand"]
];

const simple = (group: string, pack: Pack, percent: number, rows: [string, string][]) => rows.map(([id, label]) => entry(`c-${id}`, label, percent, group, pack, item(id)));

export const COMPLETION: CompletionEntry[] = [
	...simple('Bosses', 'base', 1, BOSSES),
	...CHARM_SLOTS.map(([slot, label, items]) =>
		entry(`c-charm-${slot}`, `Charm #${slot}: ${label}`, 1, 'Charms', 'base', items.length === 1 ? item(items[0]) : any(...items), items.length > 1 ? 'Any one of these fills the slot; variants do not count twice.' : undefined)
	),
	...simple('Equipment', 'base', 2, EQUIPMENT),
	...simple('Nail upgrades', 'base', 1, [
		['nail-sharpened', 'Sharpened Nail'],
		['nail-channelled', 'Channelled Nail'],
		['nail-coiled', 'Coiled Nail'],
		['nail-pure', 'Pure Nail']
	]),
	...simple('Nail Arts', 'base', 1, [
		['art-cyclone-slash', 'Cyclone Slash'],
		['art-great-slash', 'Great Slash'],
		['art-dash-slash', 'Dash Slash']
	]),
	...simple('Spells', 'base', 1, [
		['spell-vengeful-spirit', 'Vengeful Spirit'],
		['spell-shade-soul', 'Shade Soul'],
		['spell-desolate-dive', 'Desolate Dive'],
		['spell-descending-dark', 'Descending Dark'],
		['spell-howling-wraiths', 'Howling Wraiths'],
		['spell-abyss-shriek', 'Abyss Shriek']
	]),
	...[4, 8, 12, 16].map((n, i) => entry(`c-mask-${i + 1}`, `Mask upgrade ${i + 1} (${n} Mask Shards)`, 1, 'Masks', 'base', { kind: 'count', category: 'mask', atLeast: n }, 'Shards give nothing on their own; every 4 shards make a mask.')),
	...[3, 6, 9].map((n, i) => entry(`c-vessel-${i + 1}`, `Soul Vessel ${i + 1} (${n} Vessel Fragments)`, 1, 'Soul Vessels', 'base', { kind: 'count', category: 'vessel', atLeast: n }, 'Fragments give nothing on their own; every 3 fragments make a vessel.')),
	...simple('Dream Nail', 'base', 1, [
		['dn-dream-nail', 'Dream Nail'],
		['dn-awoken-dream-nail', 'Awoken Dream Nail'],
		['dn-seer-ascension', "Seer's final words (2400 Essence)"]
	]),
	...simple('Warrior Dreams', 'base', 1, [
		['warrior-gorb', 'Gorb'],
		['warrior-xero', 'Xero'],
		['warrior-elder-hu', 'Elder Hu'],
		['warrior-marmu', 'Marmu'],
		['warrior-no-eyes', 'No Eyes'],
		['warrior-galien', 'Galien'],
		['warrior-markoth', 'Markoth']
	]),
	...simple('Dreamers', 'base', 1, [
		['dreamer-monomon', 'Monomon the Teacher'],
		['dreamer-lurien', 'Lurien the Watcher'],
		['dreamer-herrah', 'Herrah the Beast']
	]),
	...simple('Colosseum of Fools', 'base', 1, [
		['colosseum-warrior', 'Trial of the Warrior'],
		['colosseum-conqueror', 'Trial of the Conqueror'],
		['colosseum-fool', 'Trial of the Fool']
	]),
	entry('c-charm-37', 'Charm #37: Sprintmaster', 1, 'Grimm Troupe', 'grimm-troupe', item('charm-sprintmaster')),
	entry('c-charm-38', 'Charm #38: Dreamshield', 1, 'Grimm Troupe', 'grimm-troupe', item('charm-dreamshield')),
	entry('c-charm-39', 'Charm #39: Weaversong', 1, 'Grimm Troupe', 'grimm-troupe', item('charm-weaversong')),
	entry('c-charm-40', 'Charm #40: Grimmchild / Carefree Melody', 1, 'Grimm Troupe', 'grimm-troupe', any('charm-grimmchild', 'charm-carefree-melody'), 'Either charm fills the slot.'),
	entry('c-grimm-troupe-master', 'Troupe Master Grimm', 1, 'Grimm Troupe', 'grimm-troupe', item('grimm-troupe-master')),
	entry('c-grimm-fate', 'Nightmare King Grimm or Banishment', 1, 'Grimm Troupe', 'grimm-troupe', any('grimm-nkg-ritual', 'grimm-banishment'), 'Only one of the two can be done on a save, and it counts once.'),
	entry('c-boss-hive-knight', 'Hive Knight', 1, 'Lifeblood', 'lifeblood', item('boss-hive-knight')),
	entry('c-key-godtuner', 'Godtuner', 1, 'Godmaster', 'godmaster', item('key-godtuner')),
	...[
		['pantheon-1-complete', 'Pantheon of the Master'],
		['pantheon-2-complete', 'Pantheon of the Artist'],
		['pantheon-3-complete', 'Pantheon of the Sage'],
		['pantheon-4-complete', 'Pantheon of the Knight']
	].map(([id, label]) => entry(`c-${id}`, label, 1, 'Godmaster', 'godmaster', item(id), 'The Pantheon of Hallownest gives no completion.'))
];

export const COMPLETION_MAX = 112;
