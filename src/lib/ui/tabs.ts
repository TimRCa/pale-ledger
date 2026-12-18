/**
 * Which bottom-nav tab a screen belongs to, and the in-app history that Back follows.
 *
 * Pure: no SvelteKit imports, so the rules can be unit-tested. `history.svelte.ts` wires them to
 * navigation.
 */

export type Tab = 'here' | 'tracker' | 'checklist' | 'achievements' | 'more';

/** The screens each tab opens on. Areas is the Checklist's "By area" view. */
const ROOTS: Record<string, Tab> = {
	'/': 'here',
	'/tracker': 'tracker',
	'/checklist': 'checklist',
	'/areas': 'checklist',
	'/achievements': 'achievements',
	'/more': 'more'
};

/** The tab a tab's own screen lights, or null for a screen any tab can open (an item, an area, Search…). */
export function rootTab(routeId: string | null | undefined): Tab | null {
	return (routeId && ROOTS[routeId]) || null;
}

/**
 * The tab a screen belongs to when it was opened directly (a link from outside, a reload), so
 * there is no tab it was opened from.
 */
export function homeTab(routeId: string | null | undefined): Tab {
	const id = routeId ?? '/';
	const root = rootTab(id);
	if (root) return root;
	if (id.startsWith('/checklist') || id.startsWith('/areas') || id.startsWith('/item')) return 'checklist';
	if (id.startsWith('/achievements')) return 'achievements';
	if (id.startsWith('/more')) return 'more';
	return 'here';
}

/** The tab of each in-app history entry, and where we are in it. */
export interface TabHistory {
	tabs: Tab[];
	index: number;
}

export type Step =
	/** The app opened on this screen (first load or reload). */
	| { kind: 'enter'; routeId: string | null }
	/** A link or `goto`: a new entry, or one that replaces the current entry. */
	| { kind: 'push' | 'replace'; routeId: string | null }
	/** Back or forward through history, by `delta` entries. */
	| { kind: 'pop'; routeId: string | null; delta: number };

/**
 * The next history after a navigation. A screen opened from another keeps that screen's tab lit;
 * a tab's own screen lights that tab.
 */
export function step(h: TabHistory, s: Step): TabHistory {
	const from = h.tabs[h.index];
	if (s.kind === 'enter') return { tabs: [homeTab(s.routeId)], index: 0 };
	if (s.kind !== 'pop') {
		const tab = rootTab(s.routeId) ?? from ?? homeTab(s.routeId);
		const keep = s.kind === 'push' ? h.index + 1 : Math.max(h.index, 0);
		const tabs = [...h.tabs.slice(0, keep), tab];
		return { tabs, index: tabs.length - 1 };
	}
	const index = h.index + s.delta;
	// Before the first entry we know of (history from before a reload): start again from here.
	if (index < 0) return { tabs: [homeTab(s.routeId)], index: 0 };
	const tabs = [...h.tabs];
	tabs[index] ??= rootTab(s.routeId) ?? homeTab(s.routeId);
	return { tabs, index };
}

/** True when Back can return to an earlier screen of this app rather than leave it. */
export const canGoBack = (h: TabHistory) => h.index > 0;
