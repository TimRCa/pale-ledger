/**
 * Bundled artwork: item icons and the world map (see scripts/fetch-art.mjs and README → Sources).
 * Everything here is served from static/art and precached, so it works offline.
 */
import { asset } from '$app/paths';
import { MARKER_POS, MARKER_ICON, MAP_SIZE } from '#lib/data/art.ts';
import { ITEM_ART, CATEGORY_WIKI_ART } from '#lib/data/wiki-art.ts';
import type { AchievementDef, CategoryId, ItemDef } from '#lib/data/types.ts';
import { achievementItems } from '#lib/logic/companion.ts';

export { MAP_SIZE };

/** Generic picture per category, for items without an icon of their own. */
const CATEGORY_PICTURE: Partial<Record<CategoryId, string>> = {
	ability: 'ability',
	spell: 'ability',
	'nail-art': 'ability-great-slash',
	nail: 'ability-nail-upgrades',
	charm: 'charm',
	boss: 'boss',
	warrior: 'warrior',
	dreamer: 'dreamer',
	'dream-nail': 'dreamer-dream-nail',
	mask: 'mask',
	vessel: 'vessel',
	ore: 'ore',
	notch: 'notch',
	grub: 'grub',
	root: 'root',
	stag: 'stag',
	map: 'cornifer',
	bench: 'bench',
	travel: 'tram',
	key: 'key',
	relic: 'seal',
	egg: 'egg',
	quest: 'npc',
	grimm: 'flame',
	secret: 'lore'
};

/** Category pictures that show one particular item (Mothwing Cloak, Great Slash, Dream Nail): not used for hidden items. */
const SPECIFIC = new Set(['ability', 'ability-great-slash', 'dreamer-dream-nail']);

type Asset = Parameters<typeof asset>[0];
const icon = (name: string) => asset(`art/icons/${name}.webp` as Asset);
const wiki = (name: string) => asset(`art/wiki/${name}.webp` as Asset);

/**
 * Picture for an item: its wiki picture (bosses, journal, …), else its own icon (from its first map marker that has one), else its category's,
 * else the category's wiki picture, else none. With `own = false` (item not revealed at the spoiler level) only the category picture.
 */
export function itemPicture(item: ItemDef, own = true): string | undefined {
	if (own) {
		if (ITEM_ART[item.id]) return wiki(ITEM_ART[item.id]);
		const n = (item.markers ?? []).map((m) => MARKER_ICON[m]).find(Boolean);
		if (n) return icon(n);
	}
	const c = CATEGORY_PICTURE[item.category];
	// A category picture that is also one item's own picture would give a hidden item away (or mislabel it): use the line icon.
	if (c && !(own === false && SPECIFIC.has(c))) return icon(c);
	if (c) return undefined;
	const w = CATEGORY_WIKI_ART[item.category];
	return w ? wiki(w) : undefined;
}

/** Map positions of an item (one per map marker that exists). */
export function itemPoints(item: ItemDef): [number, number][] {
	return (item.markers ?? []).map((m) => MARKER_POS[m]).filter(Boolean);
}

export const mapImage = { half: asset('art/map-half.webp' as Asset), full: asset('art/map-full.webp' as Asset) };

/**
 * Picture for an achievement: the picture of the item it is about (the category picture for
 * "collect n" achievements), or none for playthrough goals. `own = false` keeps it generic.
 */
export function achievementPicture(a: AchievementDef, own = true): string | undefined {
	const first = achievementItems(a)[0];
	if (!first) return undefined;
	return itemPicture(first, own && a.rule.kind !== 'count');
}
