import { describe, expect, it } from 'vitest';
import { canGoBack, homeTab, rootTab, step, type TabHistory } from '../../src/lib/ui/tabs.ts';

const start = (routeId: string): TabHistory => step({ tabs: [], index: -1 }, { kind: 'enter', routeId });
const push = (h: TabHistory, routeId: string) => step(h, { kind: 'push', routeId });
const tab = (h: TabHistory) => h.tabs[h.index];

describe('tabs and in-app history', () => {
	it('lights a tab on its own screens, and Areas under Checklist', () => {
		expect(rootTab('/')).toBe('here');
		expect(rootTab('/tracker')).toBe('tracker');
		expect(rootTab('/areas')).toBe('checklist');
		expect(rootTab('/item/[id]')).toBeNull();
		expect(rootTab('/areas/[area]')).toBeNull();
	});

	it('keeps the tab a screen was opened from', () => {
		let h = start('/tracker');
		h = push(h, '/item/[id]');
		expect(tab(h)).toBe('tracker');
		h = push(h, '/areas/[area]');
		expect(tab(h)).toBe('tracker');
		h = push(h, '/checklist');
		expect(tab(h)).toBe('checklist');
	});

	it('uses the natural tab for a screen opened directly', () => {
		expect(homeTab('/item/[id]')).toBe('checklist');
		expect(homeTab('/areas/[area]')).toBe('checklist');
		expect(homeTab('/achievements/[id]')).toBe('achievements');
		expect(homeTab('/more/completion')).toBe('more');
		expect(homeTab('/search')).toBe('here');
		expect(canGoBack(start('/item/[id]'))).toBe(false);
	});

	it('follows Back and Forward through what was visited', () => {
		let h = start('/');
		h = push(h, '/tracker');
		h = push(h, '/item/[id]');
		expect(canGoBack(h)).toBe(true);
		h = step(h, { kind: 'pop', routeId: '/tracker', delta: -1 });
		expect(tab(h)).toBe('tracker');
		h = step(h, { kind: 'pop', routeId: '/', delta: -1 });
		expect(tab(h)).toBe('here');
		expect(canGoBack(h)).toBe(false);
		h = step(h, { kind: 'pop', routeId: '/tracker', delta: 1 });
		expect(tab(h)).toBe('tracker');
	});

	it('a replaced screen is not a step back', () => {
		let h = start('/');
		h = push(h, '/checklist');
		h = step(h, { kind: 'replace', routeId: '/areas' });
		expect(h.tabs).toEqual(['here', 'checklist']);
		expect(tab(h)).toBe('checklist');
	});

	it('going back past what it knows (after a reload) starts again from that screen', () => {
		const h = step(start('/item/[id]'), { kind: 'pop', routeId: '/tracker', delta: -1 });
		expect(h).toEqual({ tabs: ['tracker'], index: 0 });
	});
});
