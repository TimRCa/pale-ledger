import type { ChoiceDef, PointOfNoReturn } from './types';

/** Mutually exclusive outcomes: only one option can happen on a single save. */
export const CHOICES: ChoiceDef[] = [
	{
		id: 'grimm-fate',
		title: 'The Grimm Troupe\'s ritual',
		safeWarning: 'A questline here ends in one of two ways, and you can only see one per save.',
		description: 'After Troupe Master Grimm you either complete the Ritual by defeating Nightmare King Grimm, or banish the Troupe with Brumm. Both count the same for completion; each gives its own achievement. Banishment replaces the Grimmchild with Carefree Melody. Either way, the Troupe and Divine leave Dirtmouth.',
		area: 'dirtmouth',
		options: [
			{ item: 'grimm-nkg-ritual', label: 'Complete the Ritual', consequence: 'Ritual achievement. The Grimmchild reaches its final form.' },
			{ item: 'grimm-banishment', label: 'Banish the Troupe', consequence: 'Banishment achievement. The Grimmchild is replaced by Carefree Melody.', includes: ['charm-carefree-melody'] }
		],
		doFirst: ['charm-unbreakable-heart', 'charm-unbreakable-greed', 'charm-unbreakable-strength', 'world-grimm-tent-secret'],
		achievements: ['nightmare_grimm', 'banishment'],
		spoiler: 1
	},
	{
		id: 'zote-fate',
		title: 'Zote\'s fate',
		safeWarning: 'Whether you help a certain boastful knight decides which of three achievements this save can earn.',
		description: 'Saving Zote in Greenpath and Deepnest leads to Rivalry (defeat him in the Colosseum) and later Dark Romance (Grey Prince Zote). Leaving him in Greenpath leads to Neglect instead. One save cannot do both.',
		area: 'greenpath',
		options: [
			{ item: 'boss-zote-colosseum', label: 'Save Zote', consequence: 'Rivalry and Dark Romance become possible; Neglect is lost.', includes: ['quest-zote-rescue-greenpath', 'quest-zote-rescue-deepnest', 'boss-grey-prince-zote'] },
			{ item: 'quest-zote-neglect', label: 'Leave Zote', consequence: 'Neglect; Rivalry and Dark Romance are lost on this save.' }
		],
		doFirst: [],
		achievements: ['zote', 'grey_prince', 'neglect'],
		spoiler: 1
	},
	{
		id: 'nailsmith-fate',
		title: 'The Nailsmith\'s request',
		safeWarning: 'After your final nail upgrade you will be asked to make a choice. Each answer has its own achievement.',
		description: 'Once the Pure Nail is forged, the Nailsmith asks you to strike him down. Striking him earns Purity; sparing him lets him join Sheo in Greenpath (Happy Couple).',
		area: 'city-of-tears',
		options: [
			{ item: 'quest-nailsmith-purity', label: 'Strike him', consequence: 'Purity.' },
			{ item: 'quest-nailsmith-happy-couple', label: 'Spare him', consequence: 'Happy Couple, after learning Great Slash and visiting Sheo.' }
		],
		doFirst: ['nail-pure'],
		achievements: ['nailsmith_kill', 'nailsmith_spare'],
		spoiler: 2
	}
];

/** Single irreversible steps: finish the listed items before doing the trigger. */
export const POINTS_OF_NO_RETURN: PointOfNoReturn[] = [
	{
		id: 'pnr-void-heart',
		title: 'Before the final charm upgrade',
		safeWarning: 'Finishing one late-game charm changes which ending you can get. See the first ending before you complete it.',
		description: 'Owning the Void Heart turns the Hollow Knight fight into the Sealed Siblings or Dream No More endings. Get "The Hollow Knight" ending first (loading the save afterwards returns you to the temple).',
		triggers: ['charm-void-heart'],
		doFirst: ['ending-hollow-knight'],
		spoiler: 2
	},
	{
		id: 'pnr-troupe-leaves',
		title: 'Before the Grimm Troupe leaves',
		safeWarning: 'A travelling group leaves Dirtmouth for good at the end of its questline, taking some shop items with it.',
		description: 'Completing the Ritual or Banishment makes the Troupe and Divine leave. Buy the Unbreakable charms from Divine and visit the tent\'s secret room first.',
		triggers: ['grimm-nkg-ritual', 'grimm-banishment'],
		doFirst: ['charm-unbreakable-heart', 'charm-unbreakable-greed', 'charm-unbreakable-strength', 'world-grimm-tent-secret'],
		spoiler: 1
	},
	{
		id: 'pnr-lifeblood-core',
		title: 'In the Lifeblood chamber',
		safeWarning: 'One sealed chamber closes behind you. Search it completely before leaving.',
		description: 'The chamber that holds the Lifeblood Core seals once you take the charm and leave. Collect the Arcane Egg there first.',
		triggers: ['charm-lifeblood-core'],
		doFirst: ['egg-lifeblood'],
		spoiler: 2
	},
	{
		id: 'pnr-godseeker-flower',
		title: 'Before giving the Godseeker a flower',
		safeWarning: 'A gift in Godhome changes the ending you see for the final Pantheon.',
		description: 'After the Godseeker accepts a Delicate Flower, the Pantheon of Hallownest shows the Delicate Flower ending. Clear it once beforehand to also see Embrace the Void.',
		triggers: ['quest-flower-godseeker'],
		doFirst: ['ending-embrace-the-void'],
		spoiler: 2
	}
];
