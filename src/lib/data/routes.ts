import type { Req } from './types';

/**
 * Shared access routes, used by areas and by items whose spot is harder to reach than the
 * rest of their area.
 *
 * They follow the item logic of the Hollow Knight Randomizer (RandomizerMod 3, no skips):
 * the routes a player can take with the normal movement abilities, without dark-room,
 * acid or damage-boost tricks. Combat is never a requirement. Where the Lumafly Lantern
 * appears, it stands for a pitch-dark room that the logic does not expect you to cross
 * blind.
 */

const CLAW = 'ability-mantis-claw';
const CLOAK = 'ability-mothwing-cloak';
const CH = 'ability-crystal-heart';
const WINGS = 'ability-monarch-wings';
const ISMA = 'ability-ismas-tear';
const SHADE = 'ability-shade-cloak';
const DIVE = 'spell-desolate-dive';
const LANTERN = 'key-lumafly-lantern';
const TRAM = 'key-tram-pass';
const CREST = 'key-city-crest';

export const SIMPLE_KEY: Req = { any: ['key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker'] };

/** West City of Tears: the crest gate from the Fungal Wastes, the Crossroads lift, or from the east side. */
export const CITY_WEST: Req = {
	any: [
		{ all: [CREST, { any: [ISMA, CH, { all: [CLAW, CLOAK] }] }] },
		{ all: [CLAW, { any: [CH, WINGS, TRAM] }] },
		{ all: [DIVE, { any: [LANTERN, TRAM] }] }
	]
};

/**
 * East City of Tears (King's Station, Watcher's Spire, the Resting Grounds lift and the way to
 * Kingdom's Edge and the Ancient Basin). From the west side it takes the Monarch Wings or the
 * Crystal Heart; otherwise it is reached from the Resting Grounds or by tram.
 */
export const CITY_EAST: Req = {
	any: [
		{ all: [CLAW, { any: [CH, WINGS, TRAM] }] },
		{ all: [DIVE, { any: [LANTERN, TRAM] }] }
	]
};

/** Royal Waterways: the manhole in the City opens with a Simple Key. */
export const WATERWAYS: Req = { all: [SIMPLE_KEY, CITY_WEST] };

/** Upper Resting Grounds (Dream Nail, Seer): drop in from Crystal Peak, ride the tram, or climb up from the City lift. */
export const RESTING_GROUNDS: Req = {
	any: [LANTERN, TRAM, { all: [CLAW, { any: [CH, WINGS] }] }, { all: [CREST, CLAW, CLOAK, SIMPLE_KEY] }]
};

/** The Resting Grounds crypts and the Blue Lake side, below the upper area. */
export const RESTING_GROUNDS_LOWER: Req = CITY_EAST;

/** Queen's Gardens: through Fog Canyon with Isma's Tear, the Greenpath thorns with the Shade Cloak, or from dark Deepnest. */
export const QUEENS_GARDENS: Req = { any: [ISMA, SHADE, { all: [LANTERN, CLAW, WINGS] }] };

/** Fog Canyon east of the acid: the Teacher's Archives and its surroundings. */
export const FOG_CANYON_EAST: Req = { any: [ISMA, SHADE] };

/** Kingdom's Edge, through King's Station or the tram tunnel. */
export const KINGDOMS_EDGE: Req = CITY_EAST;

/** Upper Kingdom's Edge: the Colosseum, the camp and Oro's side. */
export const KINGDOMS_EDGE_UPPER: Req = { all: [CLAW, { any: [CH, WINGS, TRAM, { all: [DIVE, LANTERN] }] }] };

/** The Hive opens off the lower Kingdom's Edge, which is reached from the Ancient Basin tram tunnel. */
export const HIVE: Req = { all: [CLAW, WINGS, TRAM] };

/** Ancient Basin, below the broken lift shaft in the east City. */
export const ANCIENT_BASIN: Req = CITY_EAST;

/** Palace Grounds and the Hidden Station in the east of the Ancient Basin. */
export const PALACE_GROUNDS: Req = { all: [CLAW, WINGS] };

/** Crystal Peak: the dark Crossroads passage (Lantern) or the Desolate Dive entrance east of Dirtmouth. */
export const CRYSTAL_PEAK: Req = { any: [LANTERN, DIVE] };

/** Deepnest's pitch-dark west: the Distant Village, Beast's Den and Weavers' Den. */
export const DARK_DEEPNEST: Req = { all: [LANTERN, CLAW] };
