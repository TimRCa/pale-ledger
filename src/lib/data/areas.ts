import type { AreaDef } from './types';

/**
 * Areas of Hallownest. `requires` is guidance only: most areas have several entrances, so
 * those requirements use `any`. Map positions come from item markers (see data/art.ts).
 */
export const AREAS: AreaDef[] = [
	{
		id: 'kings-pass',
		name: "King's Pass",
		summary: 'The cliffside path where the game begins, leading east into Dirtmouth.',
		accessNote: 'Starting area. Always reachable from the west side of Dirtmouth.',
		mapSlug: 'kings-pass',
		wiki: "King's_Pass",
		spoiler: 0
	},
	{
		id: 'dirtmouth',
		name: 'Dirtmouth',
		aliases: ['Town'],
		summary: 'The quiet surface town above Hallownest. Shops, the Stag Station and the well down into the kingdom.',
		accessNote: 'Always reachable.',
		mapSlug: 'dirtmouth',
		wiki: 'Dirtmouth',
		spoiler: 0
	},
	{
		id: 'forgotten-crossroads',
		name: 'Forgotten Crossroads',
		aliases: ['Crossroads', 'Infected Crossroads', 'Temple of the Black Egg', 'Ancestral Mound'],
		summary: 'The first underground area, directly below Dirtmouth. Hub connecting most early areas.',
		accessNote: 'Down the well in Dirtmouth. No requirements.',
		mapSlug: 'forgotten-crossroads',
		wiki: 'Forgotten_Crossroads',
		spoiler: 0
	},
	{
		id: 'greenpath',
		name: 'Greenpath',
		aliases: ['Lake of Unn', 'Stone Sanctuary'],
		summary: 'Overgrown, mossy region west of the Crossroads.',
		requires: 'spell-vengeful-spirit',
		accessNote: 'West exit of the Forgotten Crossroads. An Elder Baldur blocks the way in; kill it with Vengeful Spirit from the Snail Shaman in the Ancestral Mound.',
		mapSlug: 'greenpath',
		wiki: 'Greenpath',
		spoiler: 0
	},
	{
		id: 'howling-cliffs',
		name: 'Howling Cliffs',
		aliases: ['Cliffs', "Joni's Repose", 'Stag Nest'],
		summary: 'Windswept cliffs in the far north-west, above Greenpath.',
		requires: 'ability-mantis-claw',
		accessNote:
			'All three ways in need the Mantis Claw: a secret passage left of the start in King\'s Pass, a connection from north Greenpath, or the Stag Nest once every other Stag Station is open. Baldur Shell can be taken without the claw, but nothing else.',
		mapSlug: 'howling-cliffs',
		wiki: 'Howling_Cliffs',
		spoiler: 0
	},
	{
		id: 'fog-canyon',
		name: 'Fog Canyon',
		aliases: ["Teacher's Archives", 'Overgrown Mound'],
		summary: 'Misty, jellyfish-filled caverns between Greenpath, the Crossroads and the Fungal Wastes.',
		requires: { any: ['ability-mothwing-cloak', 'ability-mantis-claw'] },
		accessNote:
			'The north part opens from Greenpath. The east and centre with the Teacher\'s Archives lie behind a Shade Gate (Shade Cloak); they can also be reached from a hidden passage in the Forgotten Crossroads with the Crystal Heart, Mothwing Cloak, Monarch Wings or Isma\'s Tear, or from the Fungal Wastes near the Leg Eater with Isma\'s Tear.',
		mapSlug: 'fog-canyon',
		wiki: 'Fog_Canyon',
		spoiler: 0
	},
	{
		id: 'fungal-wastes',
		name: 'Fungal Wastes',
		aliases: ["Queen's Station", 'Mantis Village', 'Fungal Core'],
		summary: 'Fungus-filled caverns south of the Crossroads, home of the Mantis tribe.',
		requires: 'ability-mothwing-cloak',
		accessNote:
			'From the south-west of the Forgotten Crossroads near the Hot Spring, or from Queen\'s Station below Fog Canyon. Both ways need the Mothwing Cloak to get further in.',
		mapSlug: 'fungal-wastes',
		wiki: 'Fungal_Wastes',
		spoiler: 0
	},
	{
		id: 'city-of-tears',
		name: 'City of Tears',
		aliases: ['City', 'Soul Sanctum', "Watcher's Spire", 'Tower of Love', "King's Station", 'City Storerooms', 'Pleasure House'],
		summary: 'The rain-soaked capital of Hallownest at the heart of the kingdom.',
		requires: { any: ['key-city-crest', 'ability-mantis-claw', 'spell-desolate-dive', 'key-tram-pass'] },
		accessNote:
			'The west gate in the Fungal Wastes opens with the City Crest. The east part can be reached by tram (Tram Pass) through the Ancient Basin or Kingdom\'s Edge, or by the lift from the Resting Grounds. The great lift to the Crossroads is unlocked from the City side.',
		mapSlug: 'city-of-tears',
		wiki: 'City_of_Tears',
		spoiler: 0
	},
	{
		id: 'royal-waterways',
		name: 'Royal Waterways',
		aliases: ['Waterways', 'Sewers', "Isma's Grove", 'Junk Pit'],
		summary: 'Sewers beneath the City of Tears.',
		requires: { any: ['key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker', { all: ['key-tram-pass', 'ability-crystal-heart'] }] },
		accessNote:
			'The hatch in the room next to Fountain Square in the City of Tears opens with a Simple Key. You can also take the tram to Kingdom\'s Edge and super dash (Crystal Heart) through a passage north-west of the Hive to come out near Isma\'s Grove.',
		mapSlug: 'royal-waterways',
		wiki: 'Royal_Waterways',
		spoiler: 0
	},
	{
		id: 'crystal-peak',
		name: 'Crystal Peak',
		aliases: ['Peak', 'Crystallised Mound', "Hallownest's Crown"],
		summary: 'Crystal-filled mines high in the north-east of the kingdom.',
		requires: { any: ['key-lumafly-lantern', 'spell-desolate-dive'] },
		accessNote:
			'Two rooms in the far east of the Forgotten Crossroads lead in: a 50 Geo toll gate that you can only use while carrying the Lumafly Lantern, and a breakable floor that Desolate Dive smashes.',
		mapSlug: 'crystal-peak',
		wiki: 'Crystal_Peak',
		spoiler: 0
	},
	{
		id: 'resting-grounds',
		name: 'Resting Grounds',
		aliases: ['Seer', "Spirits' Glade", 'Blue Lake', 'Glade of Hope'],
		summary: 'The burial grounds of Hallownest, home of the Seer and the Dream Nail.',
		requires: { any: ['spell-desolate-dive', 'ability-mantis-claw', 'key-city-crest', 'key-lumafly-lantern', 'key-tram-pass'] },
		accessNote:
			'Four ways in: the tram from the Crossroads (Tram Pass), a hidden area above Salubra\'s hut leading to the Blue Lake, the lift in the east of the City of Tears, or the chasm near the Crystallised Mound in Crystal Peak.',
		mapSlug: 'resting-grounds',
		wiki: 'Resting_Grounds',
		spoiler: 0
	},
	{
		id: 'queens-gardens',
		name: "Queen's Gardens",
		aliases: ['Gardens', 'Royal Gardens', 'Traitor Lord'],
		summary: 'Lush, thorny royal gardens in the south-west, held by the Mantis Traitors.',
		requires: { any: ['ability-shade-cloak', 'ability-ismas-tear'] },
		accessNote:
			'Two first entrances, both from Fog Canyon: through a Shade Gate below the Overgrown Mound (Shade Cloak), or under a wall of vines lower down with Isma\'s Tear (a very well-timed super dash also works). The entrance from Deepnest outside the Mask Maker\'s room only opens from the Gardens side.',
		mapSlug: 'queens-gardens',
		wiki: "Queen's_Gardens",
		spoiler: 1
	},
	{
		id: 'deepnest',
		name: 'Deepnest',
		aliases: ['Distant Village', "Beast's Den", 'Failed Tramway', "Weavers' Den"],
		summary: 'A dark, spider-infested labyrinth in the south-west.',
		requires: 'ability-mantis-claw',
		accessNote:
			'Usually entered by dropping in from the Fungal Wastes (Mantis Claw needed to get anywhere useful). Also reachable from Queen\'s Gardens and by tram from the Ancient Basin.',
		mapSlug: 'deepnest',
		wiki: 'Deepnest',
		spoiler: 1
	},
	{
		id: 'kingdoms-edge',
		name: "Kingdom's Edge",
		aliases: ['Edge', 'Outskirts', 'Cast-Off Shell'],
		summary: 'Ash-covered outer rim of the kingdom in the far east.',
		requires: 'ability-mantis-claw',
		accessNote: 'Through King\'s Station in the east of the City of Tears, or from the Ancient Basin tram tunnel.',
		mapSlug: 'kingdoms-edge',
		wiki: "Kingdom's_Edge",
		spoiler: 1
	},
	{
		id: 'colosseum-of-fools',
		name: 'Colosseum of Fools',
		aliases: ['Colosseum', 'Little Fool'],
		summary: 'An arena in Kingdom\'s Edge where three Trials can be fought for Geo and rewards.',
		requires: 'ability-mantis-claw',
		accessNote: 'Upper Kingdom\'s Edge.',
		mapSlug: 'colosseum-of-fools',
		wiki: 'Colosseum_of_Fools',
		spoiler: 1
	},
	{
		id: 'the-hive',
		name: 'The Hive',
		aliases: ['Hive'],
		summary: 'A honeycombed hive of bees in the south-east of Kingdom\'s Edge.',
		requires: { all: ['key-tram-pass', { any: ['ability-mantis-claw', 'spell-vengeful-spirit'] }] },
		accessNote: 'Take the tram to Kingdom\'s Edge with the Tram Pass and head east. Break the hidden wall by wall-jumping up to hit it with the nail, or with Vengeful Spirit.',
		mapSlug: 'the-hive',
		wiki: 'The_Hive',
		spoiler: 1
	},
	{
		id: 'ancient-basin',
		name: 'Ancient Basin',
		aliases: ['Basin', 'Palace Grounds', 'Abyss entrance'],
		summary: 'Ancient caverns below the City of Tears and Royal Waterways.',
		requires: { any: ['spell-desolate-dive', 'key-tram-pass', 'ability-mantis-claw'] },
		accessNote:
			'Through the broken lift shaft below the City of Tears, from the Royal Waterways, or by tram from Deepnest with the Tram Pass.',
		mapSlug: 'ancient-basin',
		wiki: 'Ancient_Basin',
		spoiler: 1
	},
	{
		id: 'the-abyss',
		name: 'The Abyss',
		aliases: ['Abyss', 'Birthplace', 'Lighthouse'],
		summary: 'The void-filled pit at the very bottom of the kingdom.',
		requires: 'ability-kings-brand',
		accessNote: 'A sealed gate in the Ancient Basin opens with the King\'s Brand. Climbing back out needs Monarch Wings.',
		mapSlug: 'the-abyss',
		wiki: 'The_Abyss',
		spoiler: 2
	},
	{
		id: 'white-palace',
		name: 'White Palace',
		aliases: ['Palace', 'Path of Pain'],
		summary: 'The dream of the Pale King\'s palace, a long precision-platforming area.',
		requires: { all: ['dn-awoken-dream-nail', 'ability-monarch-wings'] },
		accessNote:
			'Strike the sleeping body in the Palace Grounds (Ancient Basin) with the Awoken Dream Nail. Reaching the Palace Grounds needs the Monarch Wings. Needs Mothwing Cloak, Mantis Claw, Monarch Wings and Crystal Heart to finish.',
		mapSlug: 'white-palace',
		wiki: 'White_Palace',
		spoiler: 2
	},
	{
		id: 'godhome',
		name: 'Godhome',
		aliases: ['Hall of Gods', 'Pantheons', 'Godmaster', 'Land of Storms'],
		summary: 'A dream realm of gods reached through the Godseeker. Hosts the Hall of Gods and the five Pantheons.',
		requires: { all: ['key-godtuner', 'dn-dream-nail'] },
		accessNote: 'Open the Godseeker\'s cocoon in the Junk Pit (Royal Waterways) with a Simple Key, then dream-nail the Godseeker.',
		mapSlug: 'godhome',
		wiki: 'Godhome',
		spoiler: 1,
		pack: 'godmaster'
	}
];

export const AREA_BY_ID = new Map(AREAS.map((a) => [a.id, a]));
