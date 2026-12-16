/**
 * Bundled artwork: item icons and the world map (see scripts/fetch-art.mjs and README → Sources).
 * Everything here is served from static/art and precached, so it works offline.
 */
import { asset } from '$app/paths';
import { MARKER_POS, MARKER_ICON, MAP_SIZE } from '#lib/data/art.ts';
import { ITEM_ART } from '#lib/data/boss-art.ts';
import type { CategoryId, ItemDef } from '#lib/data/types.ts';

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

type Asset = Parameters<typeof asset>[0];
const icon = (name: string) => asset(`art/icons/${name}.webp` as Asset);

/**
 * Picture for an item: its boss picture, else its own icon (from its first map marker that has one), else its category's,
 * else none. With `own = false` (item not revealed at the spoiler level) only the category picture.
 */
export function itemPicture(item: ItemDef, own = true): string | undefined {
	if (own) {
		if (ITEM_ART[item.id]) return asset(`art/bosses/${ITEM_ART[item.id]}.webp` as Asset);
		const n = (item.markers ?? []).map((m) => MARKER_ICON[m]).find(Boolean);
		if (n) return icon(n);
	}
	const c = CATEGORY_PICTURE[item.category];
	return c ? icon(c) : undefined;
}

/** Map positions of an item (one per map marker that exists). */
export function itemPoints(item: ItemDef): [number, number][] {
	return (item.markers ?? []).map((m) => MARKER_POS[m]).filter(Boolean);
}

export const mapImage = { half: asset('art/map-half.webp' as Asset), full: asset('art/map-full.webp' as Asset) };
