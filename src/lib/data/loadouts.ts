/**
 * Charm suggestions before a fight. Pure data: what each charm does in a fight, and per boss a
 * few words on what the fight is like plus the charms that help most, in order of preference.
 * The app builds a loadout from the charms the player owns and the notches they have
 * (logic/loadout.ts). Shown only when the player asks: it is a spoiler.
 *
 * Charm keys: a charm id without the `charm-` prefix, or `strength` / `heart` for the
 * Fragile / Unbreakable pair (the Unbreakable one is used when owned).
 */

/** Why a charm helps in a fight, in a few words. */
export const CHARM_ROLE: Record<string, string> = {
	strength: 'More nail damage',
	'quick-slash': 'Faster nail swings',
	'mark-of-pride': 'Much longer nail',
	longnail: 'Longer nail',
	'shaman-stone': 'Stronger spells',
	'spell-twister': 'Cheaper spells',
	'soul-catcher': 'More SOUL per hit',
	'soul-eater': 'Much more SOUL per hit',
	'sharp-shadow': 'Dash through attacks and damage it',
	dashmaster: 'Dash more often, also downwards',
	sprintmaster: 'Run faster',
	'stalwart-shell': 'Longer safety after a hit',
	'baldur-shell': 'Blocks hits while you heal',
	grubsong: 'SOUL when you get hit',
	'lifeblood-heart': 'Extra blue masks',
	'lifeblood-core': 'More extra blue masks',
	heart: 'Two more masks',
	'quick-focus': 'Heal faster',
	'deep-focus': 'Heal two masks at once',
	'thorns-of-agony': 'Hurts what is close when you get hit',
	weaversong: 'Weavers fight small enemies for you',
	'glowing-womb': 'Hatchlings attack for you',
	'grubberflys-elegy': 'Nail beams at full health',
	flukenest: 'Vengeful Spirit becomes a swarm',
	dreamshield: 'A shield circles you',
	'defenders-crest': 'A cloud hurts what is close',
	'spore-shroom': 'Healing hurts what is close',
	hiveblood: 'Your last lost mask grows back',
	'shape-of-unn': 'Move while healing',
	'steady-body': 'No knockback when you hit',
	'heavy-blow': 'Hits push it further away',
	'fury-of-the-fallen': 'More damage on your last mask',
	'nailmasters-glory': 'Nail Arts charge faster',
	grimmchild: 'A companion that attacks once grown',
	'carefree-melody': 'Sometimes ignores a hit',
	kingsoul: 'SOUL slowly fills up'
};

/** When a boss has no list of its own: a solid all-round order. */
export const DEFAULT_PICKS = [
	'strength',
	'quick-slash',
	'shaman-stone',
	'sharp-shadow',
	'dashmaster',
	'longnail',
	'stalwart-shell',
	'grubsong',
	'mark-of-pride',
	'lifeblood-core',
	'heart',
	'spell-twister',
	'quick-focus',
	'soul-catcher',
	'thorns-of-agony',
	'lifeblood-heart',
	'baldur-shell',
	'weaversong',
	'steady-body'
];

export interface BossLoadout {
	/** What the fight is like, in a few words (a spoiler). */
	style: string;
	/** Charm keys, best first. Filled up with DEFAULT_PICKS. */
	picks: string[];
	/** Boss-specific reasons that replace the general role. */
	why?: Record<string, string>;
}

export const LOADOUTS: Record<string, BossLoadout> = {
	'boss-gruz-mother': { style: 'Slow and bulky, charges across the room.', picks: ['strength', 'quick-slash', 'longnail', 'stalwart-shell'] },
	'boss-false-knight': {
		style: 'Heavy mace slams with shockwaves; it falls over after enough damage.',
		picks: ['strength', 'quick-slash', 'shaman-stone', 'stalwart-shell', 'grubsong'],
		why: { strength: 'Hit the exposed body hard while it is down' }
	},
	'boss-hornet-protector': { style: 'Fast duel: dashes, needle throws and a spinning attack.', picks: ['strength', 'quick-slash', 'stalwart-shell', 'grubsong', 'longnail'] },
	'boss-massive-moss-charger': { style: 'Charges along the floor and burrows.', picks: ['strength', 'longnail', 'quick-slash', 'stalwart-shell'] },
	'boss-vengefly-king': {
		style: 'Flies and calls in smaller flying enemies.',
		picks: ['longnail', 'mark-of-pride', 'quick-slash', 'shaman-stone', 'strength', 'weaversong'],
		why: { longnail: 'Reach it in the air', 'mark-of-pride': 'Reach it in the air' }
	},
	'boss-brooding-mawlek': { style: 'Big and slow; spits falling blobs.', picks: ['strength', 'quick-slash', 'shaman-stone', 'stalwart-shell'] },
	'boss-mantis-lords': {
		style: 'Fast, precise duel; later two fight you at once.',
		picks: ['strength', 'quick-slash', 'longnail', 'stalwart-shell', 'dashmaster', 'sharp-shadow', 'grubsong'],
		why: { 'stalwart-shell': 'Breathing room when two attack at once', dashmaster: 'Dodge the dashes and throws' }
	},
	'boss-soul-warrior': { style: 'Teleports and fires homing soul orbs.', picks: ['shaman-stone', 'spell-twister', 'strength', 'quick-slash', 'soul-catcher'] },
	'boss-soul-master': {
		style: 'Teleports, fires orbs, later dives at you from above.',
		picks: ['shaman-stone', 'spell-twister', 'strength', 'quick-slash', 'dashmaster', 'sharp-shadow'],
		why: { dashmaster: 'Get away from the dives' }
	},
	'boss-crystal-guardian': { style: 'Fires a laser; otherwise mostly harmless.', picks: ['strength', 'quick-slash', 'longnail'] },
	'boss-enraged-guardian': { style: 'Many lasers that sweep the room.', picks: ['strength', 'quick-slash', 'shaman-stone', 'dashmaster', 'sharp-shadow'] },
	'boss-dung-defender': { style: 'Burrows, leaps and throws bouncing balls.', picks: ['strength', 'quick-slash', 'longnail', 'shaman-stone', 'dashmaster'] },
	'boss-flukemarm': {
		style: 'Stays put while spawning many small flying flukes.',
		picks: ['shaman-stone', 'spell-twister', 'weaversong', 'glowing-womb', 'longnail', 'mark-of-pride', 'strength'],
		why: { weaversong: 'Weavers keep the flukes busy', 'glowing-womb': 'Hatchlings keep the flukes busy' }
	},
	'boss-broken-vessel': { style: 'Leaps and slashes; releases floating balloons.', picks: ['strength', 'quick-slash', 'shaman-stone', 'dashmaster', 'stalwart-shell'] },
	'boss-nosk': { style: 'Leaps around and drops blobs from the ceiling.', picks: ['strength', 'quick-slash', 'longnail', 'dashmaster', 'sharp-shadow'] },
	'boss-uumuu': {
		style: 'Floats around; electric jellyfish fill the room.',
		picks: ['shaman-stone', 'spell-twister', 'strength', 'quick-slash', 'dashmaster'],
		why: { 'shaman-stone': 'Hit it from a distance between the jellyfish' }
	},
	'boss-watcher-knights': {
		style: 'Several knights, two at a time, with rolls and leaps.',
		picks: ['strength', 'quick-slash', 'shaman-stone', 'spell-twister', 'stalwart-shell', 'thorns-of-agony', 'lifeblood-core'],
		why: { 'shaman-stone': 'Hit both knights at once' }
	},
	'boss-collector': {
		style: 'Throws jars that release other enemies.',
		picks: ['shaman-stone', 'spell-twister', 'strength', 'quick-slash', 'weaversong', 'glowing-womb'],
		why: { 'shaman-stone': 'Clear the released enemies fast' }
	},
	'boss-hornet-sentinel': { style: 'A faster rematch with spikes added.', picks: ['strength', 'quick-slash', 'mark-of-pride', 'dashmaster', 'sharp-shadow', 'stalwart-shell'] },
	'boss-traitor-lord': { style: 'Large mantis: dashes, slams and sends waves.', picks: ['strength', 'quick-slash', 'shaman-stone', 'sharp-shadow', 'dashmaster', 'stalwart-shell'] },
	'boss-hive-knight': { style: 'Big swings, bee swarms and spikes.', picks: ['strength', 'quick-slash', 'mark-of-pride', 'shaman-stone', 'stalwart-shell'] },
	'boss-oblobbles': {
		style: 'Two flying enemies that fire projectiles.',
		picks: ['shaman-stone', 'spell-twister', 'longnail', 'mark-of-pride', 'strength'],
		why: { longnail: 'Reach them in the air', 'mark-of-pride': 'Reach them in the air' }
	},
	'boss-god-tamer': { style: 'A rider and its beast, fought at once.', picks: ['strength', 'quick-slash', 'shaman-stone', 'stalwart-shell'] },
	'boss-zote-colosseum': { style: 'Not a real threat.', picks: ['strength', 'quick-slash'] },
	'boss-pale-lurker': { style: 'Jumps around and throws spiked balls.', picks: ['strength', 'quick-slash', 'shaman-stone', 'dashmaster', 'sharp-shadow'] },
	'boss-failed-champion': { style: 'A harder dream version with falling debris.', picks: ['strength', 'quick-slash', 'shaman-stone', 'stalwart-shell', 'sharp-shadow'] },
	'boss-soul-tyrant': { style: 'A harder dream version, more orbs and dives.', picks: ['shaman-stone', 'spell-twister', 'strength', 'quick-slash', 'sharp-shadow', 'dashmaster'] },
	'boss-lost-kin': { style: 'A harder dream version with more balloons.', picks: ['strength', 'quick-slash', 'shaman-stone', 'dashmaster', 'stalwart-shell'] },
	'boss-white-defender': { style: 'A harder dream version, faster and longer.', picks: ['strength', 'quick-slash', 'longnail', 'shaman-stone', 'dashmaster'] },
	'boss-grey-prince-zote': {
		style: 'Erratic leaps and charges, with small Zotes joining in.',
		picks: ['strength', 'quick-slash', 'longnail', 'mark-of-pride', 'stalwart-shell', 'dashmaster'],
		why: { 'stalwart-shell': 'His hits come in bursts' }
	},
	'boss-hollow-knight': { style: 'Long final fight in several phases.', picks: ['strength', 'quick-slash', 'shaman-stone', 'stalwart-shell', 'lifeblood-core', 'quick-focus'] },
	'boss-radiance': {
		style: 'Bullet-hell in the air; you move between platforms.',
		picks: ['strength', 'quick-slash', 'mark-of-pride', 'longnail', 'shaman-stone', 'dashmaster', 'sharp-shadow', 'quick-focus'],
		why: { 'mark-of-pride': 'Reach it while it hovers', dashmaster: 'Get across the platforms fast' }
	},
	'warrior-gorb': { style: 'Floats and rains spears; stays at a distance.', picks: ['shaman-stone', 'spell-twister', 'strength', 'quick-slash', 'longnail'] },
	'warrior-xero': { style: 'Floats and throws four swords.', picks: ['strength', 'quick-slash', 'longnail', 'mark-of-pride'] },
	'warrior-elder-hu': { style: 'Floats; rings fall from above.', picks: ['strength', 'quick-slash', 'longnail', 'dashmaster'] },
	'warrior-marmu': {
		style: 'Rolls and bounces off you around the room.',
		picks: ['longnail', 'mark-of-pride', 'strength', 'quick-slash', 'steady-body'],
		why: { longnail: 'Hit her before she reaches you', 'steady-body': 'Stay in place while hitting' }
	},
	'warrior-no-eyes': { style: 'Floats and fills the room with ghostly heads.', picks: ['shaman-stone', 'spell-twister', 'strength', 'quick-slash'] },
	'warrior-galien': { style: 'A spinning scythe that grows in number.', picks: ['strength', 'quick-slash', 'shaman-stone', 'dashmaster'] },
	'warrior-markoth': {
		style: 'Hides behind a shield and fires spears from the sides.',
		picks: ['shaman-stone', 'spell-twister', 'dashmaster', 'longnail', 'strength'],
		why: { dashmaster: 'Dodge the spears from both sides' }
	},
	'grimm-troupe-master': { style: 'Fast, flashy duel full of fire.', picks: ['strength', 'quick-slash', 'dashmaster', 'sharp-shadow', 'longnail', 'stalwart-shell'] },
	'grimm-nkg-ritual': {
		style: 'The fastest version of the duel, with no breaks.',
		picks: ['strength', 'quick-slash', 'dashmaster', 'sharp-shadow', 'mark-of-pride', 'stalwart-shell'],
		why: { 'sharp-shadow': 'Dash through him and his fire' }
	}
};
