import type { AchievementDef, AchievementRule, Pack, RunType, SpoilerTier } from './types';
import { JOURNAL_ITEMS } from './items/journal';
import { STAG_ITEMS, MAP_ITEMS } from './items/world';

/**
 * The 63 achievements of Hollow Knight with all content packs (the same list on Steam and as
 * Switch Feats). Names and conditions follow the Steam achievement texts; ids are the Steam API
 * keys in lower case. A rule only suggests that an achievement looks earned: the player always
 * confirms it manually.
 */

const item = (i: string): AchievementRule => ({ kind: 'item', item: i });
const all = (items: string[], level?: number): AchievementRule => ({ kind: 'all', items, level });
const any = (...items: string[]): AchievementRule => ({ kind: 'any', items });
const count = (category: 'charm' | 'mask' | 'vessel' | 'grub' | 'stag', atLeast: number): AchievementRule => ({ kind: 'count', category, atLeast });
const MANUAL: AchievementRule = { kind: 'manual' };

const ANY_ENDING = ['ending-hollow-knight', 'ending-sealed-siblings', 'ending-dream-no-more'];
const REQUIRED_JOURNAL = JOURNAL_ITEMS.filter((j) => j.journal?.required).map((j) => j.id);
const AREA_MAPS = MAP_ITEMS.filter((m) => m.group === 'Area maps').map((m) => m.id);
const ALL_STAGS = STAG_ITEMS.map((s) => s.id);

interface Opts {
	pack?: Pack;
	run?: RunType;
	spoiler?: SpoilerTier;
	missable?: string;
	choice?: string;
	excludes?: string[];
	related?: string[];
}

function a(steamKey: string, name: string, condition: string, group: string, how: string, hint: string, rule: AchievementRule, o: Opts = {}): AchievementDef {
	const related = o.related ?? (rule.kind === 'item' ? [rule.item] : rule.kind === 'any' || rule.kind === 'all' ? rule.items.slice(0, 12) : []);
	return {
		id: steamKey.toLowerCase(),
		steamKey,
		name,
		condition,
		how,
		hint,
		group,
		pack: o.pack ?? 'base',
		rule,
		related,
		run: o.run ?? 'any',
		spoiler: o.spoiler ?? 0,
		missable: o.missable,
		choice: o.choice,
		excludes: o.excludes
	};
}

export const ACHIEVEMENTS: AchievementDef[] = [
	// Playthrough goals
	a('COMPLETION', 'Completion', 'Achieve 100% game completion and finish the game', 'Playthrough', 'Reach at least 100% completion (see the Completion tab), then defeat the Hollow Knight for any ending.', 'Collect almost everything, then finish the story.', { kind: 'completion', percent: 100, ending: true }),
	a('COMPLETIONGG', 'Pure Completion', 'Achieve 112% game completion and finish the game.', 'Playthrough', 'Reach 112% (every content pack source, including Pantheons 1–4), then finish the game again for any ending. Reaching 112% on its own is not enough: an ending must follow.', 'All 112%, then roll the credits.', { kind: 'completion', percent: 112, ending: true }, { pack: 'godmaster' }),
	a('SPEED_COMPLETION', 'Speed Completion', 'Achieve 100% game completion and finish the game in under 20 hours', 'Playthrough', 'Reach 100% and finish the game with the save\'s play time under 20 hours. Plan a route; the in-game clock is what counts.', 'A timed full-completion run.', { kind: 'completion', percent: 100, ending: true }, { run: 'speedrun' }),
	a('SPEEDRUN_1', 'Speedrun 1', 'Complete the game in under 10 hours', 'Playthrough', 'Finish the game with any ending in under 10 hours of play time.', 'Finish quickly.', any(...ANY_ENDING), { run: 'speedrun' }),
	a('SPEEDRUN_2', 'Speedrun 2', 'Complete the game in under 5 hours', 'Playthrough', 'Finish the game with any ending in under 5 hours of play time. Also earns Speedrun 1.', 'Finish very quickly.', any(...ANY_ENDING), { run: 'speedrun' }),
	a('STEELSOUL', 'Steel Soul', 'Finish the game in Steel Soul mode', 'Playthrough', 'Start a Steel Soul save (unlocked after finishing the game once). Death is permanent; finish with any ending. Deaths in dreams and Godhome do not end the save.', 'A save with no second chances.', any(...ANY_ENDING), { run: 'steel-soul' }),
	a('STEELSOUL_COMPLETION', 'Steel Heart', 'Achieve 100% game completion and finish the game in Steel Soul mode', 'Playthrough', 'On a Steel Soul save, reach 100% and finish the game. Steel Soul is earned at the same time if not already.', 'Full completion with permanent death.', { kind: 'completion', percent: 100, ending: true }, { run: 'steel-soul' }),

	// Collection
	a('CHARMED', 'Charmed', 'Acquire your first Charm', 'Collection', 'Pick up or buy any charm.', 'Your first charm.', count('charm', 1)),
	a('ENCHANTED', 'Enchanted', 'Acquire half of Hallownest’s Charms', 'Collection', 'Own 20 different charms (half of the 40 slots).', 'Half of all charms.', count('charm', 20)),
	a('BLESSED', 'Blessed', 'Acquire all Charms and receive Salubra’s blessing', 'Collection', 'Own all 40 charms, then buy Salubra\'s Blessing from Salubra in the Forgotten Crossroads.', 'Every charm, then visit the charm lover.', item('key-salubras-blessing'), { related: ['key-salubras-blessing'] }),
	a('PROTECTED', 'Protected', 'Acquire 4 Mask Shards', 'Collection', 'Collect four Mask Shards (one extra mask).', 'Four shards.', count('mask', 4)),
	a('MASKED', 'Masked', 'Acquire all Mask Shards', 'Collection', 'Collect all 16 Mask Shards.', 'All mask shards.', count('mask', 16)),
	a('SOULFUL', 'Soulful', 'Acquire 3 Vessel Fragments', 'Collection', 'Collect three Vessel Fragments (one Soul Vessel).', 'Three fragments.', count('vessel', 3)),
	a('WORLDSOUL', 'Worldsoul', 'Acquire all Vessel Fragments', 'Collection', 'Collect all 9 Vessel Fragments.', 'All vessel fragments.', count('vessel', 9)),
	a('GRUBFRIEND', 'Grubfriend', 'Rescue half of the imprisoned grubs', 'Collection', 'Free 23 of the 46 Grubs.', 'Half of the grubs.', count('grub', 23)),
	a('METAMORPHOSIS', 'Metamorphosis', 'Rescue all of the imprisoned grubs', 'Collection', 'Free all 46 Grubs and visit the Grubfather.', 'Every grub.', count('grub', 46)),
	a('ATTUNEMENT', 'Attunement', 'Collect 600 Essence', 'Collection', 'Collect 600 Essence with the Dream Nail from Whispering Roots, dream bosses and Warrior Dreams.', 'Gather Essence.', MANUAL, { related: ['dn-dream-nail', 'charm-dream-wielder', 'dn-dreamgate'] }),
	a('AWAKENING', 'Awakening', 'Collect 1800 Essence and awaken the Dream Nail', 'Collection', 'Bring 1800 Essence to the Seer in the Resting Grounds to awaken the Dream Nail.', 'Much more Essence.', item('dn-awoken-dream-nail')),
	a('ASCENSION', 'Ascension', 'Collect 2400 Essence and hear the Seer’s final words', 'Collection', 'Bring 2400 Essence to the Seer and listen to her final words.', 'Even more Essence.', item('dn-seer-ascension'), { spoiler: 1 }),
	a('STAG_STATION_HALF', 'Connection', 'Open half of Hallownest’s Stag Stations', 'Exploration', 'Open half of the Stag Stations by paying at each station\'s toll and ringing the bell.', 'Open stag stations.', count('stag', 5)),
	a('STAG_STATION_ALL', 'Hope', 'Open all of Hallownest’s Stag Stations and discover the Stag Nest', 'Exploration', 'Open every Stag Station, including the Hidden Station in the Ancient Basin and the one in the Distant Village, then ride to the Stag Nest.', 'Every station, and where the stags come from.', all(ALL_STAGS), { spoiler: 1 }),
	a('MAP', 'Cartographer', 'Acquire a map of each area', 'Exploration', 'Buy all 13 area maps from Cornifer or Iselda.', 'Every area map.', all(AREA_MAPS)),
	a('HUNTER_1', 'Keen Hunter', 'Record all of Hallownest’s creatures in the Hunter’s Journal', 'Exploration', 'Encounter (record) every one of the 146 required journal entries. Kill counts do not matter for this one.', 'Record every creature.', all(REQUIRED_JOURNAL, 1), { related: ['key-hunters-journal'] }),
	a('HUNTER_2', 'True Hunter', 'Receive the Hunter’s Mark', 'Exploration', 'Complete the Hunter\'s notes for all 146 required entries, then talk to the Hunter in Greenpath.', 'Complete every hunter note.', item('hj-hunters-mark'), { spoiler: 1 }),

	// Bosses
	a('FK_DEFEAT', 'Falsehood', 'Defeat the False Knight', 'Bosses', 'Defeat the False Knight in the Forgotten Crossroads.', 'An armoured foe in the Crossroads.', item('boss-false-knight')),
	a('HORNET_1', 'Test of Resolve', 'Defeat Hornet in Greenpath', 'Bosses', 'Defeat Hornet at the end of Greenpath.', 'A swift protector in Greenpath.', item('boss-hornet-protector')),
	a('HORNET_2', 'Proof of Resolve', 'Defeat Hornet in Kingdom’s Edge', 'Bosses', 'Defeat Hornet at the Cast-Off Shell in Kingdom\'s Edge.', 'A rematch at the edge of the world.', item('boss-hornet-sentinel'), { spoiler: 1 }),
	a('SOUL_MASTER_DEFEAT', 'Illumination', 'Defeat the Soul Master', 'Bosses', 'Defeat the Soul Master at the top of the Soul Sanctum.', 'The master of the Sanctum.', item('boss-soul-master')),
	a('BROKEN_VESSEL', 'Release', 'Defeat the Broken Vessel', 'Bosses', 'Defeat the Broken Vessel in the Ancient Basin.', 'Something stirs deep in the Basin.', item('boss-broken-vessel'), { spoiler: 1 }),
	a('DUNG_DEFENDER', 'Honour', 'Defeat the Dung Defender', 'Bosses', 'Defeat the Dung Defender in the Royal Waterways.', 'A defender in the Waterways.', item('boss-dung-defender')),
	a('MANTIS_LORDS', 'Respect', 'Defeat the Mantis Lords', 'Bosses', 'Defeat the Mantis Lords below Mantis Village.', 'The leaders of the mantis tribe.', item('boss-mantis-lords')),
	a('COLLECTOR', 'Obsession', 'Defeat the Collector', 'Bosses', 'Open the Tower of Love with the Love Key and defeat the Collector.', 'A tower in the City.', item('boss-collector'), { spoiler: 1 }),
	a('TRAITOR_LORD', 'Execution', 'Defeat the Traitor Lord', 'Bosses', 'Defeat the Traitor Lord in the north-west of Queen\'s Gardens.', 'A traitor in the Gardens.', item('boss-traitor-lord'), { spoiler: 1 }),

	// Dream bosses
	a('DREAM_FK', 'Strength', 'Defeat the Failed Champion', 'Dream bosses', 'Dream Nail the False Knight\'s body in the Forgotten Crossroads and win the fight in the dream.', 'Revisit a fallen foe in a dream.', item('boss-failed-champion'), { spoiler: 1 }),
	a('DREAM_SOUL_MASTER_DEFEAT', 'Mortality', 'Defeat the Soul Tyrant', 'Dream bosses', 'Dream Nail the Soul Master\'s body in the Soul Sanctum and win the fight in the dream.', 'Revisit a fallen foe in a dream.', item('boss-soul-tyrant'), { spoiler: 1 }),
	a('DREAM_BROKEN_VESSEL', 'Peace', 'Defeat the Lost Kin', 'Dream bosses', 'Dream Nail the Broken Vessel\'s body in the Ancient Basin and win the fight in the dream.', 'Revisit a fallen foe in a dream.', item('boss-lost-kin'), { spoiler: 1 }),
	a('WHITE_DEFENDER', 'Memory', 'Defeat White Defender', 'Dream bosses', 'In the Dung Defender\'s hidden room, Dream Nail the sleeping Dung Defender and win the fight in his dream.', 'An honourable foe dreams of the past.', item('boss-white-defender'), { pack: 'hidden-dreams', spoiler: 1 }),
	a('GREY_PRINCE', 'Dark Romance', 'Defeat Grey Prince Zote', 'Dream bosses', 'Rescue Zote twice and defeat him in the Colosseum, rescue Bretta, then Dream Nail Bretta in her house in Dirtmouth and win.', 'Someone in Dirtmouth has a fanciful dream.', item('boss-grey-prince-zote'), { pack: 'hidden-dreams', spoiler: 1, choice: 'zote-fate', excludes: ['neglect'] }),

	// Story and quests
	a('ZOTE', 'Rivalry', 'Defeat Zote in the Colosseum of Fools', 'Quests', 'Free Zote from the Vengefly King in Greenpath and from the spiders in Deepnest, then defeat him in the Colosseum of Fools.', 'Help a boastful knight twice, then face him.', item('boss-zote-colosseum'), { spoiler: 1, choice: 'zote-fate', excludes: ['neglect'] }),
	a('NEGLECT', 'Neglect', 'Leave Zote to die', 'Quests', 'Do not free Zote from the Vengefly King in Greenpath.', 'Sometimes doing nothing is a choice.', item('quest-zote-neglect'), { spoiler: 1, choice: 'zote-fate', excludes: ['zote', 'grey_prince'], missable: 'Exclusive with Rivalry and Dark Romance on the same save.' }),
	a('NAILSMITH_KILL', 'Purity', 'Slay the Nailsmith with the Pure Nail', 'Quests', 'Forge the Pure Nail, then accept the Nailsmith\'s final request.', 'The Nailsmith\'s last wish.', item('quest-nailsmith-purity'), { spoiler: 2, choice: 'nailsmith-fate', excludes: ['nailsmith_spare'] }),
	a('NAILSMITH_SPARE', 'Happy Couple', 'Allow the Nailsmith to find a new calling', 'Quests', 'Forge the Pure Nail and spare the Nailsmith. After learning Great Slash, visit Sheo\'s hut in Greenpath.', 'The Nailsmith may find a new calling.', item('quest-nailsmith-happy-couple'), { spoiler: 2, choice: 'nailsmith-fate', excludes: ['nailsmith_kill'] }),
	a('QUIRREL_EPILOGUE', 'Witness', 'Spend a final moment with Quirrel', 'Quests', 'After destroying Monomon, go to Blue Lake and sit with Quirrel.', 'A wanderer\'s journey ends by a lake.', item('quest-quirrel-witness'), { spoiler: 2 }),
	a('MOURNER', 'Solace', 'Bring peace to the Grey Mourner', 'Quests', 'Deliver the Grey Mourner\'s Delicate Flower to the grave in Queen\'s Gardens without taking damage.', 'A fragile delivery.', item('quest-delicate-flower'), { spoiler: 1 }),
	a('MR_MUSHROOM', 'Passing of the Age', 'Aid the Herald in moving on', 'Quests', 'Find Mister Mushroom at all seven of his appearances, in order, ending in King\'s Pass.', 'A herald waits to be found seven times.', item('quest-mr-mushroom-7'), { pack: 'hidden-dreams', spoiler: 1 }),

	// Dreamers
	a('TEACHER', 'Teacher', 'Destroy Monomon the Teacher', 'Dreamers', 'Defeat Uumuu in the Teacher\'s Archives, then Dream Nail Monomon.', 'A Dreamer sleeps in Fog Canyon.', item('dreamer-monomon'), { spoiler: 1 }),
	a('WATCHER', 'Watcher', 'Destroy Lurien the Watcher', 'Dreamers', 'Climb the Watcher\'s Spire past the Watcher Knights and Dream Nail Lurien.', 'A Dreamer watches over the City.', item('dreamer-lurien'), { spoiler: 1 }),
	a('BEAST', 'Beast', 'Destroy Herrah the Beast', 'Dreamers', 'Enter the Beast\'s Den in the Distant Village, Deepnest, and Dream Nail Herrah.', 'A Dreamer rests in Deepnest.', item('dreamer-herrah'), { spoiler: 1 }),

	// Colosseum
	a('COLOSSEUM_1', 'Warrior', 'Complete the Trial of the Warrior', 'Colosseum', 'Pay 100 Geo and complete the first trial in the Colosseum of Fools.', 'The first trial.', item('colosseum-warrior')),
	a('COLOSSEUM_2', 'Conqueror', 'Complete the Trial of the Conqueror', 'Colosseum', 'Pay 450 Geo and complete the second trial.', 'The second trial.', item('colosseum-conqueror')),
	a('COLOSSEUM_3', 'Fool', 'Complete the Trial of the Fool', 'Colosseum', 'Pay 800 Geo and complete the final trial.', 'The final trial.', item('colosseum-fool')),

	// Grimm Troupe
	a('GRIMM', 'Grand Performance', 'Defeat Troupe Leader Grimm', 'Grimm Troupe', 'Light the Nightmare Lantern, gather six Grimmkin flames and defeat Grimm in his tent in Dirtmouth.', 'A troupe comes to town.', item('grimm-troupe-master'), { pack: 'grimm-troupe', spoiler: 1 }),
	a('NIGHTMARE_GRIMM', 'Ritual', 'Defeat the Nightmare King and complete the Ritual', 'Grimm Troupe', 'After Grimm, gather three Nightmare flames, Dream Nail the sleeping Grimm and defeat the Nightmare King.', 'See the ritual through.', item('grimm-nkg-ritual'), { pack: 'grimm-troupe', spoiler: 2, choice: 'grimm-fate', excludes: ['banishment'] }),
	a('BANISHMENT', 'Banishment', 'Banish the Grimm Troupe from Hallownest', 'Grimm Troupe', 'After Grimm, talk to Brumm in the Distant Village and help him at the Nightmare Lantern.', 'Someone wants the ritual stopped.', item('grimm-banishment'), { pack: 'grimm-troupe', spoiler: 2, choice: 'grimm-fate', excludes: ['nightmare_grimm'] }),

	// Endings
	a('VOID', 'Void', 'Remember the past and unite the Abyss', 'Endings', 'Combine both White Fragments into Kingsoul, then take it to the Birthplace at the bottom of the Abyss to obtain the Void Heart.', 'Something waits at the bottom of the Abyss.', item('charm-void-heart'), { spoiler: 2, missable: 'Do the Hollow Knight ending first: owning the Void Heart replaces that ending on this save.' }),
	a('ENDING_A', 'The Hollow Knight', 'Defeat the Hollow Knight and become the Vessel', 'Endings', 'Destroy all three Dreamers and defeat the Hollow Knight while you do not own the Void Heart.', 'The first ending.', item('ending-hollow-knight'), { spoiler: 2, missable: 'Impossible on this save after obtaining the Void Heart.' }),
	a('ENDING_B', 'Sealed Siblings', 'Defeat the Hollow Knight with Hornet by your side', 'Endings', 'Own the Void Heart and defeat the Hollow Knight without entering its dream.', 'A different ending with help.', item('ending-sealed-siblings'), { spoiler: 2 }),
	a('ENDING_C', 'Dream No More', 'Defeat the Radiance and consume the light', 'Endings', 'Own the Void Heart and the Awoken Dream Nail. Dream Nail the Hollow Knight when Hornet pins it and defeat the Radiance.', 'The true ending.', item('ending-dream-no-more'), { spoiler: 2 }),
	a('ENDINGD', 'Embrace the Void', 'Ascend the Pantheon of Hallownest and take your place at its peak', 'Endings', 'Complete Pantheons 1–4, own the Void Heart and clear the Pantheon of Hallownest.', 'The highest Pantheon.', any('ending-embrace-the-void', 'ending-delicate-flower'), { pack: 'godmaster', spoiler: 2 }),

	// Godhome
	a('PANTHEON1', 'Brotherhood', 'Complete the Pantheon of the Master', 'Godhome', 'Get the Godtuner, unlock and clear the Pantheon of the Master.', 'The first Pantheon.', item('pantheon-1-complete'), { pack: 'godmaster', spoiler: 1 }),
	a('PANTHEON2', 'Inspiration', 'Complete the Pantheon of the Artist', 'Godhome', 'Unlock and clear the Pantheon of the Artist. (Older achievement lists call it the Pantheon of the Painter.)', 'The second Pantheon.', item('pantheon-2-complete'), { pack: 'godmaster', spoiler: 1 }),
	a('PANTHEON3', 'Focus', 'Complete the Pantheon of the Sage', 'Godhome', 'Unlock and clear the Pantheon of the Sage.', 'The third Pantheon.', item('pantheon-3-complete'), { pack: 'godmaster', spoiler: 1 }),
	a('PANTHEON4', 'Soul & Shade', 'Complete the Pantheon of the Knight', 'Godhome', 'After Pantheons 1–3, unlock and clear the Pantheon of the Knight.', 'The fourth Pantheon.', item('pantheon-4-complete'), { pack: 'godmaster', spoiler: 2 })
];
