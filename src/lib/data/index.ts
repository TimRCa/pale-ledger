/**
 * Dataset registry. Everything the app knows about the game is exported from here.
 */
import type { CategoryId, ItemDef, AreaId } from './types';
import { AREAS, AREA_BY_ID } from './areas';
import { CATEGORIES, CATEGORY_BY_ID } from './categories';
import { ABILITY_ITEMS } from './items/abilities';
import { CHARM_ITEMS } from './items/charms';
import { BOSS_ITEMS } from './items/bosses';
import { MASK_ITEMS, VESSEL_ITEMS, ORE_ITEMS, NOTCH_ITEMS, ROOT_ITEMS, GRUB_ITEMS } from './items/collectibles';
import { RELIC_ITEMS, EGG_ITEMS, CHEST_ITEMS } from './items/relics';
import { KEY_ITEMS, MAP_ITEMS, STAG_ITEMS, BENCH_ITEMS, TRAVEL_ITEMS } from './items/world';
import { QUEST_ITEMS, WORLD_ITEMS } from './items/quests';
import { COLOSSEUM_ITEMS, GRIMM_ITEMS, ENDING_ITEMS, PANTHEON_ITEMS, GODHOME_ITEMS, HALL_OF_GODS_ITEMS, PALACE_ITEMS } from './items/endgame';
import { JOURNAL_ITEMS } from './items/journal';
import { COMPLETION, COMPLETION_MAX } from './completion';
import { ACHIEVEMENTS } from './achievements';
import { CHOICES, POINTS_OF_NO_RETURN } from './choices';
import { SOURCES } from './sources';
import { DATA_VERSION, SCHEMA_VERSION, ID_ALIASES } from './meta';

export const ITEMS: ItemDef[] = [
	...ABILITY_ITEMS,
	...CHARM_ITEMS,
	...BOSS_ITEMS,
	...MASK_ITEMS,
	...VESSEL_ITEMS,
	...ORE_ITEMS,
	...NOTCH_ITEMS,
	...GRUB_ITEMS,
	...ROOT_ITEMS,
	...JOURNAL_ITEMS,
	...STAG_ITEMS,
	...MAP_ITEMS,
	...BENCH_ITEMS,
	...TRAVEL_ITEMS,
	...KEY_ITEMS,
	...RELIC_ITEMS,
	...EGG_ITEMS,
	...CHEST_ITEMS,
	...QUEST_ITEMS,
	...COLOSSEUM_ITEMS,
	...GRIMM_ITEMS,
	...ENDING_ITEMS,
	...PANTHEON_ITEMS,
	...GODHOME_ITEMS,
	...HALL_OF_GODS_ITEMS,
	...PALACE_ITEMS,
	...WORLD_ITEMS
];

export const ITEM_BY_ID: Map<string, ItemDef> = new Map(ITEMS.map((i) => [i.id, i]));

export const ITEMS_BY_CATEGORY: Map<CategoryId, ItemDef[]> = new Map(CATEGORIES.map((c) => [c.id, ITEMS.filter((i) => i.category === c.id)]));

export const ITEMS_BY_AREA: Map<AreaId, ItemDef[]> = new Map(
	AREAS.map((a) => [a.id, ITEMS.filter((i) => i.area === a.id || i.extraAreas?.includes(a.id))])
);

export const ACHIEVEMENT_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));
export const CHOICE_BY_ID = new Map(CHOICES.map((c) => [c.id, c]));

export {
	AREAS,
	AREA_BY_ID,
	CATEGORIES,
	CATEGORY_BY_ID,
	COMPLETION,
	COMPLETION_MAX,
	ACHIEVEMENTS,
	CHOICES,
	POINTS_OF_NO_RETURN,
	SOURCES,
	DATA_VERSION,
	SCHEMA_VERSION,
	ID_ALIASES
};
export { inGameOrder, hasInGameOrder, journalEntry } from './order';
export { CHARM_INVENTORY_ORDER } from './items/charms';
export type * from './types';
