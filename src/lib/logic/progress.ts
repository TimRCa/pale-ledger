/**
 * User progress model. Kept separate from the game data: a profile only stores ids and numbers,
 * so dataset updates never break saved progress.
 */
import type { CategoryId, ItemDef } from '#lib/data/types.ts';
import { SCHEMA_VERSION } from '#lib/data/meta.ts';

export type ProfileKind = 'main' | 'steel-soul' | 'speedrun' | 'alternate' | 'custom';

export interface Profile {
	id: string;
	name: string;
	kind: ProfileKind;
	createdAt: number;
	updatedAt: number;
	/** Item id -> level reached (1 for single-step items, 1..n for multi-level items). Absent = 0. */
	items: Record<string, number>;
	/** Achievement id -> time it was confirmed by the player. */
	achievements: Record<string, number>;
	notes: Record<string, string>;
	favorites: string[];
	later: string[];
	lastCategory?: string;
	/** Where the player is now: set by opening an area, by the area picker, and by marking something while following. */
	lastArea?: string;
	/** Recent single marks, newest last (capped at LOG_MAX). Drives "this session", the recap and "new paths". */
	log?: LogEntry[];
	/** Follow-up suggestions the player waved off, as `source>item` (e.g. after a boss: its reward). */
	dismissed?: string[];
	/**
	 * What the player chose to see of things they have not found yet, remembered across the app:
	 * 1 = hint, 2 = full guide. Absent = spoiler-free. Keys: an item id, `ach:<id>` for an
	 * achievement, `area:<id>` for an area name, `warn:<id>` for a warning or choice.
	 */
	reveal?: Record<string, 1 | 2>;
	/** Set once the player has finished or skipped Quick setup. */
	setupDone?: boolean;
	schema: number;
}

export interface LogEntry {
	id: string;
	/** Level reached by this mark. */
	level: number;
	at: number;
}

export const LOG_MAX = 300;

export type SpoilerLevel = 0 | 1 | 2;

export interface Settings {
	/** No longer used: pages always open spoiler-free (lib/ui/spoil.svelte.ts). Kept so old backups load. */
	spoiler: SpoilerLevel;
	view: 'list' | 'grid';
	onlyCompletion: boolean;
	groupBy: 'category' | 'area';
	filter: StatusFilter;
	showExcluded: boolean;
	/** Categories the player chose to track (Tracker, and the filter on Here). Empty = not chosen yet. */
	focus: CategoryId[];
	/** Also track achievements (Tracker tiles, and on Here what still helps toward them). */
	trackAchievements: boolean;
	/** Here follows the area of whatever you mark. */
	follow: boolean;
	/** Ask the browser to keep the screen on while the app is open. */
	keepAwake: boolean;
	/** Spoiler protections the player lifted for the whole app (More → Spoiler protection). */
	lift: Lift;
}

/**
 * Global lifts of the spoiler protection. Off by default: the app starts as spoiler-free as it can.
 * `names` and `achievements` work like a page that always peeks at that level.
 */
export interface Lift {
	/** Always name categories, even before the game has mentioned them. */
	categories: boolean;
	/** Always show area names. */
	areas: boolean;
	/**
	 * Names of things not found yet, by spoiler tier: 0 = protection Full (only harmless names),
	 * 1 = Light (only the big story spoilers stay hidden), 2 = Off. Never names a secret category.
	 */
	names: SpoilerLevel;
	/** Names and conditions of achievements not earned yet, as for `names`. */
	achievements: SpoilerLevel;
}

export const NO_LIFT: Lift = { categories: false, areas: false, names: 0, achievements: 0 };

export type StatusFilter = 'all' | 'missing' | 'done' | 'available' | 'unavailable';

export const DEFAULT_SETTINGS: Settings = {
	spoiler: 0,
	view: 'list',
	onlyCompletion: false,
	groupBy: 'category',
	filter: 'all',
	showExcluded: true,
	focus: [],
	trackAchievements: false,
	follow: true,
	keepAwake: false,
	lift: { ...NO_LIFT }
};

export const PROFILE_KINDS: { kind: ProfileKind; label: string; description: string }[] = [
	{ kind: 'main', label: 'Main playthrough', description: 'Your main save, aiming for 112% and most achievements.' },
	{ kind: 'steel-soul', label: 'Steel Soul', description: 'Permadeath save for Steel Soul and Steel Heart.' },
	{ kind: 'speedrun', label: 'Speedrun', description: 'A timed run for Speedrun 1, Speedrun 2 and Speed Completion.' },
	{ kind: 'alternate', label: 'Alternate achievements', description: 'A second save for the other side of exclusive choices (Neglect, Banishment, Purity…).' },
	{ kind: 'custom', label: 'Custom', description: 'Any other save.' }
];

export function newId(): string {
	if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
	return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createProfile(name: string, kind: ProfileKind, now = Date.now()): Profile {
	return { id: newId(), name, kind, createdAt: now, updatedAt: now, items: {}, achievements: {}, notes: {}, favorites: [], later: [], schema: SCHEMA_VERSION };
}

export const maxLevel = (item: ItemDef): number => item.levels?.length ?? 1;

export function levelOf(p: Profile, id: string): number {
	return p.items[id] ?? 0;
}

export function isDone(p: Profile, item: ItemDef): boolean {
	return levelOf(p, item.id) >= maxLevel(item);
}

/** True when the item has reached at least `level` (defaults to fully done). */
export function reached(p: Profile, item: ItemDef, level?: number): boolean {
	const need = Math.min(level ?? maxLevel(item), maxLevel(item));
	return levelOf(p, item.id) >= need;
}
