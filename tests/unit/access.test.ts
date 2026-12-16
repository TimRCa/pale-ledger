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
		source: 'Wiki, Fungal Wastes: going further in than Queen\'s Station needs the Mothwing Cloak.'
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
		notWith: [[], ['ability-mantis-claw']],
		with: ['ability-mothwing-cloak'],
		source: "Wiki, Fog Canyon: the Archives are behind a Shade Gate, or through the Crossroads passage with Crystal Heart, Mothwing Cloak, Monarch Wings or Isma's Tear."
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
		source: 'Wiki, Resting Grounds: every way in needs something (Tram Pass, the Blue Lake path, the City lift or a drop from Crystal Peak).'
	},
	{
		items: ['hog-sisters-of-battle', 'hog-winged-nosk'],
		notWith: [['key-godtuner', 'boss-mantis-lords', 'boss-nosk']],
		source: 'Wiki: these statues unlock by reaching them in the Pantheon of Hallownest.'
	},
	{
		items: ['art-cyclone-slash', 'charm-jonis-blessing'],
		notWith: [[], ['ability-mothwing-cloak']],
		source: 'Wiki, Howling Cliffs: all three ways in need the Mantis Claw.'
	},
	{
		items: ['stag-queens-gardens'],
		notWith: [[], ['ability-mantis-claw', 'ability-mothwing-cloak']],
		with: ['ability-ismas-tear'],
		source: "Wiki, Queen's Gardens: entered from Fog Canyon with the Shade Cloak or Isma's Tear."
	},
	{
		items: ['mask-hive'],
		notWith: [['ability-mantis-claw', 'ability-monarch-wings']],
		with: ['key-tram-pass', 'ability-mantis-claw'],
		source: "Wiki, Hive: reached by tram to Kingdom's Edge (Tram Pass)."
	},
	{
		items: ['hj-wingmould'],
		notWith: [['dn-awoken-dream-nail', 'ability-mantis-claw', 'ability-mothwing-cloak', 'ability-crystal-heart']],
		with: ['dn-awoken-dream-nail', 'ability-monarch-wings'],
		source: 'Wiki, White Palace: the Palace Grounds need the Monarch Wings.'
	},
	{
		items: ['boss-grey-prince-zote'],
		notWith: [['boss-zote-colosseum', 'quest-rescue-bretta', 'dn-dream-nail']],
		source: "Wiki, Grey Prince Zote: Bretta's basement only opens with the Monarch Wings."
	},
	{
		items: ['boss-nosk'],
		notWith: [['ability-mantis-claw']],
		with: ['ability-mantis-claw', 'ability-monarch-wings'],
		source: 'Wiki, Nosk: the hidden room needs the Monarch Wings or Crystal Heart.'
	},
	{
		items: ['grub-peak-spikes'],
		notWith: [['key-lumafly-lantern']],
		with: ['key-lumafly-lantern', 'ability-mothwing-cloak'],
		source: 'Wiki, Grub table #22: Mothwing Cloak.'
	},
	{
		items: ['grub-waterways-east'],
		notWith: [['ability-ismas-tear', 'ability-mantis-claw', 'key-simple-key-sly']],
		with: ['key-tram-pass', 'ability-crystal-heart', 'ability-monarch-wings'],
		source: "Wiki, Grub table #26: Crystal Heart and Monarch Wings, from the Kingdom's Edge side."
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
