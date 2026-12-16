import type { AreaId, ItemDef, Req } from '../types';

const ANY_SIMPLE_KEY: Req = { any: ['key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker'] };

export const KEY_ITEMS: ItemDef[] = [
	{ id: 'key-simple-key-sly', name: 'Simple Key (Sly)', category: 'key', group: 'Simple Keys', area: 'dirtmouth', summary: 'Opens one Simple Key lock. Four locks exist: Jiji\'s door, the Waterways manhole, the Pleasure House and the Godseeker\'s coffin.', how: 'Buy from Sly for 950 Geo.', requires: 'quest-rescue-sly', cost: { geo: 950 }, markers: ['key-simple-sly'], wiki: 'Simple_Key', spoiler: 0 },
	{ id: 'key-simple-key-city', name: 'Simple Key (City of Tears)', category: 'key', group: 'Simple Keys', area: 'city-of-tears', summary: 'Opens one Simple Key lock.', how: 'In the City of Tears below the City Storerooms Stag Station, behind a small group of sentries.', markers: ['key-simple-city'], wiki: 'Simple_Key', spoiler: 0 },
	{ id: 'key-simple-key-basin', name: 'Simple Key (Ancient Basin)', category: 'key', group: 'Simple Keys', area: 'ancient-basin', summary: 'Opens one Simple Key lock.', how: 'In the south-west of the Ancient Basin, below the Broken Vessel\'s arena, on a ledge guarded by enemies.', requires: { any: ['ability-crystal-heart', 'ability-monarch-wings'] }, approx: true, markers: ['key-simple-basin'], wiki: 'Simple_Key', spoiler: 1 },
	{ id: 'key-simple-key-lurker', name: 'Simple Key (Pale Lurker)', category: 'key', group: 'Simple Keys', area: 'colosseum-of-fools', summary: 'Opens one Simple Key lock.', how: 'Defeat the Pale Lurker in her hidden retreat above the Colosseum of Fools.', requires: 'boss-pale-lurker', implies: ['boss-pale-lurker'], markers: ['key-simple-pale-lurker'], wiki: 'Simple_Key', spoiler: 1 },
	{ id: 'key-shopkeepers-key', name: "Shopkeeper's Key", category: 'key', area: 'crystal-peak', summary: 'Sly\'s lost key. Return it to unlock his storeroom stock.', how: 'In Crystal Peak, in the room left of the Crystal Guardian\'s bench. Give it to Sly to unlock more items.', requires: { any: ['ability-mantis-claw', 'ability-monarch-wings'] }, markers: ['key-shopkeeper'], wiki: "Shopkeeper's_Key", spoiler: 0 },
	{ id: 'key-elegant-key', name: 'Elegant Key', category: 'key', area: 'dirtmouth', summary: 'Opens the locked door in the Soul Sanctum (Shade Soul).', how: 'Buy from Sly for 800 Geo after returning the Shopkeeper\'s Key.', requires: 'key-shopkeepers-key', cost: { geo: 800 }, markers: ['key-elegant'], wiki: 'Elegant_Key', spoiler: 0 },
	{ id: 'key-love-key', name: 'Love Key', category: 'key', area: 'queens-gardens', summary: 'Opens the Tower of Love in the City of Tears.', how: 'In the south-east of Queen\'s Gardens near the Fungal Wastes side, past an acid area.', requires: { all: ['ability-ismas-tear', { any: ['ability-mothwing-cloak', 'ability-crystal-heart', 'key-lumafly-lantern'] }] }, approx: true, markers: ['key-love'], wiki: 'Love_Key', spoiler: 1 },
	{ id: 'key-city-crest', name: 'City Crest', category: 'key', area: 'forgotten-crossroads', summary: 'Opens the gate between the Fungal Wastes and the City of Tears.', how: 'Reward for defeating the False Knight.', requires: 'boss-false-knight', implies: ['boss-false-knight'], markers: ['key-city-crest'], wiki: 'City_Crest', spoiler: 0 },
	{ id: 'key-lumafly-lantern', name: 'Lumafly Lantern', category: 'key', area: 'dirtmouth', summary: 'Lights up dark areas.', how: 'Buy from Sly for 1800 Geo.', requires: 'quest-rescue-sly', cost: { geo: 1800 }, markers: ['key-lumafly-lantern'], wiki: 'Lumafly_Lantern', spoiler: 0 },
	{ id: 'key-tram-pass', name: 'Tram Pass', category: 'key', area: 'deepnest', place: 'Failed Tramway', summary: 'Lets you ride the trams.', how: 'Inside the wrecked tram car in the Failed Tramway, north Deepnest.', markers: ['key-tram-pass'], wiki: 'Tram_Pass', spoiler: 1 },
	{ id: 'key-godtuner', name: 'Godtuner', category: 'key', area: 'royal-waterways', place: 'Junk Pit', summary: 'Lets you enter Godhome and choose Pantheon bindings. 1% completion.', how: 'In the Royal Waterways, dive below the bench area and break into the Junk Pit next to Flukemarm\'s room. Use a Simple Key on the golden coffin; the Godseeker drops the Godtuner. Dream Nail her to enter Godhome.', requires: { all: ['spell-desolate-dive', { any: ['ability-crystal-heart', 'ability-monarch-wings', 'key-lumafly-lantern', 'key-tram-pass'] }] }, pack: 'godmaster', markers: ['key-godtuner', 'npc-godseeker'], wiki: 'Godtuner', spoiler: 1 },
	{ id: 'key-hunters-journal', name: "Hunter's Journal", category: 'key', area: 'greenpath', summary: 'Records creatures you defeat.', how: 'Talk to the Hunter in his hut in east Greenpath, above the Stone Sanctuary.', markers: ['npc-hunter'], wiki: "Hunter's_Journal", spoiler: 0 },
	{ id: 'key-salubras-blessing', name: "Salubra's Blessing", category: 'key', area: 'forgotten-crossroads', summary: 'Recharges Soul while resting at benches.', how: 'Own all 40 charms, then buy it from Salubra for 800 Geo.', requires: 'count:charm:40', cost: { geo: 800 }, markers: ['npc-salubra'], wiki: "Salubra's_Blessing", spoiler: 1 },
	{ id: 'key-world-sense', name: 'World Sense', category: 'key', area: 'forgotten-crossroads', place: 'Temple of the Black Egg', summary: 'Shows your completion % and play time in the inventory.', how: 'Destroy all three Dreamers to open the Temple of the Black Egg, then read the lore tablet beside the bench inside.', requires: { all: ['dreamer-monomon', 'dreamer-lurien', 'dreamer-herrah'] }, wiki: 'World_Sense', spoiler: 2 }
];

type MapRow = [area: AreaId, cornifer: number | null, iselda: number, where: string, marker: string | null, requires?: Req];
const MAP_ROWS: MapRow[] = [
	['forgotten-crossroads', 30, 40, 'below the Ancestral Mound in the west Crossroads', 'cornifer-crossroads'],
	['greenpath', 60, 80, 'in the room below the Greenpath entrance from the Crossroads', 'cornifer-greenpath'],
	['fungal-wastes', 75, 100, 'in the tall room east of Queen\'s Station', 'cornifer-fungal'],
	['howling-cliffs', 75, 100, 'in the large west area of the cliffs', 'cornifer-cliffs'],
	['city-of-tears', 90, 120, 'beside the bench left of the Soul Sanctum', 'cornifer-city'],
	['crystal-peak', 112, 150, 'left of the central bench in lower Crystal Peak', 'cornifer-peak'],
	['royal-waterways', 75, 100, 'near the exit towards the Fungal Wastes (west)', 'cornifer-waterways'],
	['resting-grounds', null, 75, 'Only sold by Iselda in Dirtmouth', null],
	['ancient-basin', 112, 150, 'below the tram and the fountain (east Basin)', 'cornifer-basin'],
	['kingdoms-edge', 112, 150, 'below the entrance from King\'s Station (west Kingdom\'s Edge)', 'cornifer-edge'],
	['fog-canyon', 150, 200, 'in the north-east of Fog Canyon, above the Teacher\'s Archives', 'cornifer-fog-canyon'],
	['queens-gardens', 150, 200, 'in the north of Queen\'s Gardens, below the Fog Canyon entrance', 'cornifer-gardens'],
	['deepnest', 38, 50, 'near both Fungal Wastes entrances (two possible spots)', 'cornifer-deepnest']
];

const AREA_NAME: Record<string, string> = {
	'forgotten-crossroads': 'Forgotten Crossroads', greenpath: 'Greenpath', 'fungal-wastes': 'Fungal Wastes', 'howling-cliffs': 'Howling Cliffs',
	'city-of-tears': 'City of Tears', 'crystal-peak': 'Crystal Peak', 'royal-waterways': 'Royal Waterways', 'resting-grounds': 'Resting Grounds',
	'ancient-basin': 'Ancient Basin', 'kingdoms-edge': "Kingdom's Edge", 'fog-canyon': 'Fog Canyon', 'queens-gardens': "Queen's Gardens", deepnest: 'Deepnest'
};

export const MAP_ITEMS: ItemDef[] = [
	...MAP_ROWS.map(([area, cornifer, iselda, where, marker]): ItemDef => ({
		id: `map-${area}`,
		name: `Map: ${AREA_NAME[area]}`,
		category: 'map',
		group: 'Area maps',
		area,
		summary: `Area map of ${AREA_NAME[area]}. Needed for Cartographer.`,
		how:
			cornifer === null
				? `Buy from Iselda in Dirtmouth for ${iselda} Geo.`
				: `Buy from Cornifer (${cornifer} Geo) ${where} — follow his humming and the paper trail — or later from Iselda in Dirtmouth (${iselda} Geo) once Cornifer has visited the area.`,
		cost: { geo: cornifer ?? iselda },
		markers: marker ? [marker, ...(area === 'deepnest' ? ['cornifer-deepnest-2'] : [])] : ['npc-iselda'],
		wiki: 'Cornifer',
		spoiler: 0
	})),
	{ id: 'map-quill', name: 'Quill', category: 'map', group: "Iselda's tools", area: 'dirtmouth', summary: 'Lets you update your map with explored rooms when resting.', how: 'Buy from Iselda for 120 Geo.', cost: { geo: 120 }, markers: ['key-quill'], wiki: 'Map_and_Quill', spoiler: 0 },
	...([
		['bench', 'Bench pin', 100, undefined],
		['vendor', 'Vendor pin', 100, undefined],
		['cocoon', 'Lifeblood Cocoon pin', 100, undefined],
		['hot-spring', 'Hot Spring pin', 100, undefined],
		['stag', 'Stag Station pin', 100, 'stag-crossroads'],
		['warrior-grave', "Warrior's Grave pin", 180, 'dn-dream-nail'],
		['whispering-root', 'Whispering Root pin', 150, 'dn-dream-nail'],
		['tram', 'Tram pin', 100, 'key-tram-pass'],
		['shell-marker', 'Shell Marker', 100, undefined],
		['scarab-marker', 'Scarab Marker', 100, undefined],
		['token-marker', 'Token Marker', 100, 'ability-mothwing-cloak'],
		['gleaming-marker', 'Gleaming Marker', 210, 'ability-mothwing-cloak']
	] as [string, string, number, string | undefined][]).map(([id, name, geo, req]): ItemDef => ({
		id: `pin-${id}`,
		name,
		category: 'map',
		group: "Iselda's pins",
		area: 'dirtmouth',
		summary: 'Map pin or marker from Iselda\'s shop.',
		how: `Buy from Iselda in Dirtmouth for ${geo} Geo${req ? ' (appears in stock later in the game)' : ''}.`,
		requires: req,
		cost: { geo },
		markers: ['npc-iselda'],
		wiki: 'Iselda',
		spoiler: 0
	})),
	{ id: 'pin-collectors-map', name: "Collector's Map", category: 'map', group: 'Found pins', area: 'city-of-tears', place: 'Tower of Love', summary: 'Marks the locations of Grubs on your map.', how: 'Found in the Tower of Love after defeating The Collector.', requires: { all: ['boss-collector', { any: ['ability-mantis-claw', 'ability-crystal-heart', 'spell-desolate-dive', 'key-tram-pass'] }] }, markers: ['key-collectors-map'], wiki: "Collector's_Map", spoiler: 1 },
	{ id: 'pin-dreamers', name: 'Dreamers pin', category: 'map', group: 'Found pins', area: 'resting-grounds', summary: 'Marks the Dreamers on your map.', how: 'Inspect the Dreamers\' shrine in the Resting Grounds (near the Dream Nail altar).', requires: 'dn-dream-nail', wiki: 'Dreamers', spoiler: 1 },
	{ id: 'pin-black-egg', name: 'Temple of the Black Egg pin', category: 'map', group: 'Found pins', area: 'city-of-tears', summary: 'Marks the Temple of the Black Egg on your map.', how: 'Inspect the memorial fountain in the central City of Tears.', wiki: 'Temple_of_the_Black_Egg', spoiler: 1 }
];

type StagRow = [id: string, name: string, area: AreaId, geo: number, how: string, marker: string, requires?: Req, extra?: Partial<ItemDef>];
const STAG_ROWS: StagRow[] = [
	['dirtmouth', 'Dirtmouth', 'dirtmouth', 0, 'The Dirtmouth station is locked from outside. Travel there from any other station to open it.', 'stag-dirtmouth', { any: ['stag-crossroads', 'stag-greenpath', 'stag-queens-station', 'stag-city-storerooms', 'stag-kings-station', 'stag-resting-grounds', 'stag-queens-gardens', 'stag-distant-village', 'stag-hidden-station'] }],
	['crossroads', 'Forgotten Crossroads', 'forgotten-crossroads', 50, 'In the east of the Crossroads. Ring the bell after paying the toll.', 'stag-crossroads'],
	['greenpath', 'Greenpath', 'greenpath', 140, 'In central Greenpath, below Hornet\'s arena.', 'stag-greenpath'],
	['queens-station', "Queen's Station", 'fungal-wastes', 120, 'In Queen\'s Station in the west of the Fungal Wastes, near Fog Canyon.', 'stag-queens-station'],
	['city-storerooms', 'City Storerooms', 'city-of-tears', 200, 'In the north-west of the City of Tears.', 'stag-city-storerooms'],
	['kings-station', "King's Station", 'city-of-tears', 300, 'In the far east of the City of Tears.', 'stag-kings-station', { any: ['ability-shade-cloak', 'ability-crystal-heart', 'ability-monarch-wings', 'key-tram-pass', 'key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker', { all: ['spell-desolate-dive', 'key-lumafly-lantern'] }] }],
	['resting-grounds', 'Resting Grounds', 'resting-grounds', 0, 'In the Resting Grounds near the Seer. Free.', 'stag-resting-grounds'],
	['queens-gardens', "Queen's Gardens", 'queens-gardens', 200, 'In the middle of Queen\'s Gardens near the Traitors\' Child\'s Grave.', 'stag-queens-gardens', { any: [{ all: ['ability-monarch-wings', { any: ['ability-crystal-heart', 'key-lumafly-lantern'] }] }, { all: ['ability-mantis-claw', 'ability-mothwing-cloak'] }] }],
	['distant-village', 'Distant Village', 'deepnest', 250, 'In the Distant Village in western Deepnest.', 'stag-distant-village', 'key-lumafly-lantern'],
	['hidden-station', 'Hidden Station', 'ancient-basin', 300, 'In the Palace Grounds in the east of the Ancient Basin.', 'stag-hidden-station', 'ability-monarch-wings']
];

export const STAG_ITEMS: ItemDef[] = [
	...STAG_ROWS.map(([id, name, area, geo, how, marker, requires]): ItemDef => ({
		id: `stag-${id}`,
		name: `Stag Station: ${name}`,
		category: 'stag',
		area,
		summary: 'Stagway station for fast travel.',
		how: geo > 0 ? `${how} Opening it costs ${geo} Geo.` : how,
		requires,
		cost: geo > 0 ? { geo } : undefined,
		markers: [marker],
		wiki: 'Stag_Station',
		spoiler: 0
	})),
	{ id: 'stag-nest', name: 'Stag Station: Stag Nest', category: 'stag', area: 'howling-cliffs', place: 'Stag Nest', summary: 'The stags\' ancestral home. Visiting it is needed for Hope.', how: 'Open all ten other stations; the Stag then offers a final ride to the Stag Nest at the top of the Howling Cliffs.', requires: { all: ['stag-dirtmouth', 'stag-crossroads', 'stag-greenpath', 'stag-queens-station', 'stag-city-storerooms', 'stag-kings-station', 'stag-resting-grounds', 'stag-queens-gardens', 'stag-distant-village', 'stag-hidden-station'] }, pack: 'hidden-dreams', markers: ['stag-nest'], wiki: 'Stag_Nest', spoiler: 1 }
];

type BenchRow = [marker: string, name: string, area: AreaId, how: string, requires?: Req, extra?: Partial<ItemDef>];
const BENCH_ROWS: BenchRow[] = [
	['bench-dirtmouth', 'Dirtmouth', 'dirtmouth', 'Beside the well next to Elderbug.'],
	['bench-cliffs-mato', 'Nailmaster Mato', 'howling-cliffs', 'In front of Nailmaster Mato\'s hut.', 'ability-mantis-claw'],
	['bench-crossroads-ancestral-mound', 'Ancestral Mound', 'forgotten-crossroads', 'Inside the Ancestral Mound.'],
	['bench-crossroads-hot-spring', 'Crossroads Hot Spring', 'forgotten-crossroads', 'Beside the hot spring in the central Crossroads.'],
	['bench-crossroads-stag', 'Crossroads Stag Station', 'forgotten-crossroads', 'Next to the Crossroads stag platform.'],
	['bench-black-egg-temple', 'Temple of the Black Egg', 'forgotten-crossroads', 'Inside the Temple of the Black Egg before the sealed door.'],
	['bench-crossroads-salubra', 'Salubra', 'forgotten-crossroads', 'Next to Salubra\'s shop in the east Crossroads.', { any: ['ability-mothwing-cloak', 'ability-mantis-claw'] }],
	['bench-greenpath-entry', 'Greenpath entrance (toll)', 'greenpath', 'North-east Greenpath next to the Crossroads door. Pay the Toll Machine once to unlock it.'],
	['bench-greenpath-central', 'Greenpath centre', 'greenpath', 'Halfway up the central shaft of Greenpath.'],
	['bench-greenpath-lake-of-unn', 'Lake of Unn', 'greenpath', 'On the shrine above the Lake of Unn.'],
	['bench-greenpath-stag', 'Greenpath Stag Station', 'greenpath', 'Next to the Greenpath stag platform.'],
	['bench-greenpath-west', 'Nailmaster Sheo', 'greenpath', 'Outside Sheo\'s hut in the far west of Greenpath.', { any: ['ability-crystal-heart', 'ability-monarch-wings'] }],
	['bench-greenpath-stone-sanctuary', 'Stone Sanctuary', 'greenpath', 'Outside the Stone Sanctuary in east Greenpath.'],
	['bench-fog-archives', "Teacher's Archives", 'fog-canyon', 'Inside the Teacher\'s Archives.', { any: ['ability-ismas-tear', 'ability-crystal-heart', 'ability-monarch-wings'] }],
	['bench-peak-guardian', 'Crystal Guardian', 'crystal-peak', 'In the Crystal Guardian\'s room; usable once the Guardian is beaten.', 'boss-crystal-guardian'],
	['bench-peak-lower', 'Lower Crystal Peak', 'crystal-peak', 'The first bench in the dark room after entering the Peak from the Crossroads.'],
	['bench-resting-stag', 'Resting Grounds Stag Station', 'resting-grounds', 'Next to the Resting Grounds stag platform.'],
	['bench-resting-grey-mourner', 'Grey Mourner', 'resting-grounds', 'Outside the Grey Mourner\'s house in the east Resting Grounds.', 'spell-desolate-dive'],
	['bench-gardens-east', "Queen's Gardens east (toll)", 'queens-gardens', 'Near the Fungal Wastes entrance of Queen\'s Gardens. Pay the Toll Machine.'],
	['bench-gardens-stag', "Queen's Gardens Stag Station", 'queens-gardens', 'Next to the Queen\'s Gardens stag platform.'],
	['bench-gardens-west', "Queen's Gardens west", 'queens-gardens', 'In front of the Pale King statue on the west side of Queen\'s Gardens.'],
	['bench-fungal-bretta', "Bretta's cell", 'fungal-wastes', 'In the room where Bretta was trapped, south-east of the Mantis Village.', 'ability-mantis-claw'],
	['bench-fungal-queens-station', "Queen's Station", 'fungal-wastes', 'Next to the Queen\'s Station stag platform.'],
	['bench-fungal-mantis-village', 'Mantis Village', 'fungal-wastes', 'In the Mantis Village above the Lords\' arena.', 'ability-mantis-claw'],
	['bench-fungal-leg-eater', 'Leg Eater', 'fungal-wastes', 'Outside the Leg Eater\'s shop in the north-east Fungal Wastes.'],
	['bench-city-storerooms', 'City Storerooms', 'city-of-tears', 'Next to the City Storerooms stag platform.'],
	['bench-city-soul-sanctum', 'Soul Sanctum', 'city-of-tears', 'In the lower Soul Sanctum (toll), where Cornifer maps the City.'],
	['bench-city-watchers-spire', "Watcher's Spire", 'city-of-tears', 'At the foot of the Watcher\'s Spire.'],
	['bench-city-west', 'West City rooftops', 'city-of-tears', 'On the west rooftops above the way down to the Royal Waterways.'],
	['bench-city-pleasure-house', 'Pleasure House (toll)', 'city-of-tears', 'Inside the Pleasure House behind the Simple Key door. Pay the Toll Machine.', ANY_SIMPLE_KEY],
	['bench-city-kings-station', "King's Station", 'city-of-tears', 'On the King\'s Station platform.'],
	['bench-waterways', 'Royal Waterways', 'royal-waterways', 'In the dry room at the central Waterways junction.'],
	['bench-waterways-junk-pit', "Godseeker's cocoon", 'royal-waterways', 'The Godseeker\'s cocoon in the Junk Pit acts as a bench once opened.', 'key-godtuner', { pack: 'godmaster' }],
	['bench-deepnest-failed-tramway', 'Failed Tramway', 'deepnest', 'Beside the wrecked tram cars in north Deepnest.', 'ability-mantis-claw'],
	['bench-deepnest-hot-spring', 'Deepnest Hot Spring', 'deepnest', 'Next to the hot spring in south Deepnest.', 'ability-mantis-claw'],
	['bench-deepnest-beasts-den', "Beast's Den", 'deepnest', 'Inside the Beast\'s Den before Herrah.', 'ability-mantis-claw'],
	['bench-edge-camp', "Kingdom's Edge camp", 'kingdoms-edge', 'The camp tent in the ash fields of Kingdom\'s Edge.', 'ability-mantis-claw'],
	['bench-edge-oro', 'Nailmaster Oro', 'kingdoms-edge', 'Outside Oro\'s hut in the south-east of Kingdom\'s Edge.', 'ability-mantis-claw'],
	['bench-colosseum', 'Colosseum of Fools', 'colosseum-of-fools', 'In the Colosseum entrance hall.'],
	['bench-hive', 'The Hive', 'the-hive', 'A wax bench in the lower Hive.'],
	['bench-basin', 'Ancient Basin (toll)', 'ancient-basin', 'In the central Ancient Basin. Pay the Toll Machine.'],
	['bench-basin-palace-grounds', 'Palace Grounds', 'ancient-basin', 'Outside the White Palace gate next to the Hidden Station.'],
	['bench-white-palace-lower', 'White Palace entrance', 'white-palace', 'In the first room of the White Palace.', 'dn-awoken-dream-nail'],
	['bench-white-palace-central', 'White Palace centre', 'white-palace', 'At the fork where the White Palace wings split.', 'dn-awoken-dream-nail'],
	['bench-white-palace-throne', 'White Palace throne', 'white-palace', 'Beside the throne at the top of the White Palace.', 'dn-awoken-dream-nail'],
	['bench-godhome-lower', 'Godhome arrival', 'godhome', 'Where you arrive in Godhome.', 'key-godtuner', { pack: 'godmaster' }],
	['bench-godhome-central', 'Hall of Gods', 'godhome', 'Beside the Hall of Gods.', 'key-godtuner', { pack: 'godmaster' }],
	['bench-godhome-top', 'Pantheon of Hallownest', 'godhome', 'On the upper level of Godhome before the fifth Pantheon.', 'pantheon-4-complete', { pack: 'godmaster' }],
	['bench-godhome-hot-spring', 'Pantheon Hot Spring', 'godhome', 'The hot spring rest point inside the Pantheon runs.', 'key-godtuner', { pack: 'godmaster' }]
];

export const BENCH_ITEMS: ItemDef[] = BENCH_ROWS.map(([marker, name, area, how, requires, extra]) => ({
	id: marker,
	name: `Bench: ${name}`,
	category: 'bench',
	area,
	summary: 'Rest point: saves the game, heals and lets you change charms.',
	how,
	requires,
	markers: [marker],
	wiki: 'Bench',
	spoiler: area === 'white-palace' || area === 'godhome' ? 1 : 0,
	...extra
}));

export const TRAVEL_ITEMS: ItemDef[] = [
	{ id: 'tram-crossroads', name: 'Tram: Forgotten Crossroads', category: 'travel', group: 'Upper tram', area: 'forgotten-crossroads', summary: 'Upper tramway station.', how: 'In the south-east of the Crossroads. Needs the Tram Pass.', requires: 'key-tram-pass', markers: ['tram-crossroads'], wiki: 'Tram', spoiler: 1 },
	{ id: 'tram-resting-grounds', name: 'Tram: Resting Grounds', category: 'travel', group: 'Upper tram', area: 'resting-grounds', summary: 'Upper tramway station.', how: 'At the south-west edge of the Resting Grounds.', requires: 'key-tram-pass', markers: ['tram-resting-grounds'], wiki: 'Tram', spoiler: 1 },
	{ id: 'tram-deepnest', name: 'Tram: Deepnest', category: 'travel', group: 'Lower tram', area: 'deepnest', summary: 'Lower tramway station.', how: 'In the south-east of Deepnest.', requires: 'key-tram-pass', markers: ['tram-deepnest'], wiki: 'Tram', spoiler: 1 },
	{ id: 'tram-ancient-basin', name: 'Tram: Ancient Basin', category: 'travel', group: 'Lower tram', area: 'ancient-basin', summary: 'Lower tramway station.', how: 'In the northern Ancient Basin.', requires: 'key-tram-pass', markers: ['tram-ancient-basin'], wiki: 'Tram', spoiler: 1 },
	{ id: 'tram-basin-east', name: "Tram: Kingdom's Edge side", category: 'travel', group: 'Lower tram', area: 'ancient-basin', extraAreas: ['kingdoms-edge'], summary: 'Lower tramway station towards Kingdom\'s Edge.', how: 'In the east tram tunnel below the Kingdom\'s Edge entrance.', requires: 'key-tram-pass', markers: ['tram-basin-east'], wiki: 'Tram', spoiler: 1 },
	{ id: 'lift-city-crossroads', name: 'Lift: Crossroads to City of Tears', category: 'travel', group: 'Lifts', area: 'city-of-tears', extraAreas: ['forgotten-crossroads'], summary: 'Great lift between the Crossroads and the City.', how: 'Activate it from the City of Tears side (north-west City).', markers: ['lift-city-crossroads'], wiki: 'City_of_Tears', spoiler: 0 },
	{ id: 'lift-city-resting-grounds', name: 'Lift: City to Resting Grounds', category: 'travel', group: 'Lifts', area: 'city-of-tears', extraAreas: ['resting-grounds'], summary: 'Lift in the east of the City up to the Resting Grounds.', how: 'In the east of the City of Tears.', markers: ['lift-city-resting-grounds'], wiki: 'City_of_Tears', spoiler: 0 },
	{ id: 'lift-watchers-spire', name: "Lift: Watcher's Spire", category: 'travel', group: 'Lifts', area: 'city-of-tears', summary: 'Lift to the top of the Watcher\'s Spire.', how: 'Inside the Watcher\'s Spire; leads up to Lurien.', requires: 'boss-watcher-knights', approx: true, markers: ['lift-watchers-spire'], wiki: "Watcher's_Spire", spoiler: 1 }
];
