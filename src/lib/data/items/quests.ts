import type { AreaId, ItemDef, Req } from '../types';

const ANY_SIMPLE_KEY: Req = { any: ['key-simple-key-sly', 'key-simple-key-city', 'key-simple-key-basin', 'key-simple-key-lurker'] };

/** NPC quests, rescues and story choices. */
export const QUEST_ITEMS: ItemDef[] = [
	// Rescues
	{ id: 'quest-rescue-sly', name: 'Rescue Sly', category: 'quest', group: 'Rescues', area: 'forgotten-crossroads', summary: 'A lost shopkeeper. Once found he returns to Dirtmouth and opens his shop.', how: 'Find Sly in the Forgotten Crossroads near the Gruz Mother\'s arena and talk to him. He then runs his shop in Dirtmouth.', hint: 'Someone is lost in the Forgotten Crossroads, not far from a sleeping giant fly.', markers: ['npc-sly'], wiki: 'Sly', spoiler: 0 },
	{ id: 'quest-rescue-bretta', name: 'Rescue Bretta', category: 'quest', group: 'Rescues', area: 'fungal-wastes', summary: 'A trapped bug who later moves to Dirtmouth. Required for a Mask Shard and for Grey Prince Zote.', how: 'In the Fungal Wastes near the Dashmaster statue, find Bretta trapped in a small room and talk to her. She moves into her house in Dirtmouth.', requires: 'ability-mantis-claw', approx: true, markers: ['npc-bretta'], wiki: 'Bretta', spoiler: 1 },

	// Zote
	{ id: 'quest-zote-rescue-greenpath', name: 'Zote: rescue in Greenpath', category: 'quest', group: 'Zote', area: 'greenpath', summary: 'The first step of Zote\'s storyline.', how: 'In Greenpath Zote is held by the Vengefly King. Defeat the Vengefly King to free him.', implies: ['boss-vengefly-king'], choice: 'zote-fate', missable: 'Leaving him to his fate leads to the Neglect outcome and rules out Rivalry and Grey Prince Zote on this save.', markers: ['boss-vengefly-king'], wiki: 'Zote', spoiler: 1 },
	{ id: 'quest-zote-rescue-deepnest', name: 'Zote: rescue in Deepnest', category: 'quest', group: 'Zote', area: 'deepnest', summary: 'The second rescue. Afterwards Zote heads for the Colosseum of Fools.', how: 'Zote is caught by spiders in Deepnest. Find him hanging in the webs and cut him free.', requires: 'quest-zote-rescue-greenpath', choice: 'zote-fate', wiki: 'Zote', spoiler: 1 },
	{ id: 'quest-zote-neglect', name: 'Zote: leave him to die', category: 'quest', group: 'Zote', area: 'greenpath', summary: 'The alternative to saving Zote. Counts for the Neglect achievement only.', how: 'Do not free Zote from the Vengefly King in Greenpath. The outcome is decided by leaving him there; Neglect is awarded as a result later in the game.', reqNote: 'Picking this rules out Rivalry and Dark Romance on this save. A separate save is needed for them.', choice: 'zote-fate', everything: false, wiki: 'Zote', spoiler: 1 },

	// Nailsmith
	{ id: 'quest-nailsmith-purity', name: 'Nailsmith: Purity', category: 'quest', group: 'Nailsmith', area: 'city-of-tears', summary: 'After the Pure Nail the Nailsmith asks you to strike him down.', how: 'After forging the Pure Nail, accept the Nailsmith\'s request and strike him.', requires: 'nail-pure', choice: 'nailsmith-fate', markers: ['npc-nailsmith'], wiki: 'Nailsmith', spoiler: 2 },
	{ id: 'quest-nailsmith-happy-couple', name: 'Nailsmith: Happy Couple', category: 'quest', group: 'Nailsmith', area: 'greenpath', extraAreas: ['city-of-tears'], summary: 'Spare the Nailsmith and he finds a new calling with Sheo.', how: 'After forging the Pure Nail, refuse to strike the Nailsmith. Once you have learned Great Slash from Sheo, the Nailsmith moves to Sheo\'s hut in Greenpath. Visit them there.', requires: { all: ['nail-pure', 'art-great-slash'] }, choice: 'nailsmith-fate', markers: ['npc-nailsmith', 'npc-nailmaster-sheo'], wiki: 'Nailsmith', spoiler: 2 },

	// Delicate Flower
	{ id: 'quest-delicate-flower', name: 'Delicate Flower', aliases: ['Grey Mourner', 'Solace'], category: 'quest', group: 'Delicate Flower', area: 'resting-grounds', extraAreas: ['queens-gardens'], summary: 'Carry a fragile flower across the kingdom without taking a hit.', how: 'Below the Resting Grounds Stag Station, use Desolate Dive on the fragile grave to drop into the crypts, then go up to the Grey Mourner\'s house. Take her Delicate Flower and carry it to the Traitors\' Child\'s grave above the Queen\'s Gardens Stag Station. Any hit, Stag ride or Dreamgate warp destroys the flower; Trams are safe. Return to the Grey Mourner for her reward.', requires: { all: ['spell-desolate-dive', 'ability-mothwing-cloak'] }, approx: true, reqNote: 'Plan a safe route first. A new flower can be taken from the Grey Mourner if it breaks.', markers: ['npc-grey-mourner', 'lore-delicate-flower-grave'], wiki: 'Delicate_Flower', spoiler: 1 },
	...(
		[
			['elderbug', 'Elderbug', 'dirtmouth', 'Elderbug, by the well in Dirtmouth', 'npc-elderbug'],
			['oro', 'Nailmaster Oro', 'kingdoms-edge', 'Nailmaster Oro in his hut in Kingdom\'s Edge', 'npc-nailmaster-oro'],
			['white-lady', 'White Lady', 'queens-gardens', 'the White Lady past the Traitor Lord in Queen\'s Gardens', 'npc-white-lady'],
			['emilitia', 'Emilitia', 'city-of-tears', 'Emilitia in the City of Tears', null]
		] as [string, string, AreaId, string, string | null][]
	).map(
		([slug, name, area, who, marker]): ItemDef => ({
			id: `quest-flower-${slug}`,
			name: `Delicate Flower: ${name}`,
			category: 'quest',
			group: 'Delicate Flower',
			area,
			summary: `An optional extra delivery: give a Delicate Flower to ${name}.`,
			how: `After finishing the Grey Mourner's quest, pick a new Delicate Flower at the Traitors' Child's grave and carry it, unbroken, to ${who}.`,
			requires: 'quest-delicate-flower',
			markers: marker ? [marker] : undefined,
			wiki: 'Delicate_Flower',
			spoiler: 2
		})
	),
	{ id: 'quest-flower-godseeker', name: 'Delicate Flower: Godseeker', category: 'quest', group: 'Delicate Flower', area: 'godhome', summary: 'Giving the Godseeker a flower changes the Pantheon of Hallownest ending.', how: 'Carry an unbroken Delicate Flower from the Traitors\' Child\'s grave to the Godseeker in Godhome. After this, clearing the Pantheon of Hallownest shows the Delicate Flower ending.', requires: { all: ['quest-delicate-flower', 'key-godtuner'] }, reqNote: 'She only accepts it after you have completed two Pantheons.', approx: true, pack: 'godmaster', markers: ['npc-godseeker'], wiki: 'Delicate_Flower', spoiler: 2 },

	// Other storylines
	{ id: 'quest-quirrel-witness', name: 'Quirrel: a final moment', aliases: ['Witness'], category: 'quest', group: 'Storylines', area: 'forgotten-crossroads', place: 'Blue Lake', summary: 'The last meeting with the wandering scholar Quirrel.', how: 'After destroying Monomon the Teacher, go to Blue Lake (reached from the Resting Grounds side of the Forgotten Crossroads) and sit with Quirrel by the shore.', requires: 'dreamer-monomon', markers: ['npc-quirrel'], wiki: 'Quirrel', spoiler: 2 },
	...(
		[
			['fungal-wastes', 'in the Fungal Wastes, near Cornifer\'s spot'],
			['kingdoms-edge', 'in Kingdom\'s Edge, near the way to Isma\'s Grove'],
			['deepnest', 'in Deepnest, near Galien\'s grave'],
			['howling-cliffs', 'in the Howling Cliffs, near Nailmaster Mato\'s hut'],
			['ancient-basin', 'in the Ancient Basin, near where Monarch Wings are found'],
			['fog-canyon', 'in Fog Canyon, near the Overgrown Mound'],
			['kings-pass', 'in King\'s Pass, where the journey began']
		] as [AreaId, string][]
	).map(
		([area, where], i): ItemDef => ({
			id: `quest-mr-mushroom-${i + 1}`,
			name: `Mister Mushroom #${i + 1}`,
			category: 'quest',
			group: 'Mister Mushroom',
			area,
			summary: 'A strange herald who appears in seven places in a fixed order. Seeing him off at the last one earns Passing of the Age.',
			how: `Find Mister Mushroom ${where} and talk to him until he leaves.${i === 6 ? ' This is his final appearance.' : ''}`,
			hint: `Appearance ${i + 1} of 7.`,
			requires: i === 0 ? 'charm-spore-shroom' : `quest-mr-mushroom-${i}`,
			approx: i === 0 ? true : undefined,
			reqNote: i === 0 ? 'Reference trackers tie his first appearance to owning the Spore Shroom charm.' : 'He only appears here after the previous appearance.',
			pack: 'hidden-dreams',
			markers: i === 0 ? ['npc-mr-mushroom'] : undefined,
			wiki: 'Mister_Mushroom',
			spoiler: 1
		})
	),
	{ id: 'quest-millibelle-account', name: 'Millibelle: open a bank account', category: 'quest', group: 'Millibelle', area: 'fog-canyon', summary: 'A banker who offers to hold your Geo. Her story continues elsewhere.', how: 'Pay Millibelle 100 Geo to open an account at her stand near Queen\'s Station.', cost: { geo: 100 }, markers: ['npc-millibelle-fungal'], wiki: 'Millibelle', spoiler: 0 },
	{ id: 'quest-millibelle-reclaim', name: 'Millibelle: reclaim your Geo', category: 'quest', group: 'Millibelle', area: 'city-of-tears', place: 'Pleasure House', summary: 'The banker turns out to be a thief. Find her and get your Geo back.', how: 'After she disappears from her stand, find her hiding in the Pleasure House in the City of Tears (opened with a Simple Key). Strike her to knock your deposited Geo back out.', requires: { all: ['quest-millibelle-account', 'world-pleasure-house'] }, markers: ['npc-millibelle-city'], wiki: 'Millibelle', spoiler: 1 },
	{ id: 'quest-mask-maker-unmasked', name: 'Mask Maker unmasked', category: 'quest', group: 'Storylines', area: 'deepnest', summary: 'A hidden lore moment with the Mask Maker.', how: 'Find the Mask Maker in north-west Deepnest and use Desolate Dive next to him.', requires: 'spell-desolate-dive', markers: ['npc-mask-maker'], wiki: 'Mask_Maker', spoiler: 1 },
	{ id: 'quest-leg-eater-something-nice', name: 'Leg Eater: see something nice', category: 'quest', group: 'Storylines', area: 'fungal-wastes', summary: 'An odd offer from the Leg Eater.', how: 'Talk to the Leg Eater in the Fungal Wastes and pay 86 Geo when he offers to show you "something nice".', requires: { any: ['ability-mothwing-cloak', 'ability-mantis-claw', 'ability-monarch-wings', 'ability-crystal-heart', 'ability-ismas-tear'] }, cost: { geo: 86 }, markers: ['npc-leg-eater'], wiki: 'Leg_Eater', spoiler: 0 }
];

/** Doors, levers, shortcuts and one-time world events. */
export const WORLD_ITEMS: ItemDef[] = [
	{ id: 'world-jiji-door', name: "Confessor Jiji's door", category: 'secret', group: 'Doors and keys', area: 'dirtmouth', summary: 'Opens Jiji\'s cave, where you can trade a Rancid Egg to summon your Shade.', how: 'Use a Simple Key on the locked door on the far east side of Dirtmouth.', requires: ANY_SIMPLE_KEY, markers: ['npc-confessor-jiji'], wiki: 'Confessor_Jiji', spoiler: 0 },
	{ id: 'world-pleasure-house', name: 'Pleasure House door', category: 'secret', group: 'Doors and keys', area: 'city-of-tears', summary: 'A locked bathhouse in the City of Tears.', how: 'Use a Simple Key on the Pleasure House door in the east of the City of Tears.', requires: ANY_SIMPLE_KEY, markers: ['lore-pleasure-house'], wiki: 'Pleasure_House', spoiler: 1 },
	{ id: 'world-waterways-manhole', name: 'Waterways manhole', category: 'secret', group: 'Doors and keys', area: 'city-of-tears', summary: 'A sealed hatch down into the Royal Waterways.', how: 'Use a Simple Key on the manhole cover in the City of Tears below Relic Seeker Lemm\'s shop.', requires: ANY_SIMPLE_KEY, wiki: 'Royal_Waterways', spoiler: 0 },
	{ id: 'world-city-gate', name: 'City of Tears gate', category: 'secret', group: 'Doors and keys', area: 'fungal-wastes', summary: 'The great gate between the Fungal Wastes and the City.', how: 'Use the City Crest on the gate at the City side of the Fungal Wastes.', requires: 'key-city-crest', wiki: 'City_Crest', spoiler: 0 },
	{ id: 'world-elegant-door', name: 'Elegant door', category: 'secret', group: 'Doors and keys', area: 'city-of-tears', place: 'Soul Sanctum', summary: 'The locked door in the Soul Sanctum.', how: 'Use the Elegant Key on the door in the Soul Sanctum\'s side wing.', requires: 'key-elegant-key', wiki: 'Elegant_Key', spoiler: 1 },
	{ id: 'world-love-door', name: 'Tower of Love door', category: 'secret', group: 'Doors and keys', area: 'city-of-tears', summary: 'The sealed door of the Tower of Love.', how: 'Use the Love Key on the door of the Tower of Love in the far east of the City of Tears.', requires: 'key-love-key', markers: ['lore-tower-of-love'], wiki: 'Tower_of_Love', spoiler: 1 },
	{ id: 'world-abyss-gate', name: 'Abyss gate', category: 'secret', group: 'Doors and keys', area: 'ancient-basin', summary: 'The gate down into the Abyss.', how: 'The King\'s Brand opens the sealed gate at the bottom of the Ancient Basin.', requires: 'ability-kings-brand', wiki: 'Abyss', spoiler: 1 },
	{ id: 'world-lifeblood-door', name: 'Lifeblood door (Abyss)', category: 'secret', group: 'Doors and keys', area: 'the-abyss', summary: 'A door that only opens for a knight overflowing with Lifeblood.', how: 'Stand at the door in the Abyss with enough Lifeblood masks (about 15). Joni\'s Blessing, Lifeblood Heart and the Lifeblood cocoons help reach the threshold.', requires: 'world-abyss-gate', reqNote: 'Reference data: 15 Lifeblood masks with Joni\'s Blessing equipped, 14 without.', pack: 'lifeblood', wiki: 'Lifeblood_Core', spoiler: 2 },
	{ id: 'world-sanctum-shortcut', name: 'Soul Sanctum shortcut', category: 'secret', group: 'Shortcuts and levers', area: 'city-of-tears', summary: 'A breakable wall that shortens the route to the Soul Sanctum.', how: 'In the City room with Cornifer\'s lift, break the left wall.', wiki: 'Soul_Sanctum', spoiler: 0 },
	{ id: 'world-waterways-gate', name: 'Waterways gate lever', category: 'secret', group: 'Shortcuts and levers', area: 'royal-waterways', summary: 'A gate shortcut in the Royal Waterways.', how: 'Hit the lever in the Waterways room where Cornifer is found.', wiki: 'Royal_Waterways', spoiler: 0 },
	{ id: 'world-watcher-chandelier', name: 'Watcher chandelier dropped', category: 'secret', group: 'Shortcuts and levers', area: 'city-of-tears', place: "Watcher's Spire", summary: 'Drop the chandelier in the Watcher Knights\' hall.', how: 'In the Watcher Knights\' room, strike the chandelier\'s chain from above to bring it down.', requires: 'ability-monarch-wings', approx: true, wiki: 'Watcher_Knight', spoiler: 1 },
	{ id: 'world-mantis-floor-lever', name: 'Mantis Village floor lever', category: 'secret', group: 'Shortcuts and levers', area: 'fungal-wastes', summary: 'Opens the floor down to the Mantis Lords.', how: 'Hit the lever to the right of where the Mantis Claw is found.', requires: 'ability-mantis-claw', wiki: 'Mantis_Village', spoiler: 0 },
	{ id: 'world-acid-drained', name: 'Waterways acid drained', category: 'secret', group: 'Shortcuts and levers', area: 'royal-waterways', summary: 'Drains acid from part of the Waterways.', how: 'After defeating the Dung Defender, hit the lever beyond his arena.', requires: 'boss-dung-defender', wiki: 'Royal_Waterways', spoiler: 1 },
	{ id: 'world-deepnest-bridge', name: 'Deepnest entry bridge collapsed', category: 'secret', group: 'Shortcuts and levers', area: 'fungal-wastes', summary: 'A one-way drop from the Fungal Wastes into Deepnest.', how: 'Walk onto the weak bridge left of the Spore Shroom room in the Fungal Wastes; it collapses into Deepnest.', wiki: 'Deepnest', spoiler: 0 },
	{ id: 'world-gossiping-bugs', name: 'Gossiping Bugs', category: 'secret', group: 'World events', area: 'forgotten-crossroads', summary: 'A group of bugs relaxing at a hidden hot spring.', how: 'Reach the Forgotten Crossroads hot spring area with the Mantis Claw and listen to the bugs.', requires: 'ability-mantis-claw', wiki: 'Forgotten_Crossroads', spoiler: 0 },
	{ id: 'world-stag-egg', name: 'Stag Nest egg inspected', category: 'secret', group: 'World events', area: 'howling-cliffs', place: 'Stag Nest', summary: 'A quiet moment at the top of the Stag Nest.', how: 'Climb to the top of the Stag Nest and inspect the egg.', requires: 'stag-nest', wiki: 'Stag_Nest', spoiler: 2 },
	{ id: 'world-dung-secret-room', name: "Dung Defender's secret room", category: 'secret', group: 'Secret rooms', area: 'royal-waterways', summary: 'A hidden chamber beside the Dung Defender\'s arena.', how: 'After defeating the Dung Defender, use Desolate Dive on the dung ball floor beside his arena to drop into his hidden room. This is also where White Defender is found.', requires: { all: ['boss-dung-defender', 'spell-desolate-dive'] }, markers: ['lore-dung-defender-secret-room'], wiki: 'Dung_Defender', spoiler: 1 },
	{ id: 'world-grimm-tent-secret', name: "Grimm's tent secret room", category: 'secret', group: 'Secret rooms', area: 'dirtmouth', summary: 'A hidden room inside the Grimm Troupe\'s tent.', how: 'While the Grimm Troupe is in Dirtmouth, search the tent for a breakable wall that leads to a small hidden room.', requires: 'grimm-lantern', missable: 'The tent disappears after the Ritual is finished or the Troupe is banished. Visit before that.', pack: 'grimm-troupe', markers: ['npc-grimm-tent'], wiki: 'Grimm_Troupe', spoiler: 1 },
	{ id: 'world-tower-of-love-secret', name: 'Tower of Love secret room', category: 'secret', group: 'Secret rooms', area: 'city-of-tears', place: 'Tower of Love', summary: 'A hidden room in the Collector\'s tower.', how: 'In the Tower of Love, near where the Collector\'s Map is found, break the hidden wall.', requires: 'world-love-door', wiki: 'Tower_of_Love', spoiler: 1 },
	{ id: 'world-weavers-den-secret-1', name: "Weavers' Den secret room #1", category: 'secret', group: 'Secret rooms', area: 'deepnest', place: "Weavers' Den", summary: 'One of two hidden rooms in the Weavers\' Den.', how: 'Search the walls of the Weavers\' Den in Deepnest for the first breakable passage.', markers: ['lore-weavers-den'], wiki: "Weavers'_Den", spoiler: 1 },
	{ id: 'world-weavers-den-secret-2', name: "Weavers' Den secret room #2", category: 'secret', group: 'Secret rooms', area: 'deepnest', place: "Weavers' Den", summary: 'One of two hidden rooms in the Weavers\' Den.', how: 'Search the walls of the Weavers\' Den in Deepnest for the second breakable passage.', markers: ['lore-weavers-den'], wiki: "Weavers'_Den", spoiler: 1 },
	{ id: 'world-colosseum-hot-spring', name: 'Colosseum hidden hot spring', category: 'secret', group: 'Secret rooms', area: 'colosseum-of-fools', summary: 'A hidden hot spring in the warriors\' quarters.', how: 'In the Colosseum of Fools, break the wall to the right of the bench.', wiki: 'Colosseum_of_Fools', spoiler: 1 },
	{ id: 'world-pale-lurker-retreat', name: "Pale Lurker's retreat", category: 'secret', group: 'Secret rooms', area: 'colosseum-of-fools', summary: 'A hidden junk room where a Simple Key holder lurks.', how: 'In the Colosseum of Fools, go to the room above the bench and break the wall to reach the retreat.', pack: 'godmaster', markers: ['key-simple-pale-lurker'], wiki: 'Pale_Lurker', spoiler: 1 }
];
