import { afterNavigate, goto } from '$app/navigation';
import { step, canGoBack, type Tab, type TabHistory } from './tabs.ts';

/**
 * In-app history: which tab is lit and whether Back can return to an earlier screen.
 * Call `trackHistory()` once, from the root layout.
 */
let history: TabHistory = { tabs: [], index: -1 };
let replacing = false;

export const nav = $state<{ tab: Tab; canGoBack: boolean }>({ tab: 'here', canGoBack: false });

export function trackHistory() {
	afterNavigate((n) => {
		const routeId = n.to?.route.id ?? null;
		if (n.type === 'enter') history = step(history, { kind: 'enter', routeId });
		else if (n.type === 'popstate') history = step(history, { kind: 'pop', routeId, delta: n.delta ?? -1 });
		else history = step(history, { kind: replacing ? 'replace' : 'push', routeId });
		replacing = false;
		nav.tab = history.tabs[history.index];
		nav.canGoBack = canGoBack(history);
	});
}

/** Go to `href` in place of the current screen, so Back skips it (a change of view, not a step deeper). */
export function replace(href: string) {
	replacing = true;
	// afterNavigate has already used the flag by the time goto settles; clear it either way, so a
	// navigation that never happened (same address, cancelled) cannot turn the next one into a replace.
	return goto(href, { replaceState: true }).finally(() => (replacing = false));
}

/**
 * Back, as Android's back gesture does it: to the screen this one was opened from. With nothing to
 * go back to (opened from a link or after a reload), up to `parent` instead, replacing this screen.
 */
export function back(parent: string) {
	if (nav.canGoBack) window.history.back();
	else void replace(parent);
}
