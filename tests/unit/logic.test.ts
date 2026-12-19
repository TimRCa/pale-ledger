import { describe, expect, it } from 'vitest';
import { ITEMS, ITEM_BY_ID, COMPLETION, ACHIEVEMENT_BY_ID, CHOICES } from '#lib/data/index.ts';
import { createProfile, maxLevel, type Profile } from '#lib/logic/progress.ts';
import {
	completion,
	countCategory,
	itemStatus,
	achievementStatus,
	globalAchievements,
	isExcluded,
	isMissed,
	everything,
	reqMet,
	missingReqs,
	mergeMissing,
	impliedBy,
	requiredQuests
} from '#lib/logic/evaluate.ts';
import {
	search,
	displayName,
	warnings,
	suggestions,
	markerUrl,
	wikiUrl,
	itemKnown,
	categoryKnown,
	categoryName,
	achievementName,
	achievementVeiled,
	areaKnown,
	useLift,
	canAskName,
	nameOnly,
	knownWithoutAsking,
	shownByGame,
	areaShown,
	revealKey,
	SOMETHING
} from '#lib/logic/guide.ts';
import { NO_LIFT, PROTECTIONS, protectionOf, suggestedProtection, type Lift } from '#lib/logic/progress.ts';
import { SHOPS, shopOf } from '#lib/data/shops.ts';
import { AREA_BY_ID, AREAS, CATEGORIES } from '#lib/data/index.ts';

const mark = (p: Profile, ...ids: string[]) => {
	for (const id of ids) p.items[id] = maxLevel(ITEM_BY_ID.get(id)!);
	return p;
};
function everythingForCompletion(p: Profile) {
	for (const c of COMPLETION) {
		if (c.rule.kind === 'item') mark(p, c.rule.item);
		else if (c.rule.kind === 'any') mark(p, c.rule.items[0]);
		else ITEMS.filter((i) => i.category === (c.rule as { category: string }).category).forEach((i) => mark(p, i.id));
	}
	return p;
}

describe('completion calculation', () => {
	it('starts at 0 and reaches exactly 112 with every source', () => {
		const p = createProfile('t', 'main');
		expect(completion(p).percent).toBe(0);
		expect(completion(everythingForCompletion(p)).percent).toBe(112);
	});
	it('marking every item in the dataset still gives 112, never more', () => {
		const p = createProfile('t', 'main');
		ITEMS.forEach((i) => mark(p, i.id));
		expect(completion(p).percent).toBe(112);
	});
	it('does not double count charm variants', () => {
		const p = mark(createProfile('t', 'main'), 'charm-white-fragment-queen', 'charm-white-fragment-king', 'charm-kingsoul', 'charm-void-heart', 'charm-grimmchild', 'charm-carefree-melody', 'charm-fragile-heart', 'charm-unbreakable-heart');
		expect(completion(p).percent).toBe(3);
		expect(countCategory(p, 'charm')).toBe(3);
	});
	it('counts masks only per four shards and vessels per three', () => {
		const p = createProfile('t', 'main');
		const shards = ITEMS.filter((i) => i.category === 'mask').map((i) => i.id);
		mark(p, ...shards.slice(0, 3));
		expect(completion(p).percent).toBe(0);
		mark(p, shards[3]);
		expect(completion(p).percent).toBe(1);
		const frags = ITEMS.filter((i) => i.category === 'vessel').map((i) => i.id);
		mark(p, ...frags.slice(0, 5));
		expect(completion(p).percent).toBe(2);
	});
	it('gives nothing for grubs, ore and notches', () => {
		const p = createProfile('t', 'main');
		ITEMS.filter((i) => ['grub', 'ore', 'notch', 'relic', 'egg'].includes(i.category)).forEach((i) => mark(p, i.id));
		expect(completion(p).percent).toBe(0);
	});
	it('counts the Pantheon of Hallownest for nothing', () => {
		const p = mark(createProfile('t', 'main'), 'pantheon-5-complete');
		expect(completion(p).percent).toBe(0);
	});
	it('counts the Grimm outcome once', () => {
		const p = mark(createProfile('t', 'main'), 'grimm-nkg-ritual', 'grimm-banishment');
		expect(completion(p).percent).toBe(1);
	});
});

describe('requirements and status', () => {
	it('evaluates any/all and counts', () => {
		const p = createProfile('t', 'main');
		expect(reqMet({ any: ['ability-mantis-claw', 'ability-monarch-wings'] }, p)).toBe(false);
		mark(p, 'ability-monarch-wings');
		expect(reqMet({ any: ['ability-mantis-claw', 'ability-monarch-wings'] }, p)).toBe(true);
		expect(reqMet('count:charm:1', p)).toBe(false);
		mark(p, 'charm-grubsong');
		expect(reqMet('count:charm:1', p)).toBe(true);
	});
	it('reports missing requirements including alternatives', () => {
		const p = createProfile('t', 'main');
		const m = missingReqs({ all: ['ability-mantis-claw', { any: ['spell-desolate-dive', 'ability-ismas-tear'] }] }, p);
		expect(m[0]).toEqual({ kind: 'item', id: 'ability-mantis-claw' });
		expect(m[1].kind).toBe('any');
	});
	it('lists a requirement shared by a thing and its area once', () => {
		const p = createProfile('t', 'main');
		const cloak = ITEM_BY_ID.get('ability-mothwing-cloak')!;
		const area = AREA_BY_ID.get(cloak.area)!;
		const merged = mergeMissing(missingReqs(cloak.requires, p), missingReqs(area.requires, p));
		const keys = merged.map((m) => JSON.stringify(m));
		expect(new Set(keys).size).toBe(keys.length);
		expect(merged.filter((m) => m.kind === 'item' && m.id === 'spell-vengeful-spirit')).toHaveLength(1);
	});
	it('marks locked, available and done', () => {
		const p = createProfile('t', 'main');
		const nkg = ITEM_BY_ID.get('grimm-nkg-ritual')!;
		expect(itemStatus(p, nkg)).toBe('locked');
		expect(itemStatus(p, ITEM_BY_ID.get('boss-false-knight')!)).toBe('available');
		mark(p, 'boss-false-knight');
		expect(itemStatus(p, ITEM_BY_ID.get('boss-false-knight')!)).toBe('done');
	});
	it('excludes the other side of a choice', () => {
		const p = mark(createProfile('t', 'main'), 'grimm-banishment');
		expect(isExcluded(p, 'grimm-nkg-ritual')).toBe(true);
		expect(itemStatus(p, ITEM_BY_ID.get('grimm-nkg-ritual')!)).toBe('excluded');
		const z = mark(createProfile('t', 'main'), 'quest-zote-rescue-greenpath');
		expect(isExcluded(z, 'quest-zote-neglect')).toBe(true);
	});
	it('flags content missed after a point of no return', () => {
		const p = mark(createProfile('t', 'main'), 'charm-void-heart');
		expect(isMissed(p, 'ending-hollow-knight')).toBe(true);
		const q = mark(createProfile('t', 'main'), 'charm-void-heart', 'ending-hollow-knight');
		expect(isMissed(q, 'ending-hollow-knight')).toBe(false);
	});
	it('follows implications', () => {
		expect(impliedBy('charm-kingsoul')).toEqual(expect.arrayContaining(['charm-white-fragment-queen', 'charm-white-fragment-king']));
	});
	it('counts a required quest as implied, but not one of several alternatives', () => {
		expect(impliedBy('charm-gathering-swarm')).toContain('quest-rescue-sly');
		expect(impliedBy('boss-zote-colosseum')).toEqual(expect.arrayContaining(['quest-zote-rescue-greenpath', 'quest-zote-rescue-deepnest']));
		// Quests required by quests are followed too.
		expect(impliedBy('quest-mr-mushroom-3')).toEqual(expect.arrayContaining(['quest-mr-mushroom-1', 'quest-mr-mushroom-2']));
		expect(requiredQuests({ any: ['quest-rescue-sly', 'quest-rescue-bretta'] })).toEqual([]);
		expect(requiredQuests('ability-mothwing-cloak')).toEqual([]);
	});
	it('counts multi-level items in Everything', () => {
		const p = createProfile('t', 'main');
		const before = everything(p);
		p.items['hog-gruz-mother'] = 2;
		expect(everything(p).done).toBe(before.done + 2);
	});
	it('drops the side of a choice not taken from Everything', () => {
		const p = createProfile('t', 'main');
		const before = everything(p).total;
		mark(p, 'grimm-banishment');
		expect(everything(p).total).toBeLessThan(before);
	});
	it('lets a single save reach 100% of Everything', () => {
		for (const pick of [0, 1]) {
			const p = createProfile('t', 'main');
			for (const c of CHOICES) {
				const o = c.options[Math.min(pick, c.options.length - 1)];
				if (ITEM_BY_ID.get(o.item)!.everything !== false) mark(p, o.item);
			}
			for (const i of ITEMS) if (i.everything !== false && !isExcluded(p, i.id)) mark(p, i.id);
			const e = everything(p);
			expect(e.total).toBeGreaterThan(0);
			expect(e.done).toBe(e.total);
		}
	});
});

describe('achievements', () => {
	const a = (id: string) => ACHIEVEMENT_BY_ID.get(id)!;
	it('suggests unlocked achievements but never confirms them', () => {
		const p = mark(createProfile('t', 'main'), 'boss-false-knight');
		expect(achievementStatus(a('fk_defeat'), p)).toBe('ready');
		p.achievements.fk_defeat = 1;
		expect(achievementStatus(a('fk_defeat'), p)).toBe('unlocked');
	});
	it('handles exclusive achievements', () => {
		const p = createProfile('t', 'main');
		p.achievements.banishment = 1;
		expect(achievementStatus(a('nightmare_grimm'), p)).toBe('missed');
	});
	it('needs a separate save for Steel Soul', () => {
		expect(achievementStatus(a('steelsoul'), createProfile('t', 'main'))).toBe('separate-run');
		expect(achievementStatus(a('steelsoul'), createProfile('t', 'steel-soul'))).not.toBe('separate-run');
	});
	it('Pure Completion requires 112% and an ending', () => {
		const p = everythingForCompletion(createProfile('t', 'main'));
		expect(achievementStatus(a('completiongg'), p)).not.toBe('ready');
		mark(p, 'ending-sealed-siblings');
		expect(achievementStatus(a('completiongg'), p)).toBe('ready');
	});
	it('Keen Hunter only needs entries encountered', () => {
		const p = createProfile('t', 'main');
		ITEMS.filter((i) => i.journal?.required).forEach((i) => (p.items[i.id] = 1));
		expect(achievementStatus(a('hunter_1'), p)).toBe('ready');
		expect(achievementStatus(a('hunter_2'), p)).not.toBe('ready');
	});
	it('collects achievements across profiles', () => {
		const p1 = createProfile('Main', 'main');
		const p2 = createProfile('Steel', 'steel-soul');
		p1.achievements.neglect = 1;
		p2.achievements.zote = 1;
		p2.achievements.steelsoul = 1;
		const g = globalAchievements([p1, p2]);
		expect([...g.keys()].sort()).toEqual(['neglect', 'steelsoul', 'zote']);
		expect(g.get('zote')).toEqual(['Steel']);
	});
});

describe('guidance', () => {
	it('searches names, aliases and areas live', () => {
		expect(search('mothwing', 2)[0].id).toBe('ability-mothwing-cloak');
		expect(search('NKG', 2).some((h) => h.id === 'grimm-nkg-ritual')).toBe(true);
		expect(search('greenp', 2).some((h) => h.kind === 'area' && h.id === 'greenpath')).toBe(true);
		expect(search('kingss', 2).length).toBeGreaterThanOrEqual(0);
	});
	it('hides spoiler names in spoiler-free mode', () => {
		const vh = ITEM_BY_ID.get('charm-void-heart')!;
		expect(displayName(vh, 0)).toBe('Undiscovered charm');
		expect(displayName(vh, 2)).toBe('Void Heart');
		expect(search('abyss', 0).some((h) => h.id === 'charm-void-heart')).toBe(false);
	});
	it('hides a secret category until the game has told the player about it', () => {
		const p = createProfile('t', 'main');
		const herrah = ITEM_BY_ID.get('dreamer-herrah')!;
		expect(categoryKnown('dreamer', p)).toBe(false);
		expect(displayName(herrah, 0, p)).toBe(SOMETHING);
		expect(categoryName('dreamer', 0, p)).toBe('Undiscovered category');
		// A hint on the page names the category, not the Dreamer.
		expect(displayName(herrah, 1, p)).toBe('Undiscovered dreamer');
		// The Dreamer Shrine (Dream Nail) names the Dreamers and says where they sleep.
		mark(p, 'dn-dream-nail');
		expect(categoryKnown('dreamer', p)).toBe(true);
		expect(itemKnown(herrah, 0, p)).toBe(true);
		expect(displayName(herrah, 0, p)).toBe('Herrah the Beast');
	});
	it('knows a category as soon as one of its things is marked', () => {
		const p = mark(createProfile('t', 'main'), 'warrior-xero');
		expect(categoryKnown('warrior', p)).toBe(true);
		expect(displayName(ITEM_BY_ID.get('warrior-gorb')!, 0, p)).toBe('Undiscovered warrior dream');
	});
	it('knows a category tied to an area once the area is known', () => {
		const p = createProfile('t', 'main');
		expect(categoryKnown('hall-of-gods', p)).toBe(false);
		p.lastArea = 'godhome';
		expect(areaKnown(AREA_BY_ID.get('godhome')!, 0, p)).toBe(true);
		expect(categoryKnown('hall-of-gods', p)).toBe(true);
	});
	it('only secret categories can be unknown, and every secret points at real data', () => {
		const p = createProfile('t', 'main');
		for (const c of CATEGORIES) {
			if (!c.secret) expect(categoryKnown(c.id, p)).toBe(true);
			else {
				expect(c.secret.knownWhen || c.secret.area).toBeTruthy();
				for (const r of [c.secret.knownWhen, c.secret.revealWhen]) if (typeof r === 'string') expect(ITEM_BY_ID.has(r)).toBe(true);
			}
		}
	});
	it('remembers the hint or full guide the player opened for one thing', () => {
		const p = mark(createProfile('t', 'main'), 'dn-dream-nail');
		const vh = ITEM_BY_ID.get('charm-void-heart')!;
		expect(itemKnown(vh, 0, p)).toBe(false);
		p.reveal = { [vh.id]: 1 };
		expect(itemKnown(vh, 0, p)).toBe(false);
		p.reveal = { [vh.id]: 2 };
		expect(itemKnown(vh, 0, p)).toBe(true);
		expect(displayName(vh, 0, p)).toBe('Void Heart');
		// Only that one thing.
		expect(itemKnown(ITEM_BY_ID.get('charm-kingsoul')!, 0, p)).toBe(false);
	});
	it('names an achievement once everything it asks for is marked', () => {
		const p = createProfile('t', 'main');
		const rivalry = ACHIEVEMENT_BY_ID.get('zote')!;
		expect(achievementName(rivalry, 0, p)).toBe('Hidden achievement');
		mark(p, 'boss-zote-colosseum');
		expect(achievementName(rivalry, 0, p)).toBe('Rivalry');
	});
	it('veils achievements that would give a hidden category away', () => {
		const p = createProfile('t', 'main');
		const teacher = ACHIEVEMENT_BY_ID.get('teacher')!;
		expect(achievementVeiled(teacher, 0, p)).toBe(true);
		expect(achievementName(teacher, 2, p)).toBe('Teacher');
		mark(p, 'dn-dream-nail');
		expect(achievementVeiled(teacher, 0, p)).toBe(false);
	});
	it('finds hidden things only by the start of their real name', () => {
		const p = createProfile('t', 'main');
		expect(search('dreamer', 0, p).some((h) => h.id.startsWith('dreamer-'))).toBe(false);
		expect(search('her', 0, p).some((h) => h.id === 'dreamer-herrah')).toBe(false);
		const hit = search('herrah', 0, p).find((h) => h.id === 'dreamer-herrah');
		expect(hit?.exact).toBe(true);
		const part = search('herrah th', 0, p).find((h) => h.id === 'dreamer-herrah');
		expect(part?.exact).toBe(false);
	});
	it('lets the player lift each protection for the whole app', () => {
		let l: Lift = { ...NO_LIFT };
		useLift(() => l);
		try {
			const p = createProfile('t', 'main');
			const herrah = ITEM_BY_ID.get('dreamer-herrah')!;
			l = { ...NO_LIFT, categories: true };
			expect(displayName(herrah, 0, p)).toBe('Undiscovered dreamer');
			l = { ...NO_LIFT, areas: true };
			expect(areaKnown(AREA_BY_ID.get('the-abyss')!, 0, p)).toBe(true);
			expect(displayName(herrah, 0, p)).toBe(SOMETHING);
			// Names off: names show, but a secret category keeps its own protection.
			l = { ...NO_LIFT, names: 2 };
			expect(displayName(herrah, 0, p)).toBe(SOMETHING);
			expect(displayName(ITEM_BY_ID.get('charm-void-heart')!, 0, p)).toBe('Void Heart');
			l = { ...NO_LIFT, names: 1 };
			expect(displayName(herrah, 0, p)).toBe(SOMETHING);
			expect(displayName(ITEM_BY_ID.get('charm-void-heart')!, 0, p)).toBe('Undiscovered charm');
			expect(displayName(ITEM_BY_ID.get('ability-monarch-wings')!, 0, p)).toBe('Monarch Wings');
			l = { ...NO_LIFT, categories: true, names: 2 };
			expect(displayName(herrah, 0, p)).toBe('Herrah the Beast');
			expect(achievementName(ACHIEVEMENT_BY_ID.get('teacher')!, 0, p)).toBe('Hidden achievement');
			l = { ...NO_LIFT, achievements: 2 };
			expect(achievementName(ACHIEVEMENT_BY_ID.get('void')!, 0, p)).toBe('Void');
			// Still hidden: it would name the Dreamers, and secret categories have their own switch.
			expect(achievementName(ACHIEVEMENT_BY_ID.get('teacher')!, 0, p)).toBe('Hidden achievement');
			l = { ...NO_LIFT, categories: true, achievements: 2 };
			expect(achievementName(ACHIEVEMENT_BY_ID.get('teacher')!, 0, p)).toBe('Teacher');
		} finally {
			useLift(() => NO_LIFT);
		}
	});
	it('protection Full hides even harmless names until a hint or a mark', () => {
		const p = createProfile('t', 'main');
		const fury = ITEM_BY_ID.get('charm-fury-of-the-fallen')!;
		const fk = ITEM_BY_ID.get('boss-false-knight')!;
		expect(fury.spoiler ?? 0).toBe(0);
		expect(displayName(fury, 0, p)).toBe('Undiscovered charm');
		expect(displayName(fk, 0, p)).toBe('Undiscovered boss');
		expect(knownWithoutAsking(fury, p)).toBe(false);
		// A hint (page or remembered) names harmless and mild things, not the big story spoilers.
		expect(displayName(fury, 1, p)).toBe('Fury of the Fallen');
		p.reveal = { [fk.id]: 1 };
		expect(displayName(fk, 0, p)).toBe('False Knight');
		expect(displayName(ITEM_BY_ID.get('charm-void-heart')!, 1, p)).toBe('Undiscovered charm');
		mark(p, fury.id);
		expect(displayName(fury, 0, p)).toBe('Fury of the Fallen');
	});
	it('shows only the name of one thing when asked, never of a big story spoiler', () => {
		const p = createProfile('t', 'main');
		const claw = ITEM_BY_ID.get('ability-mantis-claw')!;
		const vh = ITEM_BY_ID.get('charm-void-heart')!;
		const herrah = ITEM_BY_ID.get('dreamer-herrah')!;
		expect(canAskName(claw, 0, p)).toBe(true);
		expect(canAskName(vh, 0, p)).toBe(false);
		// Not while the category itself is a secret: the name would give it away.
		expect(canAskName(herrah, 0, p)).toBe(false);
		p.reveal = { 'name:ability-mantis-claw': 1, 'name:charm-void-heart': 1 };
		expect(displayName(claw, 0, p)).toBe('Mantis Claw');
		expect(nameOnly(claw, p)).toBe(true);
		expect(canAskName(claw, 0, p)).toBe(false);
		expect(displayName(vh, 0, p)).toBe('Undiscovered charm');
		// Asking for the name is still asking: the description keeps its own switch.
		expect(knownWithoutAsking(claw, p)).toBe(false);
		p.reveal = { 'name:ability-mantis-claw': 1, 'ability-mantis-claw': 1 };
		expect(nameOnly(claw, p)).toBe(false);
	});
	it("a category's description and Scope note name nothing the save hides", () => {
		// What every visible category says of itself, its own name aside (the content pack is called The Grimm Troupe).
		const said = (p: Profile) =>
			CATEGORIES.filter((c) => categoryKnown(c.id, p, 0)).map((c) => ({ id: c.id, text: `${c.description} ${c.scope}`.replaceAll(c.name, '') }));
		const names = (i: (typeof ITEMS)[number]) => [i.name, (i.name.match(/^(.+?): (.+)$/) ?? i.name.match(/^(.+?) \((.+)\)$/))?.[2]].filter((n): n is string => !!n && n.length > 3);
		let l: Lift = NO_LIFT;
		useLift(() => l);
		try {
			for (const lift of [NO_LIFT, { ...NO_LIFT, names: 1 as const }]) {
				l = lift;
				const p = createProfile('t', 'main');
				const places = AREAS.filter((a) => !areaKnown(a, 0, p)).map((a) => a.name);
				expect(places).toContain('Godhome');
				// With names shown ("Yes, a little"), the big story spoilers are still hidden: no copy may name them either.
				const hidden = lift.names ? ITEMS.filter((i) => !itemKnown(i, 0, p)).flatMap(names) : [];
				if (lift.names) expect(hidden).toEqual(expect.arrayContaining(['Void Heart', "King's Brand"]));
				for (const { id, text } of said(p)) for (const t of [...places, ...hidden]) expect(text, `${id} names ${t}`).not.toContain(t);
			}
			// A category named after a place waits for the place, like White Palace and Godhome.
			const p = createProfile('t', 'main');
			expect(categoryKnown('colosseum', p, 0)).toBe(false);
			p.lastArea = 'colosseum-of-fools';
			expect(categoryKnown('colosseum', p, 0)).toBe(true);
		} finally {
			useLift(() => NO_LIFT);
		}
	});
	it('never names a place the player has not found, even in a shown name', () => {
		let l: Lift = { ...NO_LIFT, names: 2 };
		useLift(() => l);
		try {
			const p = createProfile('t', 'main');
			const map = ITEM_BY_ID.get('map-deepnest')!;
			const stag = ITEM_BY_ID.get('stag-distant-village')!;
			const grub = ITEM_BY_ID.get('grub-edge-oro')!;
			const tram = ITEM_BY_ID.get('tram-basin-east')!;
			const seer = ITEM_BY_ID.get('mask-seer')!;
			// Names are shown, areas are not: a name that says where a thing is stays hidden.
			expect(displayName(map, 0, p)).toBe('Undiscovered map');
			expect(displayName(stag, 0, p)).toBe('Undiscovered stag station');
			expect(displayName(grub, 0, p)).toBe('Undiscovered grub');
			expect(knownWithoutAsking(grub, p)).toBe(false);
			expect(areaShown(grub, 0, p)).toBe(false);
			// A name that places nothing is still shown.
			expect(displayName(seer, 0, p)).toBe('Mask Shard (Seer)');
			// A name that leads into another unfound area waits for that area too.
			mark(p, 'bench-basin');
			expect(areaShown(tram, 0, p)).toBe(true);
			expect(displayName(tram, 0, p)).toBe('Undiscovered travel point');
			mark(p, 'charm-quick-slash');
			expect(displayName(tram, 0, p)).toBe("Tram: Kingdom's Edge side");
			expect(displayName(grub, 0, p)).toBe("Grub (Below Oro's hut)");
			expect(areaShown(grub, 0, p)).toBe(true);
			// A hint on the page, or one asked for this thing, may name the place; so may asking for the name.
			expect(displayName(map, 1, p)).toBe('Map: Deepnest');
			p.reveal = { [stag.id]: 1 };
			expect(displayName(stag, 0, p)).toBe('Stag Station: Distant Village');
			p.reveal = { [revealKey.name(map.id)]: 1 };
			expect(displayName(map, 0, p)).toBe('Map: Deepnest');
			// Protection Area names off: every place is known.
			l = { ...NO_LIFT, names: 2, areas: true };
			expect(displayName(ITEM_BY_ID.get('bench-deepnest-beasts-den')!, 0, createProfile('u', 'main'))).toBe("Bench: Beast's Den");
		} finally {
			useLift(() => NO_LIFT);
		}
	});
	it('knows what a shop sells once the player has bought something there', () => {
		const p = mark(createProfile('t', 'main'), 'quest-rescue-sly');
		const swarm = ITEM_BY_ID.get('charm-gathering-swarm')!;
		const sprint = ITEM_BY_ID.get('charm-sprintmaster')!;
		expect(shopOf(swarm)?.id).toBe('sly');
		expect(shopOf(ITEM_BY_ID.get('key-lumafly-lantern')!)?.id).toBe('sly');
		expect(shownByGame(swarm, p)).toBe(false);
		mark(p, 'mask-sly-1');
		expect(displayName(swarm, 0, p)).toBe('Gathering Swarm');
		expect(displayName(ITEM_BY_ID.get('key-lumafly-lantern')!, 0, p)).toBe('Lumafly Lantern');
		// Not what he only sells after the Shopkeeper's Key, and not other shops.
		expect(itemKnown(sprint, 0, p)).toBe(false);
		expect(itemKnown(ITEM_BY_ID.get('charm-quick-focus')!, 0, p)).toBe(false);
		mark(p, 'key-shopkeepers-key');
		expect(itemKnown(sprint, 0, p)).toBe(true);
		for (const s of SHOPS) expect(ITEMS.filter((i) => shopOf(i) === s).length).toBeGreaterThan(1);
	});
	it('maps the answers to "played before?" onto a protection', () => {
		expect(protectionOf(undefined)).toBe('full');
		for (const o of PROTECTIONS) expect(protectionOf(o.lift)).toBe(o.id);
		expect(protectionOf({ ...NO_LIFT, areas: true })).toBeUndefined();
		expect(suggestedProtection('main')).toBe('full');
		expect(suggestedProtection('steel-soul')).toBe('light');
	});
	it('warns before reachable points of no return', () => {
		const p = mark(createProfile('t', 'main'), 'charm-kingsoul', 'ability-kings-brand', 'ability-shade-cloak', 'world-abyss-gate');
		const w = warnings(p);
		expect(w.some((x) => x.pnr?.id === 'pnr-void-heart')).toBe(true);
	});
	it('suggests reachable items first', () => {
		const s = suggestions(createProfile('t', 'main'));
		expect(s.length).toBeGreaterThan(0);
		for (const x of s) expect(['available', 'partial']).toContain(x.status);
	});
	it('builds deep links', () => {
		expect(markerUrl('charm-grubsong')).toBe('https://hollowknightinteractivemap.com/?m=charm-grubsong');
		expect(wikiUrl("Shopkeeper's Key")).toBe("https://hollowknight.wiki/w/Shopkeeper's_Key");
	});
});
