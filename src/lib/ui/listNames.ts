import type { ItemDef } from '#lib/data/types.ts';

/** "Statue: Gruz Mother" → kind "Statue", rest "Gruz Mother". */
const COLON = /^(.+?): (.+)$/;
/** "Grub (West Crossroads, acid pool)" → kind "Grub", rest "West Crossroads, acid pool". */
const PAREN = /^(.+?) \((.+)\)$/;

/**
 * The part of each name that tells the things in one list apart, when every name in it starts
 * with the same kind ("Statue: …", "Bench: …", "Grub (…)", "Wanderer's Journal (…)"): the page
 * title or the section heading says the kind once. A name in brackets is shortened only when what
 * is in the brackets is the thing's place, so "Mask Shard (Brooding Mawlek)" never becomes a boss.
 * Tried over the whole list, then (`byGroup`) over each group. Only names, never what is shown: a
 * row uses its short name only while its real name is known.
 */
export function shortNames(items: ItemDef[], byGroup: boolean): Map<string, string> {
	const out = new Map<string, string>();
	const take = (set: ItemDef[]) => {
		if (set.length < 2) return false;
		for (const [re, placed] of [
			[COLON, false],
			[PAREN, true]
		] as const) {
			const parts = set.map((i) => i.name.match(re));
			const kind = parts[0]?.[1];
			if (!kind || !parts.every((m, n) => m && m[1] === kind && (!placed || m[2] === set[n].place))) continue;
			set.forEach((i, n) => out.set(i.id, parts[n]![2]));
			return true;
		}
		return false;
	};
	if (take(items) || !byGroup) return out;
	const groups = new Map<string, ItemDef[]>();
	for (const i of items) groups.set(i.group ?? '', [...(groups.get(i.group ?? '') ?? []), i]);
	for (const set of groups.values()) take(set);
	return out;
}

/** The percent toward 112% every thing in the list counts, when they all count the same (R32); otherwise 0. */
export function uniformPoints(items: ItemDef[], points: (id: string) => number): number {
	if (!items.length) return 0;
	const first = points(items[0].id);
	return first > 0 && items.every((i) => points(i.id) === first) ? first : 0;
}
