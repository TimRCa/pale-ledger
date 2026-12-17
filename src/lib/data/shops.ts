import type { ItemDef } from './types';

/**
 * Shops whose stock the game shows by name before you buy it. Once the player has bought
 * something in a shop (marked one of its items), the rest of what it sells at that point is
 * known: they stood in front of it. What a shop sells "at that point" is what its items'
 * requirements allow, e.g. Sly's extra stock after the Shopkeeper's Key.
 *
 * Shops that only hand out rewards one at a time (the Grubfather, the Seer) are not listed: the
 * game never shows their rewards ahead.
 */
export interface ShopDef {
	id: string;
	name: string;
	/** Item `group` labels sold here. */
	groups: string[];
	/** Further items sold here that carry another group (or none). */
	items?: string[];
}

export const SHOPS: ShopDef[] = [
	{ id: 'sly', name: 'Sly', groups: ["Sly's shop"], items: ['key-simple-key-sly', 'key-elegant-key', 'key-lumafly-lantern'] },
	{ id: 'iselda', name: 'Iselda', groups: ["Iselda's shop", "Iselda's tools", "Iselda's pins"] },
	{ id: 'salubra', name: 'Salubra', groups: ["Salubra's shop"] },
	{ id: 'leg-eater', name: 'Leg Eater', groups: ["Leg Eater's shop"] }
];

/** The shop an item is sold in, if any. */
export function shopOf(item: ItemDef): ShopDef | undefined {
	return SHOPS.find((s) => (item.group && s.groups.includes(item.group)) || s.items?.includes(item.id));
}
