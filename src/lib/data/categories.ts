import type { CategoryDef } from './types';

/** Checklist categories, in display order. Icons refer to the app's own icon set. */
export const CATEGORIES: CategoryDef[] = [
	{ id: 'ability', name: 'Abilities', noun: 'ability', icon: 'wing', description: 'Movement and equipment abilities.', scope: 'All 7 equipment abilities (2% each) including King\'s Brand.' },
	{ id: 'spell', name: 'Spells', noun: 'spell', icon: 'soul', description: 'The three spells and their upgrades.', scope: '3 spells and 3 upgrades, 1% each.' },
	{ id: 'nail', name: 'Nail upgrades', noun: 'nail upgrade', icon: 'nail', description: 'Upgrades from the Nailsmith.', scope: '4 upgrades, 1% each.' },
	{ id: 'nail-art', name: 'Nail Arts', noun: 'nail art', icon: 'nail', description: 'Techniques taught by the three Nailmasters.', scope: '3 Nail Arts, 1% each.' },
	{ id: 'charm', name: 'Charms', noun: 'charm', icon: 'charm', description: 'All 40 charm slots plus their alternative and upgraded forms.', scope: '40 charm slots count 1% each. Variants (Unbreakable charms, Kingsoul halves, Void Heart, Carefree Melody) are tracked separately but never add extra %.' },
	{ id: 'boss', name: 'Bosses', noun: 'boss', icon: 'skull', description: 'Every boss and dream boss outside Godhome.', scope: 'All boss fights in the world, including dream variants and optional bosses. 15 of them count for completion.' },
	{ id: 'warrior', name: 'Warrior Dreams', noun: 'warrior dream', icon: 'ghost', description: 'Seven fallen warriors fought with the Dream Nail.', scope: '7 Warrior Dreams, 1% each.', secret: { knownWhen: 'dn-dream-nail', note: "Iselda's Warrior's Grave pins unlock with the Dream Nail." } },
	{ id: 'dreamer', name: 'Dreamers', noun: 'dreamer', icon: 'eye', description: 'The three Dreamers sealing the Black Egg.', scope: '3 Dreamers, 1% each.', secret: { knownWhen: 'dn-dream-nail', revealWhen: 'dn-dream-nail', note: 'The Dreamer Shrine in the Resting Grounds, where the Dream Nail is found, names the Dreamers and its prayer tells where they sleep.' } },
	{ id: 'dream-nail', name: 'Dream Nail & Essence', noun: 'Seer reward', icon: 'essence', description: 'Dream Nail, its upgrade and the Seer\'s Essence rewards.', scope: 'Dream Nail, Dreamgate, the Glade of Hope and every Seer reward from 100 to 2400 Essence.', secret: { knownWhen: 'dn-dream-nail', note: 'The Seer explains Essence and her rewards right after the Dream Nail.' } },
	{ id: 'mask', name: 'Mask Shards', noun: 'mask shard', icon: 'mask', description: 'Four shards form one extra mask.', scope: 'All 16 Mask Shards. Each full mask (4 shards) gives 1%.' },
	{ id: 'vessel', name: 'Vessel Fragments', noun: 'vessel fragment', icon: 'vessel', description: 'Three fragments form one extra Soul Vessel.', scope: 'All 9 Vessel Fragments. Each full vessel (3 fragments) gives 1%.' },
	{ id: 'ore', name: 'Pale Ore', noun: 'pale ore', icon: 'ore', description: 'Rare ore needed for nail upgrades.', scope: 'All 6 Pale Ore. No direct completion value.' },
	{ id: 'notch', name: 'Charm Notches', noun: 'charm notch', icon: 'notch', description: 'Extra notches for equipping charms (3 to start, 11 max).', scope: 'All 8 extra notches. No direct completion value.' },
	{ id: 'grub', name: 'Grubs', noun: 'grub', icon: 'grub', description: 'Trapped grubs to return to the Grubfather.', scope: 'All 46 Grubs. No direct completion value; rewards include a mask shard, pale ore and two charms.' },
	{ id: 'root', name: 'Whispering Roots', noun: 'whispering root', icon: 'root', description: 'Essence trees struck with the Dream Nail.', scope: 'All 15 roots (482 Essence). No direct completion value.', secret: { knownWhen: 'dn-dream-nail', note: "Iselda's Whispering Root pins unlock with the Dream Nail." } },
	{ id: 'journal', name: "Hunter's Journal", noun: 'journal entry', icon: 'journal', description: 'Creature entries. Tap once for encountered, twice for notes completed.', scope: '146 entries count for the Hunter\'s Mark; 24 more are optional. Notes require the listed number of kills.' },
	{ id: 'stag', name: 'Stag Stations', noun: 'stag station', icon: 'stag', description: 'Stagway stations for fast travel.', scope: 'All 11 stations including Dirtmouth and the Stag Nest.' },
	{ id: 'map', name: 'Maps & Cornifer', noun: 'map', icon: 'map', description: 'Area maps from Cornifer or Iselda, plus mapping tools and pins.', scope: '13 area maps, the Quill and all purchasable or found map pins.' },
	{ id: 'bench', name: 'Benches', noun: 'bench', icon: 'bench', description: 'Every bench you can rest at.', scope: 'All benches marked on the map, including White Palace and Godhome benches.' },
	{ id: 'travel', name: 'Trams & Lifts', noun: 'travel point', icon: 'tram', description: 'Tram stations and lifts that connect areas.', scope: 'Tram stations and the major lifts.' },
	{ id: 'key', name: 'Keys & Key items', noun: 'key item', icon: 'key', description: 'Keys and important inventory items.', scope: 'All keys and permanent key items.' },
	{ id: 'relic', name: 'Relics', noun: 'relic', icon: 'relic', description: 'Valuable relics to sell to Lemm.', scope: '14 Wanderer\'s Journals, 17 Hallownest Seals, 8 King\'s Idols and 4 Arcane Eggs.' },
	{ id: 'egg', name: 'Rancid Eggs', noun: 'rancid egg', icon: 'egg', description: 'Eggs used to summon your Shade at Confessor Jiji.', scope: 'All 21 Rancid Eggs placed in the world or sold.' },
	{ id: 'quest', name: 'NPC quests & choices', noun: 'quest step', icon: 'npc', description: 'Character questlines, rescues and permanent choices.', scope: 'Rescues, questline endings, Delicate Flower deliveries and choice outcomes. Mutually exclusive options are shown together.' },
	{ id: 'colosseum', name: 'Colosseum of Fools', noun: 'trial', icon: 'trophy', description: 'The three Trials in the Colosseum.', scope: '3 Trials, 1% each.' },
	{ id: 'grimm', name: 'Grimm Troupe', noun: 'troupe step', icon: 'flame', description: 'The Grimm Troupe questline (content pack).', scope: 'Lantern, flames, Troupe Master Grimm and the final choice. The choice gives 1% either way.' },
	{ id: 'ending', name: 'Endings', noun: 'ending', icon: 'star', description: 'All endings of the game.', scope: 'Five endings: The Hollow Knight, Sealed Siblings, Dream No More, Embrace the Void and Delicate Flower.' },
	{ id: 'pantheon', name: 'Pantheons & Bindings', noun: 'pantheon goal', icon: 'door', description: 'The five Pantheons in Godhome and their Bindings.', scope: 'Completion of all 5 Pantheons (only the first four count for 112%), each Binding and the all-Bindings run. Hitless runs are listed but not counted.', secret: { area: 'godhome', note: 'Seen on arriving in Godhome.' } },
	{ id: 'hall-of-gods', name: 'Hall of Gods', noun: 'statue', icon: 'statue', description: 'Statues in Godhome. Tap to step through Attuned, Ascended and Radiant.', scope: '44 statues × 3 difficulties = 132 marks.', secret: { area: 'godhome', note: 'Seen on arriving in Godhome.' } },
	{ id: 'palace', name: 'White Palace', noun: 'palace goal', icon: 'crown', description: 'The White Palace and the Path of Pain.', scope: 'Palace progress, Kingsoul half and the Path of Pain.', secret: { area: 'white-palace', note: 'Seen on entering the White Palace.' } },
	{ id: 'secret', name: 'Secrets & world events', noun: 'secret', icon: 'secret', description: 'Hidden rooms and one-time world interactions.', scope: 'Secret rooms, one-time doors, levers and world events recorded in your save.' },
	{ id: 'chest', name: 'Geo Chests', noun: 'chest', icon: 'chest', description: 'One-time Geo chests.', scope: 'All 14 Geo chests. Geo rocks are excluded.' }
];

export const CATEGORY_BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));
