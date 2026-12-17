/**
 * What the lists show: only what the player tracks (Tracker → settings.focus and achievements),
 * or everything. Tracked is the default; "Everything" lasts for the rest of the visit, on every
 * list, until switched back.
 */
import type { ItemDef } from '#lib/data/types.ts';
import { app } from '#lib/store/app.svelte.ts';
import { inFocus, makeFocus, type Focus } from '#lib/logic/companion.ts';
import { categoryName } from '#lib/logic/guide.ts';

export const trackView = $state<{ all: boolean }>({ all: false });

/** The player has chosen something to track. */
export const tracking = (): boolean => app.settings.focus.length > 0 || app.settings.trackAchievements;

/** The focus lists use now, or undefined to show everything. */
export function listFocus(): Focus | undefined {
	return trackView.all ? undefined : makeFocus(app.profile, app.settings.focus, app.settings.trackAchievements);
}

/** Items of a list limited to the focus (all of them when there is none). */
export const focusItems = (items: ItemDef[], focus: Focus | undefined): ItemDef[] => (focus ? items.filter((i) => inFocus(i, focus)) : items);

/** "Bosses, Charms, Achievements". */
export const trackLabel = (): string =>
	[...app.settings.focus.map((c) => categoryName(c, 0, app.profile)), ...(app.settings.trackAchievements ? ['Achievements'] : [])].join(', ');
