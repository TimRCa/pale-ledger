/**
 * The order the game itself shows things in, for lists a player checks against their own save.
 * Charms follow the inventory grid; fights follow the Hunter's Journal.
 */
import type { CategoryId, ItemDef } from './types';
import { CHARM_INVENTORY_ORDER } from './items/charms';
import { JOURNAL_ITEMS } from './items/journal';

/** Fights whose journal entry is not `hj-` plus the rest of their id, mostly second versions that share one. */
const JOURNAL_ENTRY: Record<string, string> = {
	'boss-hornet-protector': 'hj-hornet',
	'boss-hornet-sentinel': 'hj-hornet',
	'boss-enraged-guardian': 'hj-crystal-guardian',
	'boss-watcher-knights': 'hj-watcher-knight',
	'boss-collector': 'hj-the-collector',
	'boss-oblobbles': 'hj-oblobble',
	'boss-zote-colosseum': 'hj-zote',
	'boss-failed-champion': 'hj-false-knight',
	'boss-soul-tyrant': 'hj-soul-master',
	'boss-lost-kin': 'hj-broken-vessel'
};

const JOURNAL_POS = new Map(JOURNAL_ITEMS.map((j, n) => [j.id, n]));

/** The journal entry a fight is recorded under, if it has one (the Dreamers do not). */
export function journalEntry(item: ItemDef): string | undefined {
	const id = JOURNAL_ENTRY[item.id] ?? 'hj-' + item.id.replace(/^(boss|warrior)-/, '');
	return JOURNAL_POS.has(id) ? id : undefined;
}

function position(item: ItemDef): number {
	if (item.charm) return CHARM_INVENTORY_ORDER.indexOf(item.charm.number);
	const entry = journalEntry(item);
	return entry ? JOURNAL_POS.get(entry)! : Infinity;
}

const IN_GAME: CategoryId[] = ['charm', 'boss', 'warrior'];

/** Whether the game lists this category in a fixed order of its own. */
export const hasInGameOrder = (category: CategoryId): boolean => IN_GAME.includes(category);

/**
 * Sort items as the game lists them, where it has a fixed order. Items that share a place
 * (Unbreakable and fragile charms, a fight and its dream version) and items with no place
 * keep their dataset order.
 */
export function inGameOrder(category: CategoryId, items: readonly ItemDef[]): ItemDef[] {
	if (!hasInGameOrder(category)) return [...items];
	return items
		.map((item, n) => ({ item, n, p: position(item) }))
		.sort((a, b) => (a.p === b.p ? a.n - b.n : a.p - b.p))
		.map((x) => x.item);
}
