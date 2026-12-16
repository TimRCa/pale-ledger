import type { AreaDef } from './types';
import { ANCIENT_BASIN, CITY_WEST, CRYSTAL_PEAK, HIVE, KINGDOMS_EDGE, KINGDOMS_EDGE_UPPER, PALACE_GROUNDS, QUEENS_GARDENS, RESTING_GROUNDS, WATERWAYS } from './routes';

/**
 * Areas of Hallownest. `requires` is guidance only: most areas have several entrances, so
 * those requirements use `any`. They follow the shared routes in routes.ts (Randomizer item
 * logic without skips); items whose spot is harder to reach add their own requirement. Map positions come from item markers (see data/art.ts).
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
		requires: { any: ['spell-vengeful-spirit', 'spell-desolate-dive'] },
		accessNote:
			'West exit of the Forgotten Crossroads, blocked by an Elder Baldur: kill it with a spell, usually Vengeful Spirit from the Ancestral Mound. Without one you can still come in the back way from Fog Canyon, through the Fungal Wastes and Queen\'s Station.',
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
			'Climb up from King\'s Pass west of Dirtmouth with the Mantis Claw. The Baldur cave from Greenpath only opens the lowest room; the Stag Nest needs Monarch Wings.',
		mapSlug: 'howling-cliffs',
		wiki: 'Howling_Cliffs',
		spoiler: 0
	},
	{
		id: 'fog-canyon',
		name: 'Fog Canyon',
		aliases: ["Teacher's Archives", 'Overgrown Mound'],
		summary: 'Misty, jellyfish-filled caverns between Greenpath, the Crossroads and the Fungal Wastes.',
		accessNote:
			'The western part opens from Greenpath and Queen\'s Station with no requirements. The east part with the Teacher\'s Archives lies behind a Shade Gate (Shade Cloak) or across acid (Isma\'s Tear), either from a hidden passage in the Crossroads or from the Fungal Wastes near the Leg Eater. Skilled players can also clear the acid from the Crossroads\' hidden passage with Crystal Heart, Mothwing Cloak or Monarch Wings.',
		mapSlug: 'fog-canyon',
		wiki: 'Fog_Canyon',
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
		spoiler: 0
	},
	{
		id: 'city-of-tears',
		name: 'City of Tears',
		aliases: ['City', 'Soul Sanctum', "Watcher's Spire", 'Tower of Love', "King's Station", 'City Storerooms', 'Pleasure House'],
		summary: 'The rain-soaked capital of Hallownest at the heart of the kingdom.',
		requires: CITY_WEST,
		accessNote:
			'The gate in the Fungal Wastes opens with the City Crest; getting past it needs the Mantis Claw and Mothwing Cloak (or Crystal Heart / Isma\'s Tear). The east side (King\'s Station, Watcher\'s Spire, the Resting Grounds lift) needs Monarch Wings or Crystal Heart from the west, or comes from the Resting Grounds or the tram.',
		mapSlug: 'city-of-tears',
		wiki: 'City_of_Tears',
		spoiler: 0
	},
	{
		id: 'royal-waterways',
		name: 'Royal Waterways',
		aliases: ['Waterways', 'Sewers', "Isma's Grove", 'Junk Pit'],
		summary: 'Sewers beneath the City of Tears.',
		requires: WATERWAYS,
		accessNote:
			'The manhole below Lemm\'s shop in the City of Tears opens with a Simple Key. Isma\'s Grove and the east need Crystal Heart; the Junk Pit and Flukemarm need Desolate Dive.',
		mapSlug: 'royal-waterways',
		wiki: 'Royal_Waterways',
		spoiler: 0
	},
	{
		id: 'crystal-peak',
		name: 'Crystal Peak',
		aliases: ['Peak', 'Crystallised Mound', "Hallownest's Crown"],
		summary: 'Crystal-filled mines high in the north-east of the kingdom.',
		requires: CRYSTAL_PEAK,
		accessNote:
			'From the dark passage in the north-east Crossroads (Lumafly Lantern) or from the east of Dirtmouth by breaking in with Desolate Dive. Most of the Peak then needs the Mantis Claw.',
		mapSlug: 'crystal-peak',
		wiki: 'Crystal_Peak',
		spoiler: 0
	},
	{
		id: 'resting-grounds',
		name: 'Resting Grounds',
		aliases: ['Seer', "Spirits' Glade", 'Blue Lake', 'Glade of Hope'],
		summary: 'The burial grounds of Hallownest, home of the Seer and the Dream Nail.',
		requires: RESTING_GROUNDS,
		accessNote:
			'Usually reached by dropping down from Crystal Peak, or from the east City of Tears lift; also by tram from the Crossroads with the Tram Pass. The crypts below need Desolate Dive.',
		mapSlug: 'resting-grounds',
		wiki: 'Resting_Grounds',
		spoiler: 0
	},
	{
		id: 'queens-gardens',
		name: "Queen's Gardens",
		aliases: ['Gardens', 'Royal Gardens', 'Traitor Lord'],
		summary: 'Lush, thorny royal gardens in the south-west, held by the Mantis Traitors.',
		requires: QUEENS_GARDENS,
		accessNote:
			'From Fog Canyon by swimming the acid (Isma\'s Tear), through the Greenpath thorns (Shade Cloak or Isma\'s Tear), or from dark Deepnest (Lumafly Lantern, Mantis Claw, Monarch Wings).',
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
		requires: KINGDOMS_EDGE,
		accessNote: 'Through King\'s Station in the east of the City of Tears, or from the Ancient Basin tram tunnel. The lower part with the Hive is only reached by tram.',
		mapSlug: 'kingdoms-edge',
		wiki: "Kingdom's_Edge",
		spoiler: 1
	},
	{
		id: 'colosseum-of-fools',
		name: 'Colosseum of Fools',
		aliases: ['Colosseum', 'Little Fool'],
		summary: 'An arena in Kingdom\'s Edge where three Trials can be fought for Geo and rewards.',
		requires: KINGDOMS_EDGE_UPPER,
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
		requires: HIVE,
		accessNote: 'Off the lower part of Kingdom\'s Edge, which is reached through the tram tunnel from the Ancient Basin (Tram Pass). Climbing inside needs Mantis Claw and Monarch Wings.',
		mapSlug: 'the-hive',
		wiki: 'The_Hive',
		spoiler: 1
	},
	{
		id: 'ancient-basin',
		name: 'Ancient Basin',
		aliases: ['Basin', 'Palace Grounds', 'Abyss entrance'],
		summary: 'Ancient caverns below the City of Tears and Royal Waterways.',
		requires: ANCIENT_BASIN,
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
		requires: { all: ['dn-awoken-dream-nail', ANCIENT_BASIN, PALACE_GROUNDS] },
		accessNote:
			'Strike the sleeping body in the Palace Grounds (Ancient Basin) with the Awoken Dream Nail. The Palace Grounds need Mantis Claw and Monarch Wings (or a ride to the Hidden Station). The King\'s Fragment at the end also needs Mothwing Cloak and Crystal Heart.',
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
