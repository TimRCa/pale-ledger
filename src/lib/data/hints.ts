import type { ItemDef } from './types';
import { AREA_BY_ID } from './areas';

/**
 * Hints: the middle step of the guide ladder (spoiler-free → hint → full guide).
 *
 * A hint nudges more than the area name does, but less than the full guide: a direction or
 * landmark, the kind of task, or who to talk to, described rather than named. Hints never name
 * the item itself, and avoid naming things you are unlikely to know yet (the full guide does).
 *
 * Items whose data file already has a `hint` keep it. Families of near-identical items
 * (journal entries, statues, bindings, flames, pins) get a hint built from their data.
 */
const HINTS: Record<string, string> = {
	/* ── Nail, Nail Arts, Dream Nail ── */
	'nail-sharpened': 'A smith works in a hut on the western rooftops of the city. He sharpens nails for Geo.',
	'nail-channelled': 'Go back to the same smith with more Geo and a piece of rare pale metal.',
	'nail-coiled': 'The smith again: even more Geo, and two pieces of the pale metal this time.',
	'nail-pure': "The smith's finest work. It takes a lot of Geo and three more pieces of the pale metal.",
	'art-cyclone-slash': 'An old master lives in a hut on the east side of the cliffs. He teaches for free.',
	'art-great-slash': 'A master lives at the far western end of this area. The way there is long and thorny.',
	'art-dash-slash': 'A reclusive master has a hut in the south-east of the ashen edge. He wants Geo.',
	'dn-glade-of-hope': 'Bring a little Essence, a couple of hundred, to the moth who gave you the Dream Nail.',
	'dn-dreamgate': 'Keep collecting Essence. The moth has another gift at just under a thousand.',
	'dn-awoken-dream-nail': 'The moth has something special for a large amount of Essence, close to two thousand.',
	'dn-seer-ascension': "The moth's very last reward. It takes more Essence than any other.",

	/* ── Charms ── */
	'charm-gathering-swarm': 'Sold in town by a shopkeeper. First you have to find him, lost in the Crossroads.',
	'charm-wayward-compass': 'Sold at the map shop in town.',
	'charm-grubsong': 'A grateful father rewards you once you have freed ten of his children.',
	'charm-stalwart-shell': "One of the cheaper charms in the town's general shop.",
	'charm-baldur-shell': 'Something curled up blocks the cave between the green land and the foot of the cliffs. Ranged attacks help.',
	'charm-fury-of-the-fallen': 'Right at the very start of your journey, past some spikes on a higher path.',
	'charm-quick-focus': 'Sold by the charm seller in the east of the Crossroads. One of her pricier ones.',
	'charm-lifeblood-heart': 'Sold by the charm seller in the east of the Crossroads.',
	'charm-lifeblood-core': 'Deep in the dark, a blue door opens only for someone carrying a lot of blue masks.',
	'charm-defenders-crest': 'The reward for beating a proud knight in his arena in the sewers.',
	'charm-flukenest': 'Something breeds below the sewer floor. Find a way to break down into its chamber.',
	'charm-thorns-of-agony': 'At the end of a thorny maze in the middle of the green land. You need to be able to dash.',
	'charm-mark-of-pride': 'Prove yourself to the leaders of the mantis tribe.',
	'charm-steady-body': 'The cheapest charm at the charm seller in the east of the Crossroads.',
	'charm-heavy-blow': 'Sold in town once the shopkeeper has his lost key back.',
	'charm-sharp-shadow': 'Deep in Deepnest near a warm spring, a black barrier lets only shadows through.',
	'charm-spore-shroom': 'In the far west of the fungal caves, near the way to the gardens. Watch out for acid.',
	'charm-longnail': 'Sold by the charm seller in the east of the Crossroads.',
	'charm-shaman-stone': 'Sold by the charm seller in the east of the Crossroads.',
	'charm-soul-catcher': 'Go back to the mound where you learned your first spell. A wall high up gives way.',
	'charm-soul-eater': 'Crypts lie below the resting place, under a weak floor near the stag station. You need to dive.',
	'charm-glowing-womb': 'In the east of the Crossroads a gap needs a long dash. A small arena waits beyond it.',
	'charm-fragile-heart': 'A strange merchant in the north-east of the fungal caves sells fragile charms.',
	'charm-fragile-greed': 'Another fragile charm from the merchant in the north-east of the fungal caves.',
	'charm-fragile-strength': 'The most expensive fragile charm from the merchant in the north-east of the fungal caves.',
	'charm-nailmasters-glory': 'Learn the techniques of all three nail masters, then talk to someone in town who knew them.',
	'charm-jonis-blessing': 'A quiet resting place high in the cliffs, through a dark passage. Bring light.',
	'charm-shape-of-unn': 'Across an acid lake in the south-west of the green land. You must be able to swim in acid.',
	'charm-hiveblood': "The hive's protector guards it, in the east of the hive.",
	'charm-dream-wielder': 'The moth gives it for a few hundred Essence.',
	'charm-dashmaster': 'A huge bug statue in the south of the fungal caves hides something underneath.',
	'charm-quick-slash': "By a nail master's hut at the ashen edge, the floor next to a training dummy can be broken.",
	'charm-spell-twister': "Hidden high up in the sanctum of soul scholars, above its master's chamber.",
	'charm-deep-focus': 'A hidden crystal cave in the lower mines, below the map maker. It takes a long crystal dash.',
	'charm-grubberflys-elegy': "The grateful father's final reward, once every one of his children is free.",
	'charm-white-fragment-queen': 'Past a dangerous lord in the far west of the gardens, someone royal is waiting.',
	'charm-white-fragment-king': 'At the very top of a palace kept alive in a dream, beside the throne.',
	'charm-kingsoul': 'Bring two white halves together.',
	'charm-void-heart': 'Wear the united white charm and go back to where it all began, at the very bottom of the dark.',
	'charm-sprintmaster': 'Sold in town once the shopkeeper has his lost key back.',
	'charm-dreamshield': "Near the moth's home in the resting place, a shrine waits past some dreamlike platforming.",
	'charm-weaversong': 'In a dark, abandoned den in the west of Deepnest. Bring light.',
	'charm-grimmchild': 'Light a strange lantern hidden in the cliffs, then visit the guests who arrive in town.',
	'charm-carefree-melody': 'Drive the troupe away instead of finishing their ritual, then talk to the one who stays behind.',
	'charm-unbreakable-heart': 'While the troupe is in town, a hungry dancer will mend a fragile charm for a lot of Geo.',
	'charm-unbreakable-greed': 'While the troupe is in town, a hungry dancer will mend a fragile charm for a lot of Geo.',
	'charm-unbreakable-strength': 'While the troupe is in town, a hungry dancer will mend a fragile charm for a lot of Geo.',

	/* ── Bosses ── */
	'boss-gruz-mother': 'Asleep in a chamber in the east of the Crossroads, on the way to the shops there.',
	'boss-false-knight': 'A heavy, armoured figure lurks in the middle of the Crossroads.',
	'boss-hornet-protector': 'A quick, needle-wielding guardian waits in the middle of the green land.',
	'boss-massive-moss-charger': 'A long corridor in the south-east of the green land, near the way into the fog.',
	'boss-vengefly-king': 'In the north-west of the green land, a big flying beast is bullying someone.',
	'boss-brooding-mawlek': 'A hidden cavern high up in the far west of the Crossroads. You need to climb walls.',
	'boss-mantis-lords': 'Their thrones are at the bottom of the mantis village. Earn their respect.',
	'boss-soul-warrior': 'A warrior full of soul defends the sanctum of soul scholars in the city.',
	'boss-soul-master': 'At the very top of the sanctum in the west of the city.',
	'boss-crystal-guardian': 'Something is sitting on the bench in the middle of the mines.',
	'boss-enraged-guardian': "The mines' bench-sitter comes back stronger, a little higher up. You need good jumping.",
	'boss-dung-defender': 'His arena is in the east of the sewers.',
	'boss-flukemarm': 'Something breeds below the sewer floor. Break through to reach it.',
	'boss-broken-vessel': 'West of the fountain in the ancient basin.',
	'boss-nosk': 'A hidden lair in the east of Deepnest, west of the warm spring. Not everything there is what it seems.',
	'boss-uumuu': 'Inside the archives in the fog. Your nail alone will not crack its shell; a friend or explosions help.',
	'boss-watcher-knights': "Near the top of the city's tallest spire, a group of guards stands watch.",
	'boss-collector': 'At the top of a locked tower in the east of the city. The door needs a special key.',
	'boss-hornet-sentinel': 'At the far eastern end of the ashen edge, an old acquaintance blocks the way.',
	'boss-traitor-lord': 'In the west of the gardens, behind a black barrier.',
	'boss-hive-knight': 'A chamber high up in the east of the hive. You need to climb.',
	'boss-oblobbles': 'The last wave of the second arena trial.',
	'boss-god-tamer': 'The last fight of the third arena trial.',
	'boss-zote-colosseum': 'Rescue a certain boastful knight twice. He turns up again as an opponent in the arena.',
	'boss-pale-lurker': 'Someone hides above the arena stands. Break your way in from the bench room.',
	'boss-failed-champion': 'The first armoured foe you beat in the Crossroads still dreams. Use the Dream Nail on what remains.',
	'boss-soul-tyrant': "The sanctum's master still dreams in his chamber. Use the Dream Nail on what remains.",
	'boss-lost-kin': 'The fallen vessel in the basin still dreams. Use the Dream Nail on what remains.',
	'boss-white-defender': "The sewer knight sleeps in a hidden chamber under the room next to his arena. Visit his dreams.",
	'boss-grey-prince-zote': 'After the boastful knight loses in the arena, someone in town dreams about him. Visit her dreams.',
	'boss-hollow-knight': 'Once all the seals are broken, the temple near the Crossroads entrance opens.',
	'boss-radiance': 'In the temple fight, wait for a helping hand to hold your foe, then strike with the strongest Dream Nail.',

	/* ── Warrior Dreams ── */
	'warrior-gorb': 'A grave in the north-east of the cliffs. Use the Dream Nail on it.',
	'warrior-xero': 'A lonely grave in the west of the resting place. Use the Dream Nail on it.',
	'warrior-elder-hu': "A grave in the north-east of the fungal caves, past the acid near the merchant's shop.",
	'warrior-marmu': "A sealed alcove west of the gardens' stag station.",
	'warrior-no-eyes': 'At the end of a pitch-dark sanctuary in the east of the green land. Bring light.',
	'warrior-galien': 'A hidden chamber in central Deepnest, below the wrecked tram line.',
	'warrior-markoth': 'In the east of the ashen edge, above an empty shell, behind a black barrier.',

	/* ── Mask Shards ── */
	'mask-sly-1': 'The town shopkeeper sells one once you have found him.',
	'mask-sly-2': "The shopkeeper's second shard, at a higher price.",
	'mask-sly-3': 'Return the shopkeeper his lost key and another shard appears in his stock.',
	'mask-sly-4': "The shopkeeper's most expensive shard, once he has his lost key back.",
	'mask-seer': 'The moth gives one for about fifteen hundred Essence.',
	'mask-grubfather': 'A grateful father gives one after only five of his children are free.',
	'mask-brooding-mawlek': 'Guarded by a big beast in a hidden cavern in the far west of the Crossroads.',
	'mask-crossroads-goam': 'Below the Crossroads hot spring, a tunnel where worms burst out of the walls.',
	'mask-bretta': 'Rescue someone trapped in the fungal caves. Once she is back in town, look around her house.',
	'mask-queens-station': 'At the top of the station area in the west of the fungal caves, past moss creatures that explode.',
	'mask-waterways': 'In the north-west of the sewers. Follow the water left, not far from the entrance.',
	'mask-stone-sanctuary': 'Inside the dark sanctuary in the east of the green land. Bring light.',
	'mask-enraged-guardian': "Beat the mines' bench-sitter a second time, higher up.",
	'mask-deepnest': 'On the fungal side of Deepnest, near the mantis village. It takes a double jump to climb there.',
	'mask-hive': "A cracked wall in the hive is too tough for your nail. Let one of the hive's big guards break it.",
	'mask-grey-mourner': 'A mourner in the resting place has a fragile request. Do not get hit on the way.',

	/* ── Vessel Fragments ── */
	'vessel-sly-1': 'The town shopkeeper sells one.',
	'vessel-sly-2': 'Another one from the shopkeeper, once his lost key is back.',
	'vessel-seer': 'The moth gives one for several hundred Essence.',
	'vessel-greenpath': 'In the south-west of the green land near a whispering root. Climb the ledges with wall jumps.',
	'vessel-crossroads': 'Switch on the big lift between the city and the Crossroads, then look beside the shaft.',
	'vessel-city': 'In the east of the city, climb the rooms above the stag station.',
	'vessel-deepnest': 'Above the working tram in Deepnest. Ride the burrowing worms.',
	'vessel-stag-nest': 'Open every stag station. The stag will then carry you somewhere new.',
	'vessel-basin-fountain': 'The fountain in the ancient basin rewards generous donations.',

	/* ── Pale Ore ── */
	'ore-basin': 'In the ancient basin, break down through a floor west of the tram and follow the path past a wandering warrior.',
	'ore-seer': 'A small Essence reward from the moth, a few hundred.',
	'ore-crystal-peak': 'At the summit of the tallest crystal peak, in the north-east of the mines. You need a double jump.',
	'ore-nosk': 'In a hidden lair in Deepnest, after an unsettling fight.',
	'ore-grubfather': "The grateful father's reward once about thirty of his children are free.",
	'ore-colosseum': 'The reward for the second arena trial.',

	/* ── Charm Notches ── */
	'notch-salubra-1': 'The charm seller in the east of the Crossroads rewards collectors. Own a handful of charms.',
	'notch-salubra-2': 'The charm seller again, once you own about ten charms.',
	'notch-salubra-3': 'The charm seller again, once you own close to twenty charms.',
	'notch-salubra-4': 'The charm seller again, once you own about two dozen charms.',
	'notch-shrumal-ogres': 'In the north of the fungal caves, two big mushroom brutes guard it.',
	'notch-fog-canyon': "A hidden spot north-east of the map maker's place in the fog. Careful with the exploding eggs.",
	'notch-colosseum': 'The reward for the first arena trial.',
	'notch-grimm': "Part of the troupe master's ritual. Go back to his tent after gathering flames.",

	/* ── Whispering Roots ── */
	'root-crossroads': 'Near the top of the Crossroads, not far below the town well.',
	'root-ancestral-mound': "Inside the shaman's mound, above where he sits.",
	'root-greenpath': 'In the south-west of the green land, in the room leading towards the gardens.',
	'root-howling-cliffs': "In the big open part of the cliffs, down and to the left of the map maker's spot.",
	'root-fungal-mantis': 'In the room above the way into the mantis village.',
	'root-fungal-fog': "In the north-west of the fungal caves, towards the fog, left of the merchant's shop.",
	'root-city': 'In the north-west of the city, below a stag station.',
	'root-waterways': 'In a broken lift shaft that drops from the sewers towards the ancient basin.',
	'root-crystal-peak': 'At the foot of the tallest peak, in the north-east of the mines.',
	'root-resting-grounds': "In the main room of the resting place, to the right of the moth's home.",
	'root-spirits-glade': 'Inside a glade that the moth opens for you.',
	'root-queens-gardens': 'In the north-east of the gardens, below the eastern bench.',
	'root-deepnest': 'In the pitch-dark west of Deepnest, near a sealed den door. Bring light.',
	'root-kingdoms-edge': 'Out in the falling ash in the west of the edge, near a tall tower.',
	'root-hive': "In the middle of the hive, right of its bench.",

	/* ── Stag Stations, trams and lifts ── */
	'stag-dirtmouth': 'The door is locked from the outside. Arrive by stag from somewhere else.',
	'stag-crossroads': 'In the east of the Crossroads. Bring a little Geo.',
	'stag-greenpath': "In the middle of the green land, below a guardian's arena.",
	'stag-queens-station': 'A station in the west of the fungal caves, near the fog.',
	'stag-city-storerooms': 'In the north-west of the city.',
	'stag-kings-station': 'In the far east of the city.',
	'stag-resting-grounds': "Close to the moth's home. Opening it costs nothing.",
	'stag-queens-gardens': 'In the middle of the gardens, near a small grave.',
	'stag-distant-village': 'In a village in the west of Deepnest.',
	'stag-hidden-station': 'In the east of the ancient basin, near grand pale grounds.',
	'stag-nest': 'Open every other station. The stag then offers one last ride.',
	'tram-crossroads': 'In the south-east of the Crossroads. Riding needs a pass.',
	'tram-resting-grounds': 'At the south-west edge of the resting place.',
	'tram-deepnest': 'Where the tram line passes through Deepnest, on the side nearest the basin.',
	'tram-ancient-basin': 'In the north of the ancient basin.',
	'tram-basin-east': 'In the eastern tunnel, below the way up to the ashen edge.',
	'lift-city-crossroads': 'It can only be switched on from the city side, in the north-west.',
	'lift-city-resting-grounds': 'A lift in the east of the city leads up.',
	'lift-watchers-spire': "Inside the city's tallest spire.",

	/* ── Keys and key items ── */
	'key-simple-key-sly': 'The town shopkeeper sells one, at a steep price.',
	'key-simple-key-city': 'In the city below a stag station, guarded by a few sentries.',
	'key-simple-key-basin': "In the south-west of the basin, below a fallen vessel's arena, on a guarded ledge.",
	'key-simple-key-lurker': 'Someone hiding above the arena carries one.',
	'key-shopkeepers-key': "In the mines, near the bench-sitter's room. Its owner runs a shop in town.",
	'key-elegant-key': 'The town shopkeeper sells it once he has his lost key back.',
	'key-love-key': 'In the south-east of the gardens near the fungal side, past some acid.',
	'key-city-crest': 'Carried by the armoured foe in the middle of the Crossroads.',
	'key-lumafly-lantern': 'The town shopkeeper sells a source of light, at a high price.',
	'key-tram-pass': 'In a wrecked tram car in the north of Deepnest.',
	'key-godtuner': 'A pit of junk lies below the sewer bench. Something golden in it needs a simple key.',
	'key-hunters-journal': 'A hunter lives in a hut in the east of the green land.',
	'key-salubras-blessing': "The charm seller's last offer, for someone who owns every charm.",
	'key-world-sense': 'Once the temple opens, read what is beside the bench inside.',

	/* ── Geo chests ── */
	'chest-false-knight': 'Appears where you beat the armoured foe in the Crossroads.',
	'chest-baldur-shell': 'In the cave between the green land and the cliffs.',
	'chest-peak-crushers': 'A room in the mines where machines crush everything in their path.',
	'chest-soul-master': "Below the sanctum master's chamber.",
	'chest-resting-crypts': 'In the crypts under the resting place.',
	'chest-greenpath-root': 'In the room in the south-west of the green land with a whispering root.',
	'chest-mantis-lords': 'The mantis leaders keep a treasury.',
	'chest-watcher-knights': 'Appears after the guards at the top of the tall spire fall.',
	'chest-weavers-den': 'A secret room in the dark weavers\' den.',

	/* ── NPC quests ── */
	'quest-rescue-bretta': 'Someone is trapped in a small room in the south of the fungal caves, near a huge bug statue.',
	'quest-zote-rescue-greenpath': 'In the north-west of the green land, someone needs saving from a big flying beast.',
	'quest-zote-rescue-deepnest': 'The boastful knight gets himself caught again, this time in webs deep below.',
	'quest-zote-neglect': 'Not helping is a choice too. Leave a certain boastful knight to his fate.',
	'quest-nailsmith-purity': "After the smith's finest work he asks a grim favour. Grant it.",
	'quest-nailsmith-happy-couple': "After the smith's finest work, refuse his request. Later, visit a nail master in the green land.",
	'quest-delicate-flower': 'A mourner in the resting place asks you to carry something fragile to a grave in the gardens. Take no damage.',
	'quest-flower-elderbug': 'Take another fragile flower from the grave to the old bug who first greeted you in town.',
	'quest-flower-oro': 'Take another fragile flower to a grumpy nail master at the ashen edge.',
	'quest-flower-white-lady': 'Take another fragile flower to the royal figure in the far west of the gardens.',
	'quest-flower-emilitia': 'Take another fragile flower to a haughty noble lady in the city.',
	'quest-flower-godseeker': 'Take another fragile flower to the one who seeks gods.',
	'quest-quirrel-witness': "After the teacher's seal is broken, a friend waits by a quiet lake.",
	'quest-mr-mushroom-1': "A strange mushroom creature first shows up near the map maker's spot in the fungal caves.",
	'quest-mr-mushroom-2': 'Next, look for the mushroom creature near the way to a hidden grove at the ashen edge.',
	'quest-mr-mushroom-3': "Then deep in Deepnest, near a warrior's grave.",
	'quest-mr-mushroom-4': "Then on the cliffs, near a nail master's hut.",
	'quest-mr-mushroom-5': "Then in the ancient basin, near a fallen vessel's arena.",
	'quest-mr-mushroom-6': 'Then in the fog, near an overgrown mound.',
	'quest-mr-mushroom-7': 'Finally, back where your journey began.',
	'quest-millibelle-account': 'A banker by the station near the fog will look after your Geo, for a fee.',
	'quest-millibelle-reclaim': 'The banker vanished with your Geo. Look for her relaxing behind a locked door in the city.',
	'quest-mask-maker-unmasked': 'Find a mask maker in the north-west of Deepnest and do something rude next to him.',
	'quest-leg-eater-something-nice': 'The merchant in the fungal caves offers to show you "something nice", for a price.',

	/* ── Colosseum of Fools ── */
	'colosseum-warrior': 'Climb the western chasm of the ashen edge to an arena. The first trial is cheap.',
	'colosseum-conqueror': 'The second, pricier trial. Good mobility helps when the floor disappears.',
	'colosseum-fool': 'The last trial. Bring your strongest spells, your best nail and many masks.',

	/* ── Grimm Troupe ── */
	'grimm-lantern': 'Something strange is hidden behind walls in the cliffs. Wake it with dreams.',
	'grimm-troupe-master': 'Bring the flames back to the troupe master and he will challenge you. Respect the bow.',
	'grimm-nkg-ritual': 'With the strongest flames gathered, the troupe master sleeps. Visit his dreams.',
	'grimm-banishment': 'A sad musician in a village in Deepnest wants the ritual to end. Meet him at the lantern.',

	/* ── Endings ── */
	'ending-hollow-knight': 'Open the temple and win the fight inside before the white charm has changed.',
	'ending-sealed-siblings': 'Win the temple fight carrying the charm of the void, but let the chance to dream pass.',
	'ending-dream-no-more': 'Carry the charm of the void and the strongest Dream Nail into the temple. When your foe is held, dream.',
	'ending-embrace-the-void': 'Conquer the fifth and greatest Pantheon.',
	'ending-delicate-flower': 'Give the god seeker a fragile flower, then conquer the greatest Pantheon again.',

	/* ── White Palace ── */
	'palace-entered': 'In the pale grounds east of the basin, statues dream of a palace. Use the strongest Dream Nail.',
	'palace-workshop': "Somewhere in the palace a secret room holds its king's work.",
	'palace-white-lady-room': "A breakable floor in the palace leads to a queen's old room.",
	'palace-throne-tablet': 'Break a wall next to the throne.',
	'palace-pop-entrance': 'In the palace, break a wall above the lift area.',
	'palace-path-of-pain': 'A hidden, punishing path in the palace. Saw blades everywhere, but shadows pass through them.',

	/* ── Secrets and world changes ── */
	'world-jiji-door': 'A locked door at the far east edge of town. It needs a simple key.',
	'world-pleasure-house': 'A locked door in the east of the city. It needs a simple key.',
	'world-waterways-manhole': "A locked manhole in the city, below a relic collector's shop.",
	'world-city-gate': 'A gate on the city side of the fungal caves. It recognises a royal crest.',
	'world-elegant-door': "A fine door in the sanctum's side wing wants a fine key.",
	'world-love-door': 'A tower in the far east of the city. Its door needs a special key.',
	'world-abyss-gate': 'A sealed gate at the bottom of the ancient basin. It answers to a royal mark.',
	'world-lifeblood-door': 'A blue door in the dark opens only for someone overflowing with blue masks.',
	'world-sanctum-shortcut': "Near the map maker's lift in the city, a wall to the left is weak.",
	'world-waterways-gate': 'Hit a lever near the spot where the map maker hums in the sewers.',
	'world-watcher-chandelier': "Something hangs from a chain in the spire's guard room. Hit it from above.",
	'world-mantis-floor-lever': 'A lever next to where you found the wall-climbing claw.',
	'world-acid-drained': 'After beating the sewer knight, hit a lever beyond his arena.',
	'world-deepnest-bridge': 'A weak bridge in the far west of the fungal caves. Just walk on it.',
	'world-gossiping-bugs': 'Some bugs near the Crossroads hot spring love to chat. You need to climb walls to reach them.',
	'world-stag-egg': "Climb to the top of the stag's nest and look at what is there.",
	'world-dung-secret-room': "After beating the sewer knight, the floor beside his arena can be broken.",
	'world-grimm-tent-secret': "While the troupe is in town, a wall in their tent is weak.",
	'world-tower-of-love-secret': "At the top of the collector's tower, near a map, a wall is hollow.",
	'world-weavers-den-secret-1': "The dark weavers' den has walls that break. Find the first one.",
	'world-weavers-den-secret-2': "The dark weavers' den has walls that break. Find the second one.",
	'world-colosseum-hot-spring': "A wall to the right of the arena's bench is weak.",
	'world-pale-lurker-retreat': "Above the arena's bench room, a wall is weak.",

	/* ── Pantheons and Godhome ── */
	'pantheon-1-complete': 'The first door in Godhome opens once you have beaten its early bosses in the world. Clear it in one run.',
	'pantheon-2-complete': 'The second door opens once you have beaten a set of mid-game bosses in the world. Clear it in one run.',
	'pantheon-3-complete': 'The third door opens after a set of tougher bosses in the world. Clear it in one run.',
	'pantheon-4-complete': 'The fourth door needs the first three cleared and a few late, hidden bosses beaten. Clear it in one run.',
	'pantheon-5-complete': 'The final door needs the first four cleared and a charm born of the void.',
	'godhome-lifeblood-door': 'A door in Godhome opens after you have cleared enough Pantheon restrictions, eight in all.',
	'godhome-land-of-storms': 'Clear every restriction on every Pantheon.',
	'godhome-intruder': 'In the upper right of the Hall of Gods, a wall is weak.',
	'godhome-eternal-ordeal': 'Find a hidden statue in the Hall of Gods and survive as long as you can.',

	/* ── Hunter's Journal: entries that are not plain kills ── */
	'hj-goam': 'These worms cannot be killed. A fossilised one lies under a floor near the Crossroads exit to the fungal caves.',
	'hj-lifeseed': 'They hide inside blue cocoons around the kingdom. Be quick when one breaks.',
	'hj-charged-lumafly': 'They cannot be killed. One sits in a tank inside the archives in the fog.',
	'hj-garpede': 'They cannot be killed. A dead one lies hidden near the bottom of Deepnest, south-east of the warm spring.',
	'hj-zote': 'Beat the boastful knight in the arena after rescuing him twice.',
	'hj-grimmkin-novice': "They appear once you carry the troupe's child, in a few far-apart places. Your map shows their flames.",
	'hj-grimmkin-master': 'They appear in the second part of the troupe\'s ritual, in a few far-apart places. Your map shows their flames.',
	'hj-grimmkin-nightmare': "They appear in the last part of the troupe's ritual, in a few far-apart places. Your map shows their flames.",
	'hj-nailmasters-oro-mato': 'The last foe of the first Pantheon.',
	'hj-paintmaster-sheo': 'The last foe of the second Pantheon.',
	'hj-great-nailsage-sly': 'The last foe of the third Pantheon.',
	'hj-pure-vessel': 'The last foe of the fourth Pantheon.',
	'hj-void-tendrils': 'They cannot be killed. A secret area right of the lighthouse in the dark, behind a black barrier.',
	'hj-shade': 'It turns up after you die. You need the journal first.',
	'hj-hunters-mark': 'Complete every required journal entry, then visit the hunter.',
	'hj-seal-of-binding': 'At the end of the most punishing path in the palace.',
	'hj-void-idol-1': 'Beat every statue in the Hall of Gods on the first difficulty.',
	'hj-void-idol-2': 'Beat every statue in the Hall of Gods on the second difficulty.',
	'hj-void-idol-3': 'Beat every statue in the Hall of Gods on the hardest difficulty.',
	'hj-weathered-mask': 'In a stormy land you can only reach by clearing every Pantheon restriction.',

	/* ── Grubs ── */
	'grub-crossroads-acid': 'Across a pool of acid in the west of the Crossroads.',
	'grub-crossroads-center': 'Near the tall shaft below the well, across a gap too wide to jump.',
	'grub-crossroads-stag': 'Behind a weak wall near the Crossroads stag station.',
	'grub-crossroads-spikes': "A dead-end spike room near the charm seller's shop.",
	'grub-crossroads-guarded': 'A guarded dead end in the far north-east, towards the mines.',
	'grub-greenpath-cornifer': "Above the map maker's spot in the green land.",
	'grub-greenpath-hunter': "Near the hunter's hut, across some acid.",
	'grub-greenpath-mmc': 'In a large room with an acid lake in the south of the green land.',
	'grub-greenpath-stag': "Above the green land's stag station, behind a mossy knight.",
	'grub-cliffs': 'In the cave linking the cliffs to the green land. You need to climb walls.',
	'grub-fungal-bouncy': "At the end of a bouncy mushroom section near the map maker's spot.",
	'grub-fungal-spore-shroom': 'At the far west edge of the fungal caves, through a tunnel of little fungi.',
	'grub-fog-canyon': 'Outside the archives in the fog, a hidden passage needs a long dash.',
	'grub-city-sanctum-entrance': 'Just below the sanctum entrance in the west of the city.',
	'grub-city-soul-sanctum': "Inside the sanctum, below breakable floors near its master's chamber.",
	'grub-city-guarded': 'Inside a house on the eastern city street, guarded by a big sentry.',
	'grub-city-kings-station': 'In the tunnel leading from the eastern stag station towards the ashen edge.',
	'grub-city-watchers-spire': "In the city's tall spire, below its guards.",
	'grub-collector-1': 'Kept at the top of a tower in the east of the city. Beat its owner first.',
	'grub-collector-2': 'Kept at the top of a tower in the east of the city. Beat its owner first.',
	'grub-collector-3': 'Kept at the top of a tower in the east of the city. Beat its owner first.',
	'grub-peak-mimic': "Below the mines' exit to town. Not every jar is what it seems.",
	'grub-peak-below-chest': 'Below a room with a treasure chest in the mines. Drop in from above.',
	'grub-peak-spikes': "Past spikes and conveyor belts, just above the mines' first room.",
	'grub-peak-crushers': "Behind a row of crushing machines, west of the mines' tall central shaft.",
	'grub-peak-crystal-heart': 'In the long eastern room of the mines, near a dead mining machine.',
	'grub-peak-crown': 'In a spiky nook partway up the tallest peak.',
	'grub-peak-mound': 'Inside the crystal mound, under a breakable floor.',
	'grub-resting-grounds': 'In the crypts under the resting place. You need to dive.',
	'grub-waterways-main': 'Behind a weak wall near the sewer bench.',
	'grub-waterways-ismas-grove': 'In the grove off the sewers. Swim down through the acid pool.',
	'grub-waterways-east': 'In a narrow shaft between the east sewers and the ashen edge. Come from the ashen side.',
	'grub-edge-oro': "In the tunnels under a nail master's hut at the ashen edge.",
	'grub-edge-camp': 'Behind a weak wall below the camp bench at the ashen edge.',
	'grub-gardens-stag': "Hidden behind leaves near the gardens' stag station.",
	'grub-gardens-marmu': "Above the gardens' stag station, along narrow thorny paths.",
	'grub-gardens-top': 'In the top-left of the gardens, at the end of a thorny climb.',
	'grub-deepnest-mimic': 'Behind a weak wall in upper Deepnest, a room full of jars. Only one is real.',
	'grub-deepnest-nosk': 'West of the warm spring in Deepnest, a passage that needs a long dash.',
	'grub-deepnest-spikes': 'High above the spikes just west of the warm spring in Deepnest.',
	'grub-deepnest-dark': 'In a pitch-dark room in the west of Deepnest. Drop in from above.',
	'grub-deepnest-beasts-den': 'Deep inside the den of beasts, below breakable floors.',
	'grub-basin-wings': "High up in a fallen vessel's arena in the basin. You need a double jump.",
	'grub-basin-dive': "Below the basin's tram station, under a breakable floor.",
	'grub-hive-external': 'A sealed hive chamber below the ashen edge. Dive, then swim through acid.',
	'grub-hive-internal': "At the very top of the big room before the hive's protector.",

	/* ── Maps and pins ── */
	'map-forgotten-crossroads': 'Follow the humming and the paper trail in the west, below a mound. Or buy it in town later.',
	'map-greenpath': 'Follow the humming and the paper trail just inside the entrance from the Crossroads. Or buy it in town later.',
	'map-fungal-wastes': 'Follow the humming and the paper trail in a tall room near the stag station. Or buy it in town later.',
	'map-howling-cliffs': 'Follow the humming and the paper trail in the big open west of the cliffs. Or buy it in town later.',
	'map-city-of-tears': 'Follow the humming and the paper trail to a bench near the sanctum. Or buy it in town later.',
	'map-crystal-peak': 'Follow the humming and the paper trail near the central bench of the mines. Or buy it in town later.',
	'map-royal-waterways': 'Follow the humming and the paper trail towards the exit to the fungal caves. Or buy it in town later.',
	'map-resting-grounds': 'Only sold at the map shop in town.',
	'map-ancient-basin': 'Follow the humming and the paper trail in the east, below the tram and the fountain. Or buy it in town later.',
	'map-kingdoms-edge': 'Follow the humming and the paper trail just past the entrance from the city. Or buy it in town later.',
	'map-fog-canyon': 'Follow the humming and the paper trail in the north-east, above the archives. Or buy it in town later.',
	'map-queens-gardens': 'Follow the humming and the paper trail in the north, below the way in from the fog. Or buy it in town later.',
	'map-deepnest': 'Follow the humming and the paper trail near the ways in from the fungal caves. Or buy it in town later.',
	'map-quill': 'Sold at the map shop in town.',
	'pin-collectors-map': "Found at the top of the tower in the east of the city, after beating its owner.",
	'pin-dreamers': 'Look closely at a shrine near the dream altar in the resting place.',
	'pin-black-egg': 'Look closely at the memorial fountain in the middle of the city.',

	/* ── Benches ── */
	'bench-dirtmouth': 'In the middle of town.',
	'bench-cliffs-mato': "In front of a nail master's hut on the cliffs.",
	'bench-crossroads-ancestral-mound': "Inside the shaman's mound.",
	'bench-crossroads-hot-spring': 'By the warm water in the middle of the Crossroads.',
	'bench-crossroads-stag': 'Next to the stag station.',
	'bench-black-egg-temple': 'Inside the temple near the Crossroads entrance.',
	'bench-crossroads-salubra': "Next to the charm seller's shop in the east.",
	'bench-greenpath-entry': 'Right by the door from the Crossroads. A toll machine wants Geo.',
	'bench-greenpath-central': 'Halfway up the central shaft of the green land.',
	'bench-greenpath-lake-of-unn': 'On a shrine above a lake.',
	'bench-greenpath-stag': 'Next to the stag station.',
	'bench-greenpath-west': "Outside a nail master's hut in the far west.",
	'bench-greenpath-stone-sanctuary': 'Outside a dark sanctuary in the east.',
	'bench-fog-archives': 'Inside the archives.',
	'bench-peak-guardian': 'Someone is sitting on it already. Make them move.',
	'bench-peak-lower': 'In a dark room soon after entering the mines from the Crossroads.',
	'bench-resting-stag': 'Next to the stag station.',
	'bench-resting-grey-mourner': "Outside a mourner's house in the east.",
	'bench-gardens-east': 'Near the way in from the fungal caves. A toll machine wants Geo.',
	'bench-gardens-stag': 'Next to the stag station.',
	'bench-gardens-west': 'In front of a pale statue in the west.',
	'bench-fungal-bretta': 'In a small room in the south where someone was trapped.',
	'bench-fungal-queens-station': 'Next to the stag station.',
	'bench-fungal-mantis-village': 'In the mantis village.',
	'bench-fungal-leg-eater': "Outside the merchant's shop in the north-east.",
	'bench-city-storerooms': 'Next to the stag station in the north-west.',
	'bench-city-soul-sanctum': 'At the foot of the sanctum, where the map maker works. A toll machine wants Geo.',
	'bench-city-watchers-spire': 'At the foot of the tallest spire.',
	'bench-city-west': 'On the western rooftops.',
	'bench-city-pleasure-house': 'Behind a locked door in the east. A toll machine wants Geo.',
	'bench-city-kings-station': 'On the eastern stag platform.',
	'bench-waterways': 'In a dry room in the middle of the sewers.',
	'bench-waterways-junk-pit': 'In the junk pit, something you open turns into a resting place.',
	'bench-deepnest-failed-tramway': 'By the wrecked tram cars in the north.',
	'bench-deepnest-hot-spring': 'Next to the warm spring in the south.',
	'bench-deepnest-beasts-den': 'Inside the den of beasts.',
	'bench-edge-camp': 'A camp tent out in the ash fields.',
	'bench-edge-oro': "Outside a nail master's hut in the south-east.",
	'bench-colosseum': 'In the arena entrance hall.',
	'bench-hive': 'A bench made of wax in the lower hive.',
	'bench-basin': 'In the middle of the basin. A toll machine wants Geo.',
	'bench-basin-palace-grounds': 'Outside a pale gate in the east, near a stag station.',
	'bench-white-palace-lower': 'In the first room of the palace.',
	'bench-white-palace-central': 'Where the wings of the palace split.',
	'bench-white-palace-throne': 'Next to the throne at the very top.',
	'bench-godhome-lower': 'Where you arrive.',
	'bench-godhome-central': 'Next to the hall of statues.',
	'bench-godhome-top': 'On the upper level, before the last door.',
	'bench-godhome-hot-spring': 'Inside the Pantheon runs, a warm rest between fights.',

	/* ── Relics ── */
	'journal-greenpath-fog': 'In the eastern room of the green land that opens into the fog.',
	'journal-greenpath-stag': 'Behind a cracked wall near the stag station in the green land.',
	'journal-fungal-ogres': 'In the room below two big mushroom brutes in the north of the fungal caves.',
	'journal-fungal-mantis': 'By a small whispering root, one room above the mantis village.',
	'journal-city-storerooms': 'One room west of the stag station in the north-west of the city.',
	'journal-cliffs': "In the caves below the map maker's spot in the open part of the cliffs.",
	'journal-peak': 'A tall room in the east of the mines, crawling with crystal bugs.',
	'journal-resting-crypts': 'In the crypts under the resting place.',
	'journal-city-kings-station': 'Climb the rooms above the eastern stag station. It is near the top.',
	'journal-basin-bridge': 'At a broken bridge between the sewers and the ancient basin.',
	'journal-city-pleasure-house': 'Behind a locked door in the east of the city, through a hidden passage.',
	'journal-edge-root': 'In the west of the ashen edge, near a whispering root and the way back to the city.',
	'journal-edge-camp': 'Out in the open next to the camp bench.',
	'journal-edge-markoth': 'In the ash fields, near a black barrier in the east.',
	'seal-crossroads-well': 'In a hidden room off the shaft right below the town well.',
	'seal-fungal-willoh': 'In the room of a hungry traveller above the station, through a gap in the ceiling.',
	'seal-greenpath-bridge': 'By a bridge over acid in the south-west of the green land.',
	'seal-fungal-queens-station': 'Bounce up the fungus in the tall room east of the station. It is near the top.',
	'seal-city-lemm': "On the open-air rafters not far from the relic collector's shop.",
	'seal-city-soul-sanctum': "In the room you fall into after the sanctum's master is beaten.",
	'seal-resting-crypts': 'In the crypts under the resting place, behind several cracked walls.',
	'seal-city-kings-station': 'Above the eastern stag station platform.',
	'seal-grubfather': "The grateful father's reward once a couple of dozen children are free.",
	'seal-fog-crossroads': 'In the north-east of the fog, in the room leading to the Crossroads. Check the left wall.',
	'seal-fog-cocoon': 'In a chamber with a blue cocoon, north-east of an overgrown mound.',
	'seal-gardens': 'North-west of the stag station, past thorns, on the way towards the western gardens.',
	'seal-fungal-mantis': 'The mantis leaders keep a treasury.',
	'seal-city-spire': "In a side room of the tall spire, near its guards' arena.",
	'seal-deepnest-mantis': 'On the Deepnest side of the border with the mantis village.',
	'seal-deepnest-beasts-den': 'In the southern web chambers of the den of beasts.',
	'seal-seer': "The moth's very first gift, for a small amount of Essence.",
	'idol-cliffs': 'On the windy ledges in the south-west of the open cliffs.',
	'idol-peak': "On a ledge high above the map maker's spot in the mines. You need a double jump.",
	'idol-spirits-glade': 'Behind the waterfall at the back of a glade the moth opens.',
	'idol-waterways': 'In the hidden chamber where the sewer knight sleeps.',
	'idol-edge-colosseum': 'Below the arena entrance at the ashen edge, behind a breakable wall.',
	'idol-deepnest-zote': 'Near the webs where a boastful knight got caught.',
	'idol-grubfather': "The grateful father's reward once most of his children are free.",
	'idol-pale-lurker': 'In the hideout of someone hiding above the arena.',
	'egg-shade-cloak': 'Near the far eastern end of the dark, close to where you learn to pass through barriers.',
	'egg-seer': 'The moth gives one for over a thousand Essence.',
	'egg-birthplace': 'In the place where it all began, at the very bottom of the dark.',
	'egg-lifeblood': 'Behind the blue door in the dark, along a secret path.',

	/* ── Rancid Eggs ── */
	'rancid-fungal-core': 'In the upper part of the core, deep below the south of the fungal caves.',
	'rancid-city-lemm': "In the room above the relic collector's shop.",
	'rancid-peak-dark-bench': 'In the dark room with a bench in the mines.',
	'rancid-blue-lake': 'By a quiet blue lake below the resting place.',
	'rancid-peak-dive-entrance': 'In the room of the mines you reach by diving down from the east of town.',
	'rancid-waterways-mask': 'In the north-west of the sewers, near a mask shard.',
	'rancid-waterways-grub': 'In a hidden room near the sewer bench.',
	'rancid-waterways-ismas': 'In the room just before a hidden grove in the sewers.',
	'rancid-greenpath-sheo': "In the room outside a nail master's hut in the far west.",
	'rancid-grubfather': "The grateful father's reward for freeing a good number of his children.",
	'rancid-gardens-fog': 'At the way in from the fog.',
	'rancid-city-pleasure-house': 'Behind a locked door in the east of the city, near a lift.',
	'rancid-edge-root': 'In the west of the ashen edge, near a whispering root.',
	'rancid-weavers-den': "Inside the dark weavers' den.",
	'rancid-deepnest-root': 'On the left side of a big dark room with a whispering root.',
	'rancid-beasts-den': 'Inside the den of beasts.',
	'rancid-peak-tall-room': 'In a tall room on the east side of the mines.',
	'rancid-waterways-bench': 'In the area around the sewer bench.',
	'rancid-edge-oro': "In the tunnels under a nail master's hut.",
	'rancid-sly': 'The town shopkeeper sells them cheaply.',
	'rancid-tuk': 'Someone living in a hidden room in the sewers gives one away.'
};

/** Grimmkin flame locations, described without naming the place. */
const FLAME_SPOT: Record<string, string> = {
	'grimm-flame-novice-greenpath': 'in an open chamber in the middle of the green land',
	'grimm-flame-novice-crystal-peak': 'on the western edge of the mines',
	'grimm-flame-novice-city': 'in the north-west of the city',
	'grimm-flame-master-kings-pass': 'near the very start of your journey',
	'grimm-flame-master-resting-grounds': 'west of the dream altar in the resting place',
	'grimm-flame-master-kingdoms-edge': 'high above the ash fields',
	'grimm-flame-nightmare-fungal-core': 'deep below the fungal caves',
	'grimm-flame-nightmare-waterways': 'where the sewers meet the ancient basin',
	'grimm-flame-nightmare-hive': 'on the west side of the hive'
};

const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth'];
const BINDING: Record<string, string> = {
	nail: 'weakens your nail',
	shell: 'leaves you with fewer masks',
	charms: 'takes away your charms',
	soul: 'limits your Soul'
};

/** A hint built from the item's data, for families of near-identical items. */
function familyHint(item: ItemDef): string | undefined {
	if (FLAME_SPOT[item.id]) return `With the troupe's child equipped, look ${FLAME_SPOT[item.id]}. Your map shows the flame.`;

	if (item.id.startsWith('chest-junk-pit-')) return 'One of several small chests in a pit of junk below the sewers.';

	if (item.id.startsWith('pin-')) return item.how.includes('later') ? 'Sold at the map shop in town, once it comes into stock later on.' : 'Sold at the map shop in town.';

	const binding = item.id.match(/^pantheon-(\d)-(binding-(\w+)|all-bindings|no-hit)$/);
	if (binding) {
		const door = `the ${ORDINAL[Number(binding[1]) - 1]} door in Godhome`;
		if (binding[3]) return `Before you enter ${door}, add the restriction that ${BINDING[binding[3]]}, then clear it.`;
		if (binding[2] === 'all-bindings') return `Clear ${door} with every restriction at once.`;
		return `Clear ${door} without taking a single hit.`;
	}

	if (item.category === 'hall-of-gods') {
		return /in its Pantheon|in the Pantheon of/.test(item.how)
			? 'This statue is unlocked inside a Pantheon, not out in the world. Then beat it at three difficulties in the Hall of Gods.'
			: 'Beat this foe out in the world first. Then challenge its statue in the Hall of Gods at three difficulties.';
	}

	if (item.category === 'journal' && item.how.startsWith('Found in: ')) {
		const list = item.how.slice('Found in: '.length).split('.')[0];
		const more = list.match(/ and (\d+) more areas?$/);
		const areas = list.replace(/ and \d+ more areas?$/, '').split(/, | and /).filter(Boolean);
		const count = areas.length + (more ? Number(more[1]) : 0);
		const kills = item.journal?.kills ?? 0;
		const where = count === 1 ? `It lives only in ${areas[0]}.` : `Found in ${count} areas, ${areas[0]} among them.`;
		const tail =
			kills === 1 ? ' One kill is enough: it is no ordinary foe.'
			: kills > 1 ? ` The notes take ${kills <= 5 ? 'only a few' : kills <= 15 ? 'quite a few' : 'many'} kills.`
			: '';
		return where + tail;
	}
	return undefined;
}

/** The hint for an item: its own, a hand-written one, or one built from its data. */
export function hintFor(item: ItemDef): string {
	return item.hint ?? HINTS[item.id] ?? familyHint(item) ?? `Look around ${AREA_BY_ID.get(item.area)!.name}${item.place ? ` (${item.place})` : ''}.`;
}

/** Ids with a hand-written hint (for the data tests). */
export const HINT_IDS = new Set(Object.keys(HINTS));
