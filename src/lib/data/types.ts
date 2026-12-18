/**
 * Data model for the game dataset.
 *
 * The dataset is pure data: no logic lives in the data files. Every element has a stable,
 * kebab-case id that never changes once published (renames go through `ID_ALIASES` in
 * meta.ts so saved progress keeps working).
 */

export type Pack = 'base' | 'hidden-dreams' | 'grimm-troupe' | 'lifeblood' | 'godmaster';

/** 0 = harmless, 1 = names of things you have not found yet, 2 = story / late-game reveal. */
export type SpoilerTier = 0 | 1 | 2;

/**
 * Access requirement expression.
 * - an item id: that item must be marked done
 * - `count:<category>:<n>`: at least n done items in that category (e.g. `count:grub:10`)
 * - `{ all: [...] }` / `{ any: [...] }`: combinations; `any` models alternative routes
 */
export type Req = string | { all: Req[] } | { any: Req[] };

export interface Cost {
	geo?: number;
	essence?: number;
	paleOre?: number;
	grubs?: number;
	/** Free text, e.g. "Rancid Egg" or "Shopkeeper's Key". */
	note?: string;
}

export type AreaId =
	| 'kings-pass'
	| 'dirtmouth'
	| 'forgotten-crossroads'
	| 'greenpath'
	| 'howling-cliffs'
	| 'fog-canyon'
	| 'fungal-wastes'
	| 'city-of-tears'
	| 'royal-waterways'
	| 'crystal-peak'
	| 'resting-grounds'
	| 'queens-gardens'
	| 'deepnest'
	| 'kingdoms-edge'
	| 'colosseum-of-fools'
	| 'the-hive'
	| 'ancient-basin'
	| 'the-abyss'
	| 'white-palace'
	| 'godhome';

export interface AreaDef {
	id: AreaId;
	name: string;
	aliases?: string[];
	summary: string;
	/** Typical way in. `any` lists alternative routes. Always guidance, never a hard rule. */
	requires?: Req;
	accessNote: string;
	/** Slug of the area page on hollowknightinteractivemap.com (same as id). */
	mapSlug: string;
	wiki: string;
	spoiler?: SpoilerTier;
	pack?: Pack;
}

export type CategoryId =
	| 'ability'
	| 'spell'
	| 'nail'
	| 'nail-art'
	| 'charm'
	| 'boss'
	| 'warrior'
	| 'dreamer'
	| 'dream-nail'
	| 'mask'
	| 'vessel'
	| 'ore'
	| 'notch'
	| 'grub'
	| 'root'
	| 'journal'
	| 'stag'
	| 'map'
	| 'bench'
	| 'travel'
	| 'key'
	| 'relic'
	| 'egg'
	| 'quest'
	| 'colosseum'
	| 'grimm'
	| 'ending'
	| 'pantheon'
	| 'hall-of-gods'
	| 'palace'
	| 'secret'
	| 'chest';

export interface CategoryDef {
	id: CategoryId;
	name: string;
	/** Short noun for one element, used in spoiler-free placeholders ("Undiscovered charm"). */
	noun: string;
	icon: string;
	description: string;
	/** Scope statement shown in the checklist header. */
	scope: string;
	/**
	 * Set when the category itself is a spoiler (that Dreamers exist, that there is a White Palace).
	 * Until the player knows about it, its elements show as "Something undiscovered" and the
	 * category name stays hidden. It is known once any element of it is marked, or `knownWhen`
	 * is met, or `area` is known.
	 */
	secret?: CategorySecret;
}

export interface CategorySecret {
	/** Progress after which the game has told the player about the category. */
	knownWhen?: Req;
	/** The category is known once this area is known (visited or something marked there). */
	area?: AreaId;
	/** Progress after which the game shows every element of the category (names and places). */
	revealWhen?: Req;
	/** Where in the game the player learns about it (for the dataset, not shown). */
	note: string;
}

export interface CharmInfo {
	number: number;
	notches: number;
	effect: string;
}

export interface BossInfo {
	/** How to find and start the fight. */
	encounter: string;
	dream?: boolean;
}

export interface JournalInfo {
	/** Kills needed to complete the Hunter's notes (0 = no kill count: recorded on first encounter, or by inspecting it for enemies that cannot be killed). */
	kills: number;
	/** True if the entry counts toward the Hunter's Mark / Keen Hunter / True Hunter. */
	required: boolean;
	note?: string;
}

export interface ItemDef {
	id: string;
	name: string;
	aliases?: string[];
	category: CategoryId;
	/** Sub-group label inside the category, e.g. "Sly's shop" or "Wanderer's Journal". */
	group?: string;
	area: AreaId;
	/** Further areas where it can be obtained or which it spans. */
	extraAreas?: AreaId[];
	/** Named sub-location such as "Ancestral Mound". */
	place?: string;
	/** What it is, in one or two sentences. */
	summary: string;
	/** Exact location and how to obtain it (Full guide level). */
	how: string;
	/** Hint (Hint level): more than the area, less than the full guide. Defaults to hints.ts. */
	hint?: string;
	/** Whisper (first ladder step): a few fragments, less than the hint. Defaults to whispers.ts. */
	whisper?: string;
	requires?: Req;
	/** Alternative routes, skips or uncertainty about the requirement. */
	reqNote?: string;
	/** Set when the access requirement is an approximation. */
	approx?: boolean;
	cost?: Cost;
	pack?: Pack;
	spoiler?: SpoilerTier;
	/** If set, explains how this can be permanently missed. */
	missable?: string;
	/** Id of a mutually exclusive choice group (see choices.ts). */
	choice?: string;
	/** Items that are necessarily done if this item is done (used by Quick setup). */
	implies?: string[];
	/** Marker ids on hollowknightinteractivemap.com. */
	markers?: string[];
	/** Wiki page title on hollowknight.wiki (underscored). Defaults to the name. */
	wiki?: string;
	/** Wiki file name of an illustration. Only linked, never embedded. */
	image?: string;
	/** Counts toward the Everything goal. Default true. */
	everything?: boolean;
	/** Multi-level items, e.g. journal entries or Hall of Gods statues. Level n = n steps done. */
	levels?: string[];
	charm?: CharmInfo;
	boss?: BossInfo;
	journal?: JournalInfo;
	/** Essence held by a Whispering Root or rewarded by a dream fight. */
	essence?: number;
}

/** A completion-percentage source. All entries together add up to exactly 112%. */
export type CompletionRule =
	| { kind: 'item'; item: string }
	| { kind: 'any'; items: string[] }
	| { kind: 'count'; category: CategoryId; atLeast: number };

export interface CompletionEntry {
	id: string;
	label: string;
	percent: number;
	/** Display group, e.g. "Bosses" or "Charms". */
	group: string;
	pack: Pack;
	rule: CompletionRule;
	note?: string;
}

export type AchievementRule =
	| { kind: 'item'; item: string }
	| { kind: 'all'; items: string[]; level?: number }
	| { kind: 'any'; items: string[] }
	| { kind: 'count'; category: CategoryId; atLeast: number; level?: number }
	| { kind: 'completion'; percent: number; ending: true }
	| { kind: 'and'; rules: AchievementRule[] }
	| { kind: 'manual' };

export type RunType = 'any' | 'steel-soul' | 'speedrun';

export interface AchievementDef {
	/** Stable id (Steam API key, lowercased). */
	id: string;
	steamKey: string;
	name: string;
	/** The in-game condition, in short form. */
	condition: string;
	/** How to get it (Full guide level). */
	how: string;
	hint: string;
	group: string;
	pack: Pack;
	/** Suggests when requirements look met. The achievement itself is always confirmed manually. */
	rule: AchievementRule;
	related: string[];
	run: RunType;
	spoiler: SpoilerTier;
	missable?: string;
	choice?: string;
	/** Achievements that cannot be earned on the same save as this one. */
	excludes?: string[];
}

export interface ChoiceOption {
	/** Item that represents taking this option. */
	item: string;
	label: string;
	consequence: string;
	/** Further items that only happen on this side of the choice. */
	includes?: string[];
}

export interface ChoiceDef {
	id: string;
	title: string;
	/** Spoiler-safe warning shown at every spoiler level. */
	safeWarning: string;
	description: string;
	area: AreaId;
	options: ChoiceOption[];
	/** Items worth doing before committing (all options). */
	doFirst: string[];
	achievements: string[];
	spoiler: SpoilerTier;
}

export interface PointOfNoReturn {
	id: string;
	title: string;
	safeWarning: string;
	description: string;
	/** Items whose completion is the irreversible step (any one of them). */
	triggers: string[];
	/** Items that must be done before `trigger`, or they are lost on this save. */
	doFirst: string[];
	spoiler: SpoilerTier;
}

export interface SourceDef {
	id: string;
	name: string;
	url: string;
	usedFor: string;
	license: string;
	reuse: string;
}
