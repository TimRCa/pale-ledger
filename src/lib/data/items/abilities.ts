import type { ItemDef } from '../types';

export const ABILITY_ITEMS: ItemDef[] = [
	// ── Equipment abilities (2% each) ──
	{
		id: 'ability-mothwing-cloak', name: 'Mothwing Cloak', aliases: ['Dash'], category: 'ability', area: 'greenpath',
		summary: 'Lets you dash horizontally, in the air or on the ground.',
		how: 'Defeat Hornet Protector in her arena in central Greenpath; the cloak lies where she fled. The usual route there is through Greenpath from the Crossroads.',
		hint: 'Guarded by a skilled protector in a lush green land.',
		requires: 'spell-vengeful-spirit', reqNote: 'Vengeful Spirit is the usual way past the early Greenpath obstacles; skilled players can skip it.', approx: true,
		implies: ['boss-hornet-protector'], markers: ['ability-mothwing-cloak'], spoiler: 0
	},
	{
		id: 'ability-mantis-claw', name: 'Mantis Claw', aliases: ['Wall jump', 'Walljump'], category: 'ability', area: 'fungal-wastes', place: 'Mantis Village',
		summary: 'Lets you cling to walls and jump off them.',
		how: 'Go through the Mantis Village in the south-west of the Fungal Wastes. The claw lies on a ledge in a side room above the village; Mantis Youths attack on the way.',
		hint: 'A sharp claw lies forgotten near a village of warriors.',
		requires: { any: ['ability-mothwing-cloak', 'ability-monarch-wings'] }, markers: ['ability-mantis-claw'], spoiler: 0
	},
	{
		id: 'ability-crystal-heart', name: 'Crystal Heart', aliases: ['Super dash', 'Superdash'], category: 'ability', area: 'crystal-peak',
		summary: 'Charge up and launch into a long, fast super dash.',
		how: 'In the east of Crystal Peak, ride and climb through the conveyor rooms to a chamber with a dead mining golem. Its crystal core is the Crystal Heart.',
		hint: 'Something powerful beats deep inside the mines.',
		requires: { any: ['ability-monarch-wings', { all: ['ability-mantis-claw', 'ability-mothwing-cloak'] }] }, markers: ['ability-crystal-heart'], spoiler: 0
	},
	{
		id: 'ability-monarch-wings', name: 'Monarch Wings', aliases: ['Double jump'], category: 'ability', area: 'ancient-basin',
		summary: 'Lets you jump a second time in mid-air.',
		how: 'Defeat Broken Vessel in the Ancient Basin. The wings are in the room past its arena.',
		hint: 'Something light was dropped far below the rainy city.',
		requires: 'ability-crystal-heart', implies: ['boss-broken-vessel'], markers: ['ability-monarch-wings'], spoiler: 1
	},
	{
		id: 'ability-ismas-tear', name: "Isma's Tear", aliases: ['Acid armour', 'Acid swim'], category: 'ability', area: 'royal-waterways', place: "Isma's Grove",
		summary: 'Protects you from acid so you can swim through it.',
		how: "In Isma's Grove in the east of the Royal Waterways, past the Dung Defender's area. Super dash across the acid to reach the grove; the tear hangs above Isma.",
		hint: 'A precious item lies in a grove reached from the waterways.',
		requires: 'ability-crystal-heart', reqNote: 'Also reachable from Kingdom\'s Edge through the lower Waterways.', approx: true, markers: ['ability-ismas-tear'], spoiler: 1
	},
	{
		id: 'ability-shade-cloak', name: 'Shade Cloak', aliases: ['Shadow dash'], category: 'ability', area: 'the-abyss',
		summary: 'Upgrades the dash: pass through enemies and black Shade Gates while invulnerable.',
		how: 'In the far east of the Abyss. Use the Monarch Wings to climb the void-filled rooms; the cloak waits at a void fountain.',
		hint: 'Guarded by a massive royal door behind the darkness.',
		requires: 'ability-kings-brand', markers: ['ability-shade-cloak'], spoiler: 2
	},
	{
		id: 'ability-kings-brand', name: "King's Brand", category: 'ability', area: 'kingdoms-edge', place: 'Cast-Off Shell',
		summary: 'A royal mark that opens the way into the Abyss. Counts as equipment (2%).',
		how: 'Defeat Hornet Sentinel in the far east of Kingdom\'s Edge, then continue into the Cast-Off Shell where the brand lies.',
		hint: 'A mark of royalty waits at the edge of the world.',
		requires: 'ability-monarch-wings', implies: ['boss-hornet-sentinel'], markers: ['key-kings-brand'], spoiler: 2
	},

	// ── Spells (1% each) ──
	{
		id: 'spell-vengeful-spirit', name: 'Vengeful Spirit', aliases: ['Fireball'], category: 'spell', area: 'forgotten-crossroads', place: 'Ancestral Mound',
		summary: 'Fires a spirit projectile. Costs 33 Soul.',
		how: 'Enter the Ancestral Mound in the west of the Forgotten Crossroads. Talk to the Snail Shaman, climb the mound, defeat the Aspid Hunters and take the spell at the top.',
		hint: 'A mysterious shaman lives somewhere below Dirtmouth.',
		markers: ['ability-vengeful-spirit'], spoiler: 0
	},
	{
		id: 'spell-shade-soul', name: 'Shade Soul', category: 'spell', area: 'city-of-tears', place: 'Soul Sanctum',
		summary: 'Upgrade of Vengeful Spirit: larger, stronger projectile.',
		how: 'Use the Elegant Key on the locked door in the Soul Sanctum. Defeat the Soul Warrior behind it and take the spell.',
		hint: 'Locked away in a sanctum of soul researchers.',
		requires: { all: ['spell-vengeful-spirit', 'key-elegant-key', { any: ['ability-mantis-claw', 'ability-crystal-heart', { all: ['ability-mothwing-cloak', { any: ['key-lumafly-lantern', 'key-tram-pass'] }] }] }] }, markers: ['ability-shade-soul'], spoiler: 1
	},
	{
		id: 'spell-desolate-dive', name: 'Desolate Dive', aliases: ['Dive', 'Quake'], category: 'spell', area: 'city-of-tears', place: 'Soul Sanctum',
		summary: 'Slam downwards with soul; breaks weak floors.',
		how: 'Defeat the Soul Master at the top of the Soul Sanctum. You fall through the floor and pick up the spell in the room below.',
		hint: 'Held by the master of a soul sanctum.',
		requires: { any: ['ability-crystal-heart', 'ability-monarch-wings', { all: ['ability-mantis-claw', 'key-city-crest'] }, { all: ['ability-mothwing-cloak', 'key-tram-pass'] }] }, implies: ['boss-soul-master'], markers: ['ability-desolate-dive'], spoiler: 1
	},
	{
		id: 'spell-descending-dark', name: 'Descending Dark', category: 'spell', area: 'crystal-peak', place: 'Crystallised Mound',
		summary: 'Upgrade of Desolate Dive: a stronger, darker slam.',
		how: 'Super dash and dive into the Crystallised Mound in the east of Crystal Peak (the room before it is dark). Break the crystal around the snail shaman remains to get the spell.',
		hint: 'Sealed inside a mound of crystal.',
		requires: { all: ['spell-desolate-dive', 'key-lumafly-lantern', { any: ['ability-crystal-heart', { all: ['ability-mothwing-cloak', 'ability-monarch-wings'] }] }] }, markers: ['ability-descending-dark'], spoiler: 1
	},
	{
		id: 'spell-howling-wraiths', name: 'Howling Wraiths', aliases: ['Scream', 'Shriek'], category: 'spell', area: 'fog-canyon', place: 'Overgrown Mound',
		summary: 'Blasts spirits upwards. Costs 33 Soul.',
		how: 'Find the Overgrown Mound in the north-west of Fog Canyon, next to the way into Queen\'s Gardens. Survive the waves of Squits inside, then take the spell.',
		hint: 'In an overgrown mound hidden in the fog.',
		requires: 'ability-mantis-claw', markers: ['ability-howling-wraiths'], spoiler: 1
	},
	{
		id: 'spell-abyss-shriek', name: 'Abyss Shriek', category: 'spell', area: 'the-abyss',
		summary: 'Upgrade of Howling Wraiths.',
		how: 'In the south-west of the Abyss, cast Howling Wraiths at the shaman remains on the pedestal to receive the upgrade.',
		hint: 'A shaman\'s voice echoes in the deepest dark.',
		requires: { all: ['ability-kings-brand', 'spell-howling-wraiths'] }, markers: ['ability-abyss-shriek'], spoiler: 2
	},

	// ── Nail upgrades (1% each) ──
	{
		id: 'nail-sharpened', name: 'Sharpened Nail', category: 'nail', area: 'city-of-tears', place: "Nailsmith's hut",
		summary: 'First nail upgrade (damage 5 → 9).',
		how: 'Pay the Nailsmith 250 Geo. His hut is in the west of the City of Tears, reached through the rooftops above the main area.',
		requires: 'key-city-crest', reqNote: 'Any way into the City works.', cost: { geo: 250 }, markers: ['ability-nail-upgrades'], wiki: 'Nail', spoiler: 0
	},
	{
		id: 'nail-channelled', name: 'Channelled Nail', aliases: ['Channeled Nail'], category: 'nail', area: 'city-of-tears', place: "Nailsmith's hut",
		summary: 'Second nail upgrade (damage 9 → 13).',
		how: 'Pay the Nailsmith 800 Geo and 1 Pale Ore after the Sharpened Nail.',
		requires: 'nail-sharpened', cost: { geo: 800, paleOre: 1 }, markers: ['ability-nail-upgrades'], wiki: 'Nail', spoiler: 0
	},
	{
		id: 'nail-coiled', name: 'Coiled Nail', category: 'nail', area: 'city-of-tears', place: "Nailsmith's hut",
		summary: 'Third nail upgrade (damage 13 → 17).',
		how: 'Pay the Nailsmith 2000 Geo and 2 Pale Ore after the Channelled Nail.',
		requires: 'nail-channelled', cost: { geo: 2000, paleOre: 2 }, markers: ['ability-nail-upgrades'], wiki: 'Nail', spoiler: 0
	},
	{
		id: 'nail-pure', name: 'Pure Nail', category: 'nail', area: 'city-of-tears', place: "Nailsmith's hut",
		summary: 'Final nail upgrade (damage 17 → 21). Afterwards the Nailsmith asks a favour (see NPC quests).',
		how: 'Pay the Nailsmith 4000 Geo and 3 Pale Ore after the Coiled Nail. All 6 Pale Ore are needed in total.',
		requires: 'nail-coiled', cost: { geo: 4000, paleOre: 3 }, markers: ['ability-nail-upgrades'], wiki: 'Nail', spoiler: 0
	},

	// ── Nail Arts (1% each) ──
	{
		id: 'art-cyclone-slash', name: 'Cyclone Slash', category: 'nail-art', area: 'howling-cliffs', place: "Nailmaster Mato's hut",
		summary: 'Spin attack hitting all around you.',
		how: 'Talk to Nailmaster Mato in his hut in the east of the Howling Cliffs. He teaches it for free.',
		markers: ['ability-cyclone-slash', 'npc-nailmaster-mato'], spoiler: 0
	},
	{
		id: 'art-great-slash', name: 'Great Slash', category: 'nail-art', area: 'greenpath', place: "Nailmaster Sheo's hut",
		summary: 'Charged, powerful forward slash.',
		how: 'Reach Nailmaster Sheo\'s hut at the far west end of Greenpath, through a long spiked tunnel, and talk to him. Free.',
		requires: { any: [{ all: ['ability-mothwing-cloak', { any: ['ability-crystal-heart', 'ability-monarch-wings'] }] }, { all: ['ability-crystal-heart', 'ability-monarch-wings'] }] }, reqNote: 'The hut sits past a long gap: Mothwing Cloak with Crystal Heart or Monarch Wings, or both of those two together.',
		markers: ['ability-great-slash', 'npc-nailmaster-sheo'], spoiler: 0
	},
	{
		id: 'art-dash-slash', name: 'Dash Slash', category: 'nail-art', area: 'kingdoms-edge', place: "Nailmaster Oro's hut",
		summary: 'Charged slash performed while dashing.',
		how: 'Pay Nailmaster Oro 800 Geo at his hut in the south-east of Kingdom\'s Edge.',
		cost: { geo: 800 }, markers: ['ability-dash-slash', 'npc-nailmaster-oro'], spoiler: 1
	},

	// ── Dream Nail & Seer (Essence) ──
	{
		id: 'dn-dream-nail', name: 'Dream Nail', category: 'dream-nail', area: 'resting-grounds',
		summary: 'Cuts through the veil between dreams: collects Essence, reads thoughts and opens dream fights. 1% completion.',
		how: 'Climb to the top of the Resting Grounds and strike the glowing altar. Survive the short dream sequence to receive the Dream Nail, then speak to the Seer nearby.',
		hint: 'A weapon from the dream world, where souls rest peacefully.',
		markers: ['dreamer-dream-nail'], spoiler: 0
	},
	{
		id: 'dn-glade-of-hope', name: "Spirits' Glade opened", aliases: ['Glade of Hope'], category: 'dream-nail', area: 'resting-grounds', place: "Spirits' Glade",
		summary: 'The Seer opens the door to the Spirits\' Glade.',
		how: 'Collect 200 Essence and talk to the Seer.', requires: 'dn-dream-nail', cost: { essence: 200 }, wiki: "Spirits'_Glade", spoiler: 1
	},
	{
		id: 'dn-dreamgate', name: 'Dreamgate', category: 'dream-nail', area: 'resting-grounds',
		summary: 'Place a dream portal and warp back to it at will.',
		how: 'Collect 900 Essence and talk to the Seer.', requires: 'dn-dream-nail', cost: { essence: 900 }, markers: ['dreamer-dream-gate'], spoiler: 1
	},
	{
		id: 'dn-awoken-dream-nail', name: 'Awoken Dream Nail', category: 'dream-nail', area: 'resting-grounds',
		summary: 'Upgraded Dream Nail; needed to enter the White Palace and to reach the true final boss. 1% completion.',
		how: 'Collect 1800 Essence and talk to the Seer.', requires: 'dn-dream-nail', cost: { essence: 1800 }, wiki: 'Dream_Nail', markers: ['dreamer-awoken-dream-nail'],
		implies: ['dn-dream-nail'], spoiler: 1
	},
	{
		id: 'dn-seer-ascension', name: "The Seer's final words", aliases: ['Seer ascension', '2400 Essence'], category: 'dream-nail', area: 'resting-grounds',
		summary: 'The Seer\'s last reward. 1% completion.',
		how: 'Collect 2400 Essence and talk to the Seer. She shares her final words and departs. (Her Mask Shard reward comes earlier, at 1500.)',
		requires: 'dn-awoken-dream-nail', cost: { essence: 2400 }, wiki: 'Seer', implies: ['dn-awoken-dream-nail'], spoiler: 1
	}
];
