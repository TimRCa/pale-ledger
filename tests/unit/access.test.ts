/**
 * Guards for where and when things become reachable.
 *
 * FACTS lists checked facts about access, each with its source. A data change that makes any of
 * them false fails here, so a requirement cannot be dropped by accident.
 *
 * The snapshot below records everything "In reach" on a brand-new save. If a requirement is removed,
 * the item shows up in that list and the snapshot diff has to be looked at and accepted on purpose
 * (`npx vitest run -u`).
 */
import { describe, expect, it } from 'vitest';
import { ITEMS, ITEM_BY_ID } from '#lib/data/index.ts';
import { createProfile, maxLevel } from '#lib/logic/progress.ts';
import { itemStatus } from '#lib/logic/evaluate.ts';

function status(id: string, owned: string[]) {
	const p = createProfile('t', 'main');
	for (const o of owned) p.items[o] = maxLevel(ITEM_BY_ID.get(o)!);
	return itemStatus(p, ITEM_BY_ID.get(id)!);
}

type Fact = {
	items: string[];
	/** Each set of owned items must leave the items NOT "In reach". */
	notWith: string[][];
	/** Owning this set must put the items "In reach". */
	with?: string[];
	source: string;
};

const SALUBRA = ['charm-quick-focus', 'charm-lifeblood-heart', 'charm-steady-body', 'charm-longnail', 'charm-shaman-stone'];
const LEG_EATER = ['charm-fragile-heart', 'charm-fragile-greed', 'charm-fragile-strength', 'quest-leg-eater-something-nice'];
const DREAMERS = ['dreamer-monomon', 'dreamer-lurien', 'dreamer-herrah'];

const FACTS: Fact[] = [
	{
		items: SALUBRA,
		notWith: [[], ['boss-gruz-mother'], ['ability-mothwing-cloak']],
		with: ['boss-gruz-mother', 'ability-mothwing-cloak'],
		source: 'Wiki, Salubra: needs Gruz Mother beaten, then Mothwing Cloak or Mantis Claw (or the Blue Lake side).'
	},
	{
		items: LEG_EATER,
		notWith: [[]],
		with: ['ability-mothwing-cloak'],
		source: 'Randomizer shop logic, Leg_Eater: needs a movement ability from the Fungal Wastes.'
	},
	{
		items: ['key-world-sense'],
		notWith: [[], ['dreamer-monomon', 'dreamer-lurien']],
		with: DREAMERS,
		source: 'Wiki, World Sense: in the Temple of the Black Egg once all three Dreamers are dead.'
	},
	{
		items: ['hj-furious-vengefly', 'hj-volatile-gruzzer', 'hj-violent-husk', 'hj-slobbering-husk'],
		notWith: [[]],
		with: ['ability-monarch-wings'],
		source: 'Wiki, Forgotten Crossroads: infected after Monarch Wings or the first Dreamer.'
	},
	{
		items: ['grub-greenpath-stag', 'grub-greenpath-cornifer', 'stag-greenpath'],
		notWith: [[]],
		with: ['spell-vengeful-spirit'],
		source: 'Wiki, Greenpath: an Elder Baldur blocks the entrance; it needs a spell.'
	},
	{
		items: ['boss-brooding-mawlek'],
		notWith: [[]],
		with: ['ability-mantis-claw'],
		source: 'Wiki, Brooding Mawlek: beyond a wall-jump section.'
	},
	{
		items: ['boss-uumuu', 'hj-charged-lumafly'],
		notWith: [[], ['ability-mothwing-cloak', 'ability-mantis-claw', 'ability-crystal-heart']],
		source: "Wiki, Fog Canyon: the Teacher's Archives need the Shade Cloak or Isma's Tear."
	},
	{
		items: ['hj-goam'],
		notWith: [[]],
		with: ['spell-desolate-dive'],
		source: 'Wiki, Goam: the fossil needs Desolate Dive.'
	},
	{
		items: ['hj-void-tendrils', 'hj-sibling'],
		notWith: [[], ['ability-mothwing-cloak', 'ability-mantis-claw', 'ability-crystal-heart']],
		source: 'Wiki, The Abyss: behind the King\'s Brand gate; the Void Tendrils entry is behind a Shade Gate.'
	},
	{
		items: ['charm-lifeblood-core', 'egg-lifeblood'],
		notWith: [['ability-kings-brand', 'ability-monarch-wings', 'ability-mantis-claw', 'ability-mothwing-cloak', 'ability-crystal-heart']],
		source: 'Wiki, Lifeblood Core: the door needs 14 Lifeblood masks.'
	},
	{
		items: ['charm-white-fragment-king', 'hj-wingmould'],
		notWith: [['ability-mantis-claw', 'ability-monarch-wings', 'ability-mothwing-cloak', 'ability-crystal-heart', 'dn-dream-nail']],
		source: 'Wiki, White Palace: entered with the Awoken Dream Nail.'
	},
	{
		items: ['dn-dream-nail'],
		notWith: [[]],
		source: 'Randomizer: the Resting Grounds need movement, the Lantern or the Tram Pass.'
	},
	{
		items: ['hog-sisters-of-battle', 'hog-winged-nosk'],
		notWith: [['key-godtuner', 'boss-mantis-lords', 'boss-nosk']],
		source: 'Wiki: these statues unlock by reaching them in the Pantheon of Hallownest.'
	}
];

describe('access facts', () => {
	for (const f of FACTS) {
		for (const id of f.items) {
			it(`${id}: ${f.source}`, () => {
				expect(ITEM_BY_ID.has(id), `unknown item ${id}`).toBe(true);
				for (const owned of f.notWith) expect(status(id, owned), `owning [${owned.join(', ')}]`).not.toBe('available');
				if (f.with) expect(status(id, f.with)).toBe('available');
			});
		}
	}
});

describe('a brand-new save', () => {
	it('has exactly these things in reach (review any change to this list)', () => {
		const p = createProfile('t', 'main');
		const inReach = ITEMS.filter((i) => itemStatus(p, i) === 'available').map((i) => i.id);
		expect(inReach).toMatchSnapshot();
	});
});
