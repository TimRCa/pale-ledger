import type { AreaId, ItemDef, Req } from '../types';

type R = [id: string, area: AreaId, place: string, how: string, requires: Req | undefined, marker?: string, extra?: Partial<ItemDef>];

function relics(prefix: string, label: string, wiki: string, summary: string, rows: R[]): ItemDef[] {
	return rows.map(([id, area, place, how, requires, marker, extra]) => ({
		id: `${prefix}-${id}`,
		name: `${label} (${place})`,
		category: 'relic',
		group: label,
		area,
		place,
		summary,
		how,
		requires,
		markers: marker ? [marker] : undefined,
		wiki,
		spoiler: 0,
		...extra
	}));
}

export const RELIC_ITEMS: ItemDef[] = [
	...relics('journal', "Wanderer's Journal", "Wanderer's_Journal", 'Relic. Sells to Relic Seeker Lemm for 200 Geo.', [
		['greenpath-fog', 'greenpath', 'Greenpath, towards Fog Canyon', 'In the east Greenpath room that opens into Fog Canyon.', 'ability-mantis-claw', 'journal-greenpath-2'],
		['greenpath-stag', 'greenpath', 'Greenpath Stag Station', 'Behind a cracked wall in the corridor right of the Greenpath Stag Station.', undefined, 'journal-greenpath-1'],
		['fungal-ogres', 'fungal-wastes', 'Below the Shrumal Ogres', 'In the room below (south-west of) the Shrumal Ogre arena.', { any: ['ability-mantis-claw', 'ability-monarch-wings'] }, 'journal-fungal-1'],
		['fungal-mantis', 'fungal-wastes', 'Above Mantis Village', 'Beside the small Whispering Root one room above the Mantis Village.', 'ability-mantis-claw', 'journal-fungal-2'],
		['city-storerooms', 'city-of-tears', 'City Storerooms', 'One room west of the City Storerooms Stag Station.', undefined, 'journal-city-1'],
		['cliffs', 'howling-cliffs', 'Howling Cliffs', 'In the large open area of the Howling Cliffs, in the caverns below Cornifer.', undefined, 'journal-cliffs-1'],
		['peak', 'crystal-peak', 'Crystal Crawler room', 'In the tall room in the east of Crystal Peak full of Crystal Crawlers.', { any: ['ability-mantis-claw', 'ability-monarch-wings'] }, 'journal-peak-1'],
		['resting-crypts', 'resting-grounds', 'Resting Grounds crypts', 'In the crypts of the Resting Grounds near the Soul Eater passage.', 'spell-desolate-dive', 'journal-resting-1'],
		['city-kings-station', 'city-of-tears', "Above King's Station", 'Climb the rooms over the King\'s Station platform; it is near the top.', { any: ['ability-shade-cloak', 'ability-crystal-heart', 'ability-monarch-wings', 'key-tram-pass', 'key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker', { all: ['spell-desolate-dive', 'key-lumafly-lantern'] }] }, 'journal-city-3'],
		['basin-bridge', 'ancient-basin', 'Broken bridge', 'At the broken bridge between the Royal Waterways and the Ancient Basin.', 'ability-mothwing-cloak', 'journal-waterways-1', { extraAreas: ['royal-waterways'] }],
		['city-pleasure-house', 'city-of-tears', 'Pleasure House', 'Behind the Simple Key door of the Pleasure House, through a hidden passage below the lift.', { any: ['key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker'] }, 'journal-city-2'],
		['edge-root', 'kingdoms-edge', "West Kingdom's Edge", 'In the west of Kingdom\'s Edge near the Whispering Root and the way back to King\'s Station.', undefined, 'journal-edge-1'],
		['edge-camp', 'kingdoms-edge', 'Camp bench', 'In the open next to the Kingdom\'s Edge camp bench.', 'ability-monarch-wings', 'journal-edge-2'],
		['edge-markoth', 'kingdoms-edge', 'Near Markoth', 'In the ash fields north-west of Markoth\'s chamber.', 'spell-desolate-dive', 'journal-edge-3']
	]),
	...relics('seal', 'Hallownest Seal', 'Hallownest_Seal', 'Relic. Sells to Relic Seeker Lemm for 450 Geo.', [
		['crossroads-well', 'forgotten-crossroads', 'Below the well', 'In a hidden room off the shaft right below the Dirtmouth well.', 'ability-mantis-claw', 'seal-crossroads-well'],
		['fungal-willoh', 'fungal-wastes', "Willoh's room", 'In Willoh\'s room above Queen\'s Station, through a gap in the ceiling.', 'ability-monarch-wings', 'seal-fungal-willoh'],
		['greenpath-bridge', 'greenpath', 'Acid bridge', 'South-west of the Thorns of Agony area, by the acid bridge in Greenpath.', { any: ['ability-mothwing-cloak', 'ability-crystal-heart', 'ability-ismas-tear'] }, 'seal-greenpath-thorns'],
		['fungal-queens-station', 'fungal-wastes', "East of Queen's Station", 'Bounce up the fungus in the tall room east of Queen\'s Station; the seal is in the top section.', { any: ['ability-mantis-claw', 'ability-mothwing-cloak', 'ability-crystal-heart', 'ability-monarch-wings', 'ability-ismas-tear'] }, 'seal-fungal-east-queens-station'],
		['city-lemm', 'city-of-tears', 'City rafters', 'On the open-air rafters a short way north-west of Lemm\'s shop.', undefined, 'seal-city-lemm'],
		['city-soul-sanctum', 'city-of-tears', 'Soul Sanctum', 'In the room you fall into after the Soul Master fight (west Soul Sanctum).', { all: ['boss-soul-master', 'spell-desolate-dive'] }, 'seal-city-soul-sanctum'],
		['resting-crypts', 'resting-grounds', 'Resting Grounds crypts', 'In the crypts east of the lift, behind several cracked walls.', 'spell-desolate-dive', 'seal-resting-catacombs'],
		['city-kings-station', 'city-of-tears', "King's Station", 'In the King\'s Station Stag Station area, above the platform.', { any: ['ability-shade-cloak', 'ability-crystal-heart', 'ability-monarch-wings', 'key-tram-pass', 'key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker', { all: ['spell-desolate-dive', 'key-lumafly-lantern'] }] }, 'seal-city-kings-station'],
		['grubfather', 'forgotten-crossroads', 'Grubfather', 'Grubfather reward for 23 Grubs.', 'count:grub:23', 'seal-grubfather', { cost: { grubs: 23 } }],
		['fog-crossroads', 'fog-canyon', 'East Fog Canyon', 'In the north-east Fog Canyon room that connects to the Crossroads, hidden behind the left wall.', { any: ['ability-shade-cloak', 'ability-ismas-tear'] }, 'seal-fog-crossroads', { approx: true, reqNote: 'Skilled players can also clear the acid from the Crossroads\' hidden passage with Crystal Heart, Mothwing Cloak or Monarch Wings.' }],
		['fog-cocoon', 'fog-canyon', 'Lifeblood cocoon room', 'In the chamber with the Lifeblood cocoon north-east of the Overgrown Mound.', undefined, 'seal-fog-northeast'],
		['gardens', 'queens-gardens', "Queen's Gardens", 'North-west of the Queen\'s Gardens Stag Station, past the thorns, on the way towards the White Lady.', { any: [{ all: ['ability-monarch-wings', { any: ['ability-crystal-heart', 'key-lumafly-lantern'] }] }, { all: ['ability-mantis-claw', 'ability-mothwing-cloak'] }] }, 'seal-gardens'],
		['fungal-mantis', 'fungal-wastes', 'Mantis treasury', 'In the Mantis Lords\' reward room (after defeating them).', 'boss-mantis-lords', 'seal-fungal-mantis-village'],
		['city-spire', 'city-of-tears', "Watcher's Spire", 'In a side room of the Watcher\'s Spire, north-west of the Watcher Knight arena.', 'ability-monarch-wings', 'seal-city-watchers-spire'],
		['deepnest-mantis', 'deepnest', 'Deepnest near Mantis Village', 'On the Deepnest side of the Mantis Village border, above the lower Cornifer spot.', undefined, 'seal-deepnest-mantis'],
		['deepnest-beasts-den', 'deepnest', "Beast's Den", 'In the southern web chambers of the Beast\'s Den.', 'key-lumafly-lantern', 'seal-deepnest-beasts-den', { missable: 'Flagged as missable by the reference save analyser. Pick it up on your first trip through the Beast\'s Den.' }],
		['seer', 'resting-grounds', 'Seer', 'The Seer\'s first gift, for 100 Essence.', 'dn-dream-nail', 'seal-seer', { cost: { essence: 100 } }]
	]),
	...relics('idol', "King's Idol", "King's_Idol", 'Relic. Sells to Relic Seeker Lemm for 800 Geo.', [
		['cliffs', 'howling-cliffs', 'Howling Cliffs', 'On the windy ledges of the main Howling Cliffs area (south-west).', undefined, 'idol-cliffs'],
		['peak', 'crystal-peak', "Above Cornifer's spot", 'On a ledge straight above where Cornifer sells the Crystal Peak map. Needs Monarch Wings.', { any: ['ability-monarch-wings', { all: ['ability-mantis-claw', 'ability-mothwing-cloak'] }] }, 'idol-peak'],
		['spirits-glade', 'resting-grounds', "Spirits' Glade", 'Behind the waterfall at the back of the Spirits\' Glade.', { all: ['dn-glade-of-hope', { any: ['ability-mantis-claw', 'ability-crystal-heart', 'ability-monarch-wings', 'key-tram-pass'] }] }, 'idol-spirits-glade'],
		['waterways', 'royal-waterways', "Dung Defender's chamber", 'In the hidden chamber where the Dung Defender sleeps (dive through the floor).', { all: ['boss-dung-defender', 'spell-desolate-dive'] }, 'idol-waterways'],
		['edge-colosseum', 'kingdoms-edge', 'Below the Colosseum', 'Below the Colosseum of Fools entrance in Kingdom\'s Edge, near a Great Hopper, behind a breakable wall.', undefined, 'idol-edge-colosseum'],
		['deepnest-zote', 'deepnest', "Near Zote's web", 'West of the web where Zote is trapped in Deepnest.', undefined, 'idol-deepnest-zote'],
		['grubfather', 'forgotten-crossroads', 'Grubfather', 'Grubfather reward for 38 Grubs.', 'count:grub:38', 'idol-grubfather', { cost: { grubs: 38 } }],
		['pale-lurker', 'colosseum-of-fools', "Pale Lurker's retreat", 'In the Pale Lurker\'s room above the Colosseum.', 'boss-pale-lurker', 'idol-colosseum-secret']
	]),
	...relics('egg', 'Arcane Egg', 'Arcane_Egg', 'Relic. Sells to Relic Seeker Lemm for 1200 Geo.', [
		['shade-cloak', 'the-abyss', 'Shade Cloak room', 'West of the pedestal where the Shade Cloak is taken, at the far east of the Abyss.', { all: ['ability-kings-brand', 'ability-shade-cloak'] }, 'egg-abyss-shade-cloak', { spoiler: 2 }],
		['seer', 'resting-grounds', 'Seer', 'Seer reward for 1200 Essence.', 'dn-dream-nail', 'egg-seer', { cost: { essence: 1200 }, spoiler: 1 }],
		['birthplace', 'the-abyss', 'Birthplace', 'In the south of the Birthplace, which opens only while you carry Kingsoul.', 'charm-kingsoul', 'egg-abyss-birthplace', { spoiler: 2 }],
		['lifeblood', 'the-abyss', 'Lifeblood Core chamber', 'Behind the Lifeblood door in the west of the Abyss, in a secret path below the Lifeblood Core room. Getting there needs Crystal Heart.', { all: ['ability-kings-brand', 'ability-crystal-heart', { any: ['charm-lifeblood-heart', 'charm-jonis-blessing'] }] }, 'egg-abyss-lifeblood', { spoiler: 2, approx: true, reqNote: 'The door needs 14 Lifeblood masks (15 with Joni\'s Blessing).', missable: 'The Lifeblood Core room seals for good once you take the charm and leave. Take this egg first.' }]
	])
];

type E = [id: string, area: AreaId, place: string, how: string, requires?: Req, extra?: Partial<ItemDef>];
const EGG_ROWS: E[] = [
	['fungal-core', 'fungal-wastes', 'Fungal Core', 'In the upper Fungal Core room at the south of the Fungal Wastes.', 'ability-monarch-wings'],
	['city-lemm', 'city-of-tears', 'Above Lemm', 'In the room above Lemm\'s shop.'],
	['peak-dark-bench', 'crystal-peak', 'Dark bench room', 'In the dark room with the bench in Crystal Peak.'],
	['blue-lake', 'resting-grounds', 'Blue Lake', 'At the Blue Lake east of the Crossroads / below the Resting Grounds.', { any: ['ability-crystal-heart', 'ability-monarch-wings'] }],
	['peak-dive-entrance', 'crystal-peak', 'Desolate Dive entrance', 'In the Crystal Peak room entered by diving from the east of Dirtmouth.', { any: ['ability-crystal-heart', 'ability-monarch-wings', 'spell-desolate-dive'] }],
	['waterways-mask', 'royal-waterways', 'Mask Shard room', 'In the north-west Waterways room holding the Mask Shard.'],
	['waterways-grub', 'royal-waterways', 'Grub room', 'In the hidden Grub room near the Waterways bench.'],
	['waterways-ismas', 'royal-waterways', "Left of Isma's Grove", 'In the room left of Isma\'s Grove.', { any: ['ability-crystal-heart', 'ability-ismas-tear'] }],
	['greenpath-sheo', 'greenpath', "Outside Sheo's hut", 'In the room outside Nailmaster Sheo\'s hut.', { any: [{ all: ['ability-mothwing-cloak', { any: ['ability-crystal-heart', 'ability-monarch-wings'] }] }, { all: ['ability-crystal-heart', 'ability-monarch-wings'] }] }],
	['grubfather', 'forgotten-crossroads', 'Grubfather', 'Grubfather reward for 16 Grubs.', 'count:grub:16', { cost: { grubs: 16 } }],
	['gardens-fog', 'queens-gardens', 'Entrance from Fog Canyon', 'At the Queen\'s Gardens entrance from Fog Canyon.'],
	['city-pleasure-house', 'city-of-tears', 'Pleasure House', 'Near the Pleasure House lift (Simple Key door).', { any: ['key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker'] }],
	['edge-root', 'kingdoms-edge', "Kingdom's Edge root", 'In the Kingdom\'s Edge area near the Whispering Root.'],
	['weavers-den', 'deepnest', "Weavers' Den", 'Inside the Weavers\' Den.', { all: ['ability-mothwing-cloak', 'key-lumafly-lantern'] }],
	['deepnest-root', 'deepnest', 'Deepnest root room', 'On the left side of the big dark room with the Deepnest Whispering Root.', 'key-lumafly-lantern'],
	['beasts-den', 'deepnest', "Beast's Den", 'Inside the Beast\'s Den.', 'key-lumafly-lantern', { missable: 'Flagged as missable by the reference save analyser. Collect it on your first trip through the Beast\'s Den.' }],
	['peak-tall-room', 'crystal-peak', 'East tall room', 'In the tall room on the east side of Crystal Peak.', 'spell-desolate-dive'],
	['waterways-bench', 'royal-waterways', 'Waterways bench area', 'In the main Waterways bench area.'],
	['edge-oro', 'kingdoms-edge', "Below Oro's hut", 'In the tunnels below Nailmaster Oro\'s hut.', 'spell-desolate-dive'],
	['sly', 'dirtmouth', "Sly's shop", 'Buy from Sly for 60 Geo.', 'quest-rescue-sly', { cost: { geo: 60 }, group: "Sly's shop" }],
	['tuk', 'royal-waterways', "Tuk's free egg", 'Talk to Tuk in her hidden room in the Royal Waterways; she gives one egg for free (she also sells more).']
];

export const EGG_ITEMS: ItemDef[] = EGG_ROWS.map(([id, area, place, how, requires, extra]) => ({
	id: `rancid-${id}`,
	name: `Rancid Egg (${place})`,
	category: 'egg',
	area,
	place,
	summary: 'Used to summon your Shade at Confessor Jiji in Dirtmouth. Not needed for completion.',
	how,
	requires,
	wiki: 'Rancid_Egg',
	spoiler: 0,
	...extra
}));

type C = [id: string, geo: number, area: AreaId, place: string, how: string, requires?: Req];
const CHEST_ROWS: C[] = [
	['false-knight', 200, 'forgotten-crossroads', 'False Knight arena', 'Appears after defeating the False Knight.', 'boss-false-knight'],
	['baldur-shell', 1, 'howling-cliffs', 'Baldur Shell room', 'In the Baldur Shell room between Greenpath and the Howling Cliffs.'],
	['peak-crushers', 78, 'crystal-peak', 'Crusher room', 'In the Crystal Peak room with the chest guarded by crushers.', { any: ['ability-mantis-claw', 'ability-monarch-wings'] }],
	['soul-master', 380, 'city-of-tears', 'Soul Master reward room', 'In the room below the Soul Master arena.', 'boss-soul-master'],
	['resting-crypts', 150, 'resting-grounds', 'Crypts', 'In the Resting Grounds crypts.', 'spell-desolate-dive'],
	['greenpath-root', 85, 'greenpath', 'Whispering Root room', 'In the south-west Greenpath room with the Whispering Root.', { any: ['ability-mantis-claw', 'ability-mothwing-cloak', 'ability-crystal-heart', 'ability-monarch-wings'] }],
	['mantis-lords', 620, 'fungal-wastes', 'Mantis treasury', 'In the Mantis Lords\' reward room.', 'boss-mantis-lords'],
	['watcher-knights', 655, 'city-of-tears', "Watcher's Spire", 'Appears after defeating the Watcher Knights.', { all: ['boss-watcher-knights', 'ability-monarch-wings'] }],
	['weavers-den', 160, 'deepnest', "Weavers' Den secret room", 'In a secret room inside the Weavers\' Den.', { all: ['ability-mothwing-cloak', 'key-lumafly-lantern', { any: ['ability-crystal-heart', 'ability-monarch-wings'] }] }],
	['junk-pit-1', 8, 'royal-waterways', 'Junk Pit', 'One of the five small chests in the Junk Pit.', 'key-godtuner'],
	['junk-pit-2', 8, 'royal-waterways', 'Junk Pit', 'One of the five small chests in the Junk Pit.', 'key-godtuner'],
	['junk-pit-3', 25, 'royal-waterways', 'Junk Pit', 'One of the five small chests in the Junk Pit.', 'key-godtuner'],
	['junk-pit-4', 0, 'royal-waterways', 'Junk Pit', 'One of the five small chests in the Junk Pit (empty).', 'key-godtuner'],
	['junk-pit-5', 10, 'royal-waterways', 'Junk Pit', 'One of the five small chests in the Junk Pit.', 'key-godtuner']
];

export const CHEST_ITEMS: ItemDef[] = CHEST_ROWS.map(([id, geo, area, place, how, requires]) => ({
	id: `chest-${id}`,
	name: `Geo chest (${place}, ${geo} Geo)`,
	category: 'chest',
	area,
	place,
	summary: `One-time chest holding ${geo} Geo.`,
	how,
	requires,
	wiki: 'Geo',
	spoiler: 0,
	pack: id.startsWith('junk-pit') ? 'godmaster' : undefined
}));
