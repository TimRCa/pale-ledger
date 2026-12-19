import type { ItemDef } from '#lib/data/types.ts';

/**
 * What one tap on a list's mark does, in words: the accessible name of a list checkbox or an image
 * card's mark. A thing with levels names the level the tap marks ("Mark Vengefly: Encountered,
 * level 1 of 2"), so a tap is never read as finishing what has more levels; at the last level the
 * tap takes every level back.
 */
export function markLabel(name: string, item: ItemDef, level: number, max: number): string {
	if (max <= 1) return `${level ? 'Unmark' : 'Mark'} ${name}`;
	if (level >= max) return `Unmark ${name}, all ${max} levels`;
	return `Mark ${name}: ${item.levels?.[level] ?? `level ${level + 1}`}, level ${level + 1} of ${max}`;
}

/** The level a thing has reached, in words ("Encountered"), or undefined before the first. */
export const levelReached = (item: ItemDef, level: number): string | undefined => (level > 0 ? (item.levels?.[level - 1] ?? `Level ${level}`) : undefined);

/** The level the next tap marks, in words ("Notes complete"). */
export const nextLevel = (item: ItemDef, level: number): string => item.levels?.[level] ?? `Level ${level + 1}`;
