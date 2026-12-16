import type { AreaDef } from './types';

/**
 * Areas of Hallownest. `box` places each area on the app's own schematic overview map
 * (hand-drawn layout, not to scale, no game assets). `requires` is guidance only: most areas
 * have several entrances, so those requirements use `any`.
 */
export const AREAS: AreaDef[] = [
	{
		id: 'kings-pass',
		name: "King's Pass",
		summary: 'The cliffside path where the game begins, leading east into Dirtmouth.',
		accessNote: 'Starting area. Always reachable from the west side of Dirtmouth.',
		mapSlug: 'kings-pass',
		wiki: "King's_Pass",
		box: { x: 2.2, y: 0.2, w: 1.0, h: 0.9 },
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
		box: { x: 3.3, y: 0.2, w: 3.0, h: 0.9 },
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
		box: { x: 3.0, y: 1.3, w: 3.4, h: 1.5 },
		spoiler: 0
	},
	{
		id: 'greenpath',
		name: 'Greenpath',
		aliases: ['Lake of Unn', 'Stone Sanctuary'],
		summary: 'Overgrown, mossy region west of the Crossroads.',
		accessNote: 'West exit of the Forgotten Crossroads. No requirements.',
		mapSlug: 'greenpath',
		wiki: 'Greenpath',
		box: { x: 0.2, y: 2.1, w: 2.7, h: 1.9 },
		spoiler: 0
	},
	{
		id: 'howling-cliffs',
		name: 'Howling Cliffs',
		aliases: ['Cliffs', "Joni's Repose", 'Stag Nest'],
		summary: 'Windswept cliffs in the far north-west, above Greenpath.',
		requires: { any: ['ability-mothwing-cloak', 'ability-mantis-claw'] },
		accessNote:
			'Reached from the west of Dirtmouth or from Greenpath. Several parts need the Mothwing Cloak or Mantis Claw; the Stag Nest needs Monarch Wings.',
		mapSlug: 'howling-cliffs',
		wiki: 'Howling_Cliffs',
		box: { x: 0.2, y: 0.2, w: 1.9, h: 1.8 },
		spoiler: 0
	},
	{
		id: 'fog-canyon',
		name: 'Fog Canyon',
		aliases: ["Teacher's Archives", 'Overgrown Mound'],
		summary: 'Misty, jellyfish-filled caverns between Greenpath, the Crossroads and the Fungal Wastes.',
		requires: { any: ['ability-mothwing-cloak', 'ability-mantis-claw'] },
		accessNote:
			'Entrances from Greenpath, the Forgotten Crossroads and Queen\'s Station. The usual early route needs the Mothwing Cloak. The Teacher\'s Archives need Isma\'s Tear.',
		mapSlug: 'fog-canyon',
		wiki: 'Fog_Canyon',
		box: { x: 3.0, y: 3.0, w: 1.9, h: 1.1 },
		spoiler: 0
	},
	{
		id: 'fungal-wastes',
		name: 'Fungal Wastes',
		aliases: ["Queen's Station", 'Mantis Village', 'Fungal Core'],
		summary: 'Fungus-filled caverns south of the Crossroads, home of the Mantis tribe.',
		accessNote: 'From the south of the Forgotten Crossroads or from Queen\'s Station. No requirements to enter.',
		mapSlug: 'fungal-wastes',
		wiki: 'Fungal_Wastes',
		box: { x: 2.6, y: 4.3, w: 2.4, h: 1.7 },
		spoiler: 0
	},
	{
		id: 'city-of-tears',
		name: 'City of Tears',
		aliases: ['City', 'Soul Sanctum', "Watcher's Spire", 'Tower of Love', "King's Station", 'City Storerooms', 'Pleasure House'],
		summary: 'The rain-soaked capital of Hallownest at the heart of the kingdom.',
		requires: { any: ['key-city-crest', 'ability-mantis-claw', 'spell-desolate-dive'] },
		accessNote:
			'Main gate in the Fungal Wastes opens with the City Crest. Other routes: the great lift from the Crossroads, or the lift from the Resting Grounds.',
		mapSlug: 'city-of-tears',
		wiki: 'City_of_Tears',
		box: { x: 5.2, y: 3.0, w: 2.9, h: 2.4 },
		spoiler: 0
	},
	{
		id: 'royal-waterways',
		name: 'Royal Waterways',
		aliases: ['Waterways', 'Sewers', "Isma's Grove", 'Junk Pit'],
		summary: 'Sewers beneath the City of Tears.',
		requires: { any: ['key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker', 'spell-desolate-dive'] },
		accessNote:
			'A manhole in the City of Tears opens with a Simple Key. Desolate Dive opens other ways in; there is also a route from the Fungal Wastes side.',
		mapSlug: 'royal-waterways',
		wiki: 'Royal_Waterways',
		box: { x: 5.2, y: 5.6, w: 3.2, h: 1.1 },
		spoiler: 0
	},
	{
		id: 'crystal-peak',
		name: 'Crystal Peak',
		aliases: ['Peak', 'Crystallised Mound', "Hallownest's Crown"],
		summary: 'Crystal-filled mines high in the north-east of the kingdom.',
		requires: { any: ['key-lumafly-lantern', { all: ['ability-mantis-claw', 'spell-desolate-dive'] }] },
		accessNote:
			'From the dark passage in the north-east Crossroads (Lumafly Lantern strongly recommended) or from the east of Dirtmouth after breaking in with Desolate Dive.',
		mapSlug: 'crystal-peak',
		wiki: 'Crystal_Peak',
		box: { x: 6.6, y: 0.2, w: 2.6, h: 1.8 },
		spoiler: 0
	},
	{
		id: 'resting-grounds',
		name: 'Resting Grounds',
		aliases: ['Seer', "Spirits' Glade", 'Blue Lake', 'Glade of Hope'],
		summary: 'The burial grounds of Hallownest, home of the Seer and the Dream Nail.',
		requires: { any: ['spell-desolate-dive', 'ability-mantis-claw', 'key-city-crest', 'key-lumafly-lantern'] },
		accessNote:
			'Usually reached from Crystal Peak (drop down) or from the City of Tears via the lift; also via the tram from the Crossroads once you have the Tram Pass.',
		mapSlug: 'resting-grounds',
		wiki: 'Resting_Grounds',
		box: { x: 6.6, y: 2.1, w: 1.8, h: 0.8 },
		spoiler: 0
	},
	{
		id: 'queens-gardens',
		name: "Queen's Gardens",
		aliases: ['Gardens', 'Royal Gardens', 'Traitor Lord'],
		summary: 'Lush, thorny royal gardens in the south-west, held by the Mantis Traitors.',
		requires: { all: ['ability-mantis-claw', { any: ['ability-mothwing-cloak', 'ability-ismas-tear'] }] },
		accessNote:
			'Entrances from Greenpath (thorns, Mothwing Cloak + Mantis Claw), from Fog Canyon (Isma\'s Tear) and from Deepnest.',
		mapSlug: 'queens-gardens',
		wiki: "Queen's_Gardens",
		box: { x: 0.2, y: 4.2, w: 2.2, h: 1.9 },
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
		box: { x: 0.2, y: 6.3, w: 3.6, h: 1.9 },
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
		box: { x: 9.4, y: 1.4, w: 1.9, h: 5.6 },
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
		box: { x: 8.6, y: 1.3, w: 0.7, h: 0.8 },
		spoiler: 1
	},
	{
		id: 'the-hive',
		name: 'The Hive',
		aliases: ['Hive'],
		summary: 'A honeycombed hive of bees in the south-east of Kingdom\'s Edge.',
		requires: 'ability-mantis-claw',
		accessNote: 'From the lower part of Kingdom\'s Edge, breaking into the wax walls.',
		mapSlug: 'the-hive',
		wiki: 'The_Hive',
		box: { x: 8.6, y: 6.2, w: 1.2, h: 1.0 },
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
		box: { x: 4.0, y: 6.9, w: 3.8, h: 1.3 },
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
		box: { x: 4.4, y: 8.4, w: 3.0, h: 1.1 },
		spoiler: 2
	},
	{
		id: 'white-palace',
		name: 'White Palace',
		aliases: ['Palace', 'Path of Pain'],
		summary: 'The dream of the Pale King\'s palace, a long precision-platforming area.',
		requires: 'dn-awoken-dream-nail',
		accessNote:
			'Strike the sleeping body in the Palace Grounds (Ancient Basin) with the Awoken Dream Nail. Needs Mothwing Cloak, Mantis Claw, Monarch Wings and Crystal Heart to finish.',
		mapSlug: 'white-palace',
		wiki: 'White_Palace',
		box: { x: 8.0, y: 7.4, w: 1.3, h: 0.9 },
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
		box: { x: 9.6, y: 0.0, w: 1.7, h: 1.1 },
		spoiler: 1,
		pack: 'godmaster'
	}
];

export const AREA_BY_ID = new Map(AREAS.map((a) => [a.id, a]));
