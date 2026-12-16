import type { AreaId, ItemDef, Req } from '../types';

/* ------------------------------------------------------------------ Colosseum */

export const COLOSSEUM_ITEMS: ItemDef[] = [
	{ id: 'colosseum-warrior', name: 'Trial of the Warrior', category: 'colosseum', area: 'colosseum-of-fools', summary: 'The first Colosseum trial: waves of Fools ending with two Gruz Mothers. Rewards a Charm Notch and Geo.', how: 'Climb the western chasm of Kingdom\'s Edge to the Colosseum of Fools. Pay Little Fool 100 Geo (once) and survive all waves.', cost: { geo: 100 }, markers: ['lore-colosseum-entrance'], wiki: 'Trial_of_the_Warrior', spoiler: 0 },
	{ id: 'colosseum-conqueror', name: 'Trial of the Conqueror', category: 'colosseum', area: 'colosseum-of-fools', summary: 'The second trial, with spike floors and floorless rounds, ending with two Oblobbles. Rewards a Pale Ore and Geo.', how: 'After the Trial of the Warrior, pay Little Fool 450 Geo. The Mantis Claw and Monarch Wings make the floorless rounds manageable.', requires: 'colosseum-warrior', cost: { geo: 450 }, implies: ['boss-oblobbles'], markers: ['lore-colosseum-entrance'], wiki: 'Trial_of_the_Conqueror', spoiler: 0 },
	{ id: 'colosseum-fool', name: 'Trial of the Fool', category: 'colosseum', area: 'colosseum-of-fools', summary: 'The hardest trial, ending with God Tamer and her beast. Rewards Geo.', how: 'After the Trial of the Conqueror, pay Little Fool 800 Geo. Bring upgraded spells, a strong nail and as many masks as possible.', requires: 'colosseum-conqueror', cost: { geo: 800 }, implies: ['boss-god-tamer'], markers: ['lore-colosseum-entrance'], wiki: 'Trial_of_the_Fool', spoiler: 0 }
];

/* ------------------------------------------------------------------ Grimm Troupe */

/** `route` is what this one flame needs on top of the tier's requirement (Randomizer logic). */
type FlameRow = [slug: string, area: AreaId, where: string, marker: string, route?: Req];
const NOVICE: FlameRow[] = [
	['greenpath', 'greenpath', 'in an open chamber in central Greenpath', 'lore-grimmkin-novice-greenpath'],
	['crystal-peak', 'crystal-peak', 'on the west edge of Crystal Peak', 'lore-grimmkin-novice-crystal-peak', 'ability-crystal-heart'],
	['city', 'city-of-tears', 'in the north-west City of Tears', 'lore-grimmkin-novice-city', { any: ['ability-mantis-claw', 'ability-crystal-heart', 'spell-desolate-dive'] }]
];
const MASTER: FlameRow[] = [
	['kings-pass', 'kings-pass', 'in King\'s Pass, above the entrance path', 'lore-grimmkin-master-kings-pass'],
	['resting-grounds', 'resting-grounds', 'in the Resting Grounds, west of the dream altar', 'lore-grimmkin-master-resting-grounds', { any: ['ability-crystal-heart', 'ability-monarch-wings', 'ability-ismas-tear', 'spell-desolate-dive', 'key-tram-pass', 'key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker'] }],
	['kingdoms-edge', 'kingdoms-edge', 'above the ash fields of Kingdom\'s Edge', 'lore-grimmkin-master-kingdoms-edge']
];
const NIGHTMARE: FlameRow[] = [
	['fungal-core', 'fungal-wastes', 'in the Fungal Core below the Fungal Wastes', 'lore-grimmkin-nightmare-fungal', 'ability-monarch-wings'],
	['waterways', 'royal-waterways', 'where the Royal Waterways meet the Ancient Basin', 'lore-grimmkin-nightmare-waterways'],
	['hive', 'the-hive', 'on the west side of the Hive', 'lore-grimmkin-nightmare-hive']
];

function flames(rows: FlameRow[], tier: 'Novice' | 'Master' | 'Nightmare', requires: Req): ItemDef[] {
	return rows.map(([slug, area, where, marker, route]) => ({
		id: `grimm-flame-${tier.toLowerCase()}-${slug}`,
		name: `Grimmkin ${tier} flame (${slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())})`,
		category: 'grimm',
		group: `${tier} flames`,
		area,
		summary: `One of three Grimmkin ${tier} flames for the Grimmchild.`,
		how: `With the Grimmchild equipped, find the Grimmkin ${tier} ${where} (its flame shows on your map). Defeat it to absorb the flame.`,
		requires: route ? { all: [requires, route] } : requires,
		pack: 'grimm-troupe',
		markers: [marker],
		wiki: `Grimmkin_${tier}`,
		spoiler: 1
	}));
}
const ids = (rows: FlameRow[], tier: string) => rows.map(([slug]) => `grimm-flame-${tier}-${slug}`);

export const GRIMM_ITEMS: ItemDef[] = [
	{ id: 'grimm-lantern', name: 'Light the Nightmare Lantern', category: 'grimm', group: 'The Troupe', area: 'howling-cliffs', summary: 'Summons the Grimm Troupe to Dirtmouth and starts its questline.', how: 'In the Howling Cliffs, break through two walls to a large bug corpse. Strike it with the Dream Nail, then hit the brazier below the lantern.', requires: 'dn-dream-nail', pack: 'grimm-troupe', markers: ['lore-nightmare-lantern'], wiki: 'Nightmare_Lantern', spoiler: 1 },
	...flames(NOVICE, 'Novice', 'charm-grimmchild'),
	...flames(MASTER, 'Master', { all: ids(NOVICE, 'novice') }),
	{ id: 'grimm-troupe-master', name: 'Troupe Master Grimm', category: 'grimm', group: 'The Troupe', area: 'dirtmouth', summary: 'The master of the Grimm Troupe. 1% completion.', how: 'After returning both sets of flames to Grimm in his tent, he challenges you. Don\'t attack while he bows; dodge his bats, dive-dash and fireball pillars.', requires: { all: ids(MASTER, 'master') }, boss: { encounter: 'Talk to Grimm in his tent in Dirtmouth after collecting the Master flames.' }, pack: 'grimm-troupe', markers: ['npc-grimm-tent'], wiki: 'Grimm', spoiler: 1 },
	...flames(NIGHTMARE, 'Nightmare', 'grimm-troupe-master'),
	{ id: 'grimm-nkg-ritual', name: 'Nightmare King Grimm (complete the Ritual)', aliases: ['NKG', 'Nightmare King', 'Ritual'], category: 'grimm', group: 'The Troupe', area: 'dirtmouth', summary: 'Complete the Grimm Troupe\'s ritual by defeating the Nightmare King. One of two exclusive outcomes.', how: 'After collecting the three Nightmare flames, equip the Grimmchild and Dream Nail the sleeping Grimm in his tent. Defeat the Nightmare King in his dream. The Grimmchild reaches its final form.', requires: { all: [...ids(NIGHTMARE, 'nightmare'), 'dn-dream-nail'] }, boss: { encounter: 'Dream Nail the sleeping Grimm in his tent.', dream: true }, choice: 'grimm-fate', pack: 'grimm-troupe', markers: ['npc-grimm-tent'], wiki: 'Nightmare_King_Grimm', spoiler: 2 },
	{ id: 'grimm-banishment', name: 'Banish the Grimm Troupe', aliases: ['Banishment', 'Brumm'], category: 'grimm', group: 'The Troupe', area: 'howling-cliffs', extraAreas: ['deepnest'], summary: 'End the ritual by banishing the Troupe. One of two exclusive outcomes; it replaces the Grimmchild with Carefree Melody.', how: 'After Troupe Master Grimm, talk to Brumm in the Distant Village in Deepnest. Then meet him at the Nightmare Lantern in the Howling Cliffs and smash the brazier together; don\'t leave the room in between. Afterwards talk to Nymm in Dirtmouth to receive Carefree Melody.', requires: 'grimm-troupe-master', choice: 'grimm-fate', pack: 'grimm-troupe', markers: ['lore-nightmare-lantern'], wiki: 'Grimm_Troupe', spoiler: 2 }
];

/* ------------------------------------------------------------------ Endings */

const DREAMERS = ['dreamer-monomon', 'dreamer-lurien', 'dreamer-herrah'];
const P1_4 = ['pantheon-1-complete', 'pantheon-2-complete', 'pantheon-3-complete', 'pantheon-4-complete'];

export const ENDING_ITEMS: ItemDef[] = [
	{ id: 'ending-hollow-knight', name: 'Ending: The Hollow Knight', category: 'ending', area: 'forgotten-crossroads', place: 'Temple of the Black Egg', summary: 'The first ending: defeat the Hollow Knight without the Void Heart.', how: 'With all three Dreamers destroyed, enter the Temple of the Black Egg and defeat the Hollow Knight while you do not own the Void Heart.', requires: { all: DREAMERS }, implies: ['boss-hollow-knight'], missable: 'Lost on this save once you obtain the Void Heart; with it the same fight leads to a different ending.', markers: ['lore-black-egg-temple'], wiki: 'Endings', spoiler: 2 },
	{ id: 'ending-sealed-siblings', name: 'Ending: Sealed Siblings', category: 'ending', area: 'forgotten-crossroads', place: 'Temple of the Black Egg', summary: 'Defeat the Hollow Knight while owning the Void Heart, without entering its dream.', how: 'Own the Void Heart and fight the Hollow Knight. When Hornet pins it near the end, do not use the Dream Nail; keep fighting until it falls.', requires: { all: [...DREAMERS, 'charm-void-heart'] }, implies: ['boss-hollow-knight'], markers: ['lore-black-egg-temple'], wiki: 'Endings', spoiler: 2 },
	{ id: 'ending-dream-no-more', name: 'Ending: Dream No More', category: 'ending', area: 'forgotten-crossroads', place: 'Temple of the Black Egg', summary: 'Enter the Hollow Knight\'s dream and defeat the Radiance.', how: 'Own the Void Heart and the Awoken Dream Nail. When Hornet pins the Hollow Knight, Dream Nail it to enter its dream, then defeat the Radiance.', requires: { all: [...DREAMERS, 'charm-void-heart', 'dn-awoken-dream-nail'] }, implies: ['boss-hollow-knight', 'boss-radiance'], markers: ['lore-black-egg-temple'], wiki: 'Endings', spoiler: 2 },
	{ id: 'ending-embrace-the-void', name: 'Ending: Embrace the Void', category: 'ending', area: 'godhome', summary: 'Conquer the Pantheon of Hallownest and defeat Absolute Radiance.', how: 'Complete Pantheons 1–4, own the Void Heart and clear the Pantheon of Hallownest, which ends with Absolute Radiance.', requires: { all: [...P1_4, 'charm-void-heart'] }, implies: ['pantheon-5-complete'], pack: 'godmaster', wiki: 'Endings', spoiler: 2 },
	{ id: 'ending-delicate-flower', name: 'Ending: Delicate Flower', category: 'ending', area: 'godhome', summary: 'A variation of the Pantheon of Hallownest ending.', how: 'Give the Godseeker an unbroken Delicate Flower, then clear the Pantheon of Hallownest again.', requires: { all: [...P1_4, 'charm-void-heart', 'quest-flower-godseeker'] }, implies: ['pantheon-5-complete'], reqNote: 'Clear the Pantheon of Hallownest once before giving the flower if you also want to see Embrace the Void on this save.', pack: 'godmaster', wiki: 'Endings', spoiler: 2 }
];

/* ------------------------------------------------------------------ Pantheons */

type PantheonRow = [n: number, name: string, finalBoss: string, unlock: string[], how: string];
const PANTHEONS: PantheonRow[] = [
	[1, 'Pantheon of the Master', 'Brothers Oro & Mato', ['boss-gruz-mother', 'boss-false-knight', 'boss-massive-moss-charger', 'boss-hornet-protector', 'warrior-gorb', 'boss-dung-defender', 'boss-soul-warrior', 'boss-brooding-mawlek'], 'Unlocked by beating its bosses in the world: Gruz Mother, False Knight, Massive Moss Charger, Hornet Protector, Gorb, Dung Defender, Soul Warrior and Brooding Mawlek.'],
	[2, 'Pantheon of the Artist', 'Paintmaster Sheo', ['warrior-xero', 'boss-crystal-guardian', 'boss-soul-master', 'boss-oblobbles', 'boss-mantis-lords', 'warrior-marmu', 'boss-nosk', 'boss-flukemarm', 'boss-broken-vessel'], 'Unlocked by beating Xero, Crystal Guardian, Soul Master, the Oblobbles, Mantis Lords, Marmu, Nosk, Flukemarm and Broken Vessel.'],
	[3, 'Pantheon of the Sage', 'Great Nailsage Sly', ['boss-hive-knight', 'warrior-elder-hu', 'boss-collector', 'grimm-troupe-master', 'warrior-galien', 'boss-uumuu', 'boss-hornet-sentinel'], 'Unlocked by beating Hive Knight, Elder Hu, The Collector, Troupe Master Grimm, Galien, Uumuu and Hornet Sentinel.'],
	[4, 'Pantheon of the Knight', 'Pure Vessel', ['pantheon-1-complete', 'pantheon-2-complete', 'pantheon-3-complete', 'boss-enraged-guardian', 'warrior-no-eyes', 'boss-traitor-lord', 'warrior-markoth', 'boss-watcher-knights'], 'Unlocked after Pantheons 1–3, plus Enraged Guardian, No Eyes, Traitor Lord, Markoth and the Watcher Knights in the world.'],
	[5, 'Pantheon of Hallownest', 'Absolute Radiance', [...P1_4, 'charm-void-heart'], 'Unlocked after Pantheons 1–4; entering needs the Void Heart.']
];

const BINDINGS = [
	['nail', 'Nail', 'Nail damage is reduced.'],
	['shell', 'Shell', 'Your masks are limited.'],
	['charms', 'Charms', 'Charms cannot be used.'],
	['soul', 'Soul', 'Soul is limited.']
] as const;

export const PANTHEON_ITEMS: ItemDef[] = PANTHEONS.flatMap(([n, name, finalBoss, unlock, unlockText]): ItemDef[] => {
	const base = `pantheon-${n}`;
	const common = { category: 'pantheon' as const, group: `P${n}: ${name}`, area: 'godhome' as const, pack: 'godmaster' as const, wiki: name.replace(/ /g, '_') };
	const done = `${base}-complete`;
	return [
		{ ...common, id: done, name: `P${n}: ${name}`, summary: `Clear the ${name} in one run, ending with ${finalBoss}.${n <= 4 ? ' Counts toward completion.' : ''}`, how: `${unlockText} Enter its door in Godhome and beat every boss in a row; hot springs restore you between sets. Deaths inside Godhome are dreams and do not end a Steel Soul save.`, requires: { all: ['key-godtuner', ...unlock] }, spoiler: n === 5 ? 2 : 1 },
		...BINDINGS.map(([slug, label, effect]): ItemDef => ({ ...common, id: `${base}-binding-${slug}`, name: `P${n}: ${label} binding`, summary: `Complete the ${name} with the ${label} binding active. ${effect}`, how: `Before entering, use the Godtuner at the Pantheon door to activate the ${label} binding, then clear the Pantheon.`, requires: done, spoiler: 1 })),
		{ ...common, id: `${base}-all-bindings`, name: `P${n}: all bindings at once`, summary: `Complete the ${name} with all four bindings active at the same time.`, how: 'Activate all four bindings at the Pantheon door, then clear it. The door shows a special frame afterwards.', requires: done, spoiler: 1 },
		{ ...common, id: `${base}-no-hit`, name: `P${n}: no damage`, summary: `Clear the ${name} without taking a single hit. A personal challenge recorded on the door.`, how: 'Clear the Pantheon without taking damage. Shown for reference; not part of the Everything goal.', requires: done, everything: false, spoiler: 1 }
	];
});

const ALL_BINDING_IDS = [1, 2, 3, 4, 5].flatMap((n) => BINDINGS.map(([slug]) => `pantheon-${n}-binding-${slug}`));

export const GODHOME_ITEMS: ItemDef[] = [
	{ id: 'godhome-lifeblood-door', name: 'Godhome Lifeblood door', category: 'pantheon', group: 'Godhome secrets', area: 'godhome', summary: 'A sealed room in Godhome that opens after enough Pantheon bindings.', how: 'Complete 8 Pantheon bindings in total (any mix). The door in Godhome then opens; inside, a Lifeblood cocoon gives extra blue masks.', requires: 'pantheon-1-complete', approx: true, reqNote: 'Needs 8 completed Pantheon bindings in total, counted across all Pantheons.', pack: 'godmaster', wiki: 'Godhome', spoiler: 1 },
	{ id: 'godhome-land-of-storms', name: 'Land of Storms', aliases: ['Weathered Mask'], category: 'pantheon', group: 'Godhome secrets', area: 'godhome', summary: 'A hidden final reward of Godhome.', how: 'Complete every binding on every Pantheon. A path then opens to the Land of Storms, where the Weathered Mask journal entry is found.', requires: { all: ALL_BINDING_IDS }, implies: ['hj-weathered-mask'], pack: 'godmaster', wiki: 'Land_of_Storms', spoiler: 2 },
	{ id: 'godhome-intruder', name: 'Intruder discovered', category: 'pantheon', group: 'Godhome secrets', area: 'godhome', place: 'Hall of Gods', summary: 'Zote has snuck his own statue into the Hall of Gods.', how: 'In the upper right of the Hall of Gods, break the wall to find Zote\'s statue.', requires: 'key-godtuner', pack: 'godmaster', wiki: 'Hall_of_Gods', spoiler: 1 },
	{ id: 'godhome-eternal-ordeal', name: 'The Eternal Ordeal', category: 'pantheon', group: 'Godhome secrets', area: 'godhome', summary: 'An endless Zoteling gauntlet behind Zote\'s statue.', how: 'Use Zote\'s statue in the Hall of Gods and survive the Eternal Ordeal. The save records it once 57 Zotelings have been defeated.', requires: 'godhome-intruder', pack: 'godmaster', wiki: 'Eternal_Ordeal', spoiler: 1 }
];

/* ------------------------------------------------------------------ Hall of Gods */

/** `req` is a single item, or the Pantheon of Hallownest entry requirement for statues that unlock only by reaching them there. */
type StatueRow = [slug: string, name: string, req: string | Req | null, note?: string];
const HALLOWNEST_ENTRY: Req = { all: [...P1_4, 'charm-void-heart'] };
const STATUES: StatueRow[] = [
	['gruz-mother', 'Gruz Mother', 'boss-gruz-mother'],
	['vengefly-king', 'Vengefly King', 'boss-vengefly-king'],
	['brooding-mawlek', 'Brooding Mawlek', 'boss-brooding-mawlek'],
	['false-knight', 'False Knight', 'boss-false-knight'],
	['failed-champion', 'Failed Champion', 'boss-failed-champion'],
	['hornet-protector', 'Hornet Protector', 'boss-hornet-protector'],
	['hornet-sentinel', 'Hornet Sentinel', 'boss-hornet-sentinel'],
	['massive-moss-charger', 'Massive Moss Charger', 'boss-massive-moss-charger'],
	['flukemarm', 'Flukemarm', 'boss-flukemarm'],
	['mantis-lords', 'Mantis Lords', 'boss-mantis-lords'],
	['sisters-of-battle', 'Sisters of Battle', HALLOWNEST_ENTRY, 'All three Mantis Lords at once. The statue unlocks once you reach them as the 15th boss of the Pantheon of Hallownest; you do not need to finish the pantheon.'],
	['oblobbles', 'Oblobbles', 'boss-oblobbles'],
	['hive-knight', 'Hive Knight', 'boss-hive-knight'],
	['broken-vessel', 'Broken Vessel', 'boss-broken-vessel'],
	['lost-kin', 'Lost Kin', 'boss-lost-kin'],
	['nosk', 'Nosk', 'boss-nosk'],
	['winged-nosk', 'Winged Nosk', HALLOWNEST_ENTRY, 'The flying form of Nosk. The statue unlocks once you reach it as the 28th boss of the Pantheon of Hallownest; you do not need to finish the pantheon.'],
	['the-collector', 'The Collector', 'boss-collector'],
	['god-tamer', 'God Tamer', 'boss-god-tamer'],
	['crystal-guardian', 'Crystal Guardian', 'boss-crystal-guardian'],
	['enraged-guardian', 'Enraged Guardian', 'boss-enraged-guardian'],
	['uumuu', 'Uumuu', 'boss-uumuu'],
	['traitor-lord', 'Traitor Lord', 'boss-traitor-lord'],
	['grey-prince-zote', 'Grey Prince Zote', 'boss-grey-prince-zote'],
	['soul-warrior', 'Soul Warrior', 'boss-soul-warrior'],
	['soul-master', 'Soul Master', 'boss-soul-master'],
	['soul-tyrant', 'Soul Tyrant', 'boss-soul-tyrant'],
	['dung-defender', 'Dung Defender', 'boss-dung-defender'],
	['white-defender', 'White Defender', 'boss-white-defender'],
	['watcher-knight', 'Watcher Knight', 'boss-watcher-knights'],
	['no-eyes', 'No Eyes', 'warrior-no-eyes'],
	['marmu', 'Marmu', 'warrior-marmu'],
	['galien', 'Galien', 'warrior-galien'],
	['markoth', 'Markoth', 'warrior-markoth'],
	['xero', 'Xero', 'warrior-xero'],
	['gorb', 'Gorb', 'warrior-gorb'],
	['elder-hu', 'Elder Hu', 'warrior-elder-hu'],
	['oro-mato', 'Oro & Mato', 'pantheon-1-complete', 'First fought at the end of the Pantheon of the Master.'],
	['paintmaster-sheo', 'Paintmaster Sheo', 'pantheon-2-complete', 'First fought at the end of the Pantheon of the Artist.'],
	['nailsage-sly', 'Nailsage Sly', 'pantheon-3-complete', 'First fought at the end of the Pantheon of the Sage.'],
	['pure-vessel', 'Pure Vessel', 'pantheon-4-complete', 'First fought at the end of the Pantheon of the Knight.'],
	['grimm', 'Grimm', 'grimm-troupe-master'],
	['nightmare-king', 'Nightmare King', 'grimm-nkg-ritual', 'Tied to the Nightmare King fight; if the Troupe was banished on this save the statue may not be available.'],
	['radiance', 'Radiance', 'boss-radiance']
];

export const HALL_OF_GODS_ITEMS: ItemDef[] = STATUES.map(([slug, name, req, note], i) => ({
	id: `hog-${slug}`,
	name: `Statue: ${name}`,
	category: 'hall-of-gods',
	group: i < 22 ? 'Hall of Gods: lower' : 'Hall of Gods: upper',
	area: 'godhome',
	summary: `Hall of Gods statue for ${name}. Track the highest difficulty you have beaten: Attuned, Ascended, then Radiant.`,
	how: `Unlock the statue by ${typeof req === 'object' && req ? `reaching ${name} in the Pantheon of Hallownest` : `defeating ${name} ${req?.startsWith('pantheon') ? 'in its Pantheon' : 'in the world'}`}, then challenge it in the Hall of Gods. Beat it at Attuned, Ascended and Radiant (Radiant: one hit kills you).`,
	requires: req ? { all: ['key-godtuner', req] } : 'key-godtuner',
	approx: note?.includes('not verified') ? true : undefined,
	reqNote: note,
	levels: ['Attuned', 'Ascended', 'Radiant'],
	pack: 'godmaster',
	wiki: 'Hall_of_Gods',
	spoiler: 1
}));

/* ------------------------------------------------------------------ White Palace */

export const PALACE_ITEMS: ItemDef[] = [
	{ id: 'palace-entered', name: 'Enter the White Palace', category: 'palace', area: 'white-palace', summary: 'The Pale King\'s palace, preserved in a dream. A platforming gauntlet with little combat.', how: 'In the Palace Grounds in the east of the Ancient Basin, strike one of the Kingsmould corpses with the Awoken Dream Nail.', requires: 'dn-awoken-dream-nail', markers: ['lore-palace-grounds', 'lore-white-palace-entrance'], wiki: 'White_Palace', spoiler: 1 },
	{ id: 'palace-workshop', name: "Pale King's workshop", category: 'palace', area: 'white-palace', summary: 'A hidden workshop inside the White Palace.', how: 'Find the secret room in the White Palace that holds the Pale King\'s workshop.', requires: 'palace-entered', wiki: 'White_Palace', spoiler: 2 },
	{ id: 'palace-white-lady-room', name: "White Lady's room", category: 'palace', area: 'white-palace', summary: 'A hidden room inside the White Palace.', how: 'Break the floor in the right place to drop into the White Lady\'s old room.', requires: 'palace-entered', wiki: 'White_Palace', spoiler: 2 },
	{ id: 'palace-throne-tablet', name: 'Throne room lore tablet', category: 'palace', area: 'white-palace', summary: 'A hidden lore tablet near the throne.', how: 'In the throne room, break the right wall to find the tablet.', requires: 'palace-entered', markers: ['lore-white-palace-throne'], wiki: 'White_Palace', spoiler: 2 },
	{ id: 'palace-pop-entrance', name: 'Path of Pain entrance', category: 'palace', area: 'white-palace', summary: 'The hidden entrance to the hardest platforming challenge in the game.', how: 'In the White Palace, break the left wall above the lift area.', requires: { all: ['palace-entered', 'ability-shade-cloak', 'ability-monarch-wings', 'ability-crystal-heart'] }, approx: true, reqNote: 'The Path of Pain uses all movement abilities.', markers: ['lore-path-of-pain'], wiki: 'Path_of_Pain', spoiler: 2 },
	{ id: 'palace-path-of-pain', name: 'Complete the Path of Pain', category: 'palace', area: 'white-palace', summary: 'Survive the Path of Pain. Its end records the Seal of Binding in the Hunter\'s Journal.', how: 'Clear the whole Path of Pain: saw blades, spikes and thorns with very few safe spots. Practice each section and use the Shade Cloak through the blades.', requires: 'palace-pop-entrance', implies: ['hj-seal-of-binding'], markers: ['lore-path-of-pain'], wiki: 'Path_of_Pain', spoiler: 2 }
];
