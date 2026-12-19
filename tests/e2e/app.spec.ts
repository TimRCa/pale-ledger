import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const CHARM = 'Thorns of Agony';

async function ready(page: Page, path = '/') {
	await page.goto(path);
	await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
}

/** Resolves once the active profile in IndexedDB has the item marked. */
async function storedLevel(page: Page, id: string) {
	return page.evaluate(
		(id) =>
			new Promise<number>((resolve) => {
				const r = indexedDB.open('pale-ledger');
				r.onsuccess = () => {
					const all = r.result.transaction('profiles').objectStore('profiles').getAll();
					all.onsuccess = () => resolve(Math.max(0, ...all.result.map((p: { items: Record<string, number> }) => p.items[id] ?? 0)));
				};
			}),
		id
	);
}

/**
 * Resolves once every write the app has started has reached IndexedDB. A read-write transaction over
 * both stores runs only after earlier overlapping ones have committed; twice, for a write the app
 * queues behind another. A control shows its new state at once and saves a moment later, and a full
 * reload in that moment drops the save (no in-app navigation does), so tests wait for this first.
 */
async function saved(page: Page) {
	for (let i = 0; i < 2; i++)
		await page.evaluate(
			() =>
				new Promise<void>((resolve, reject) => {
					const r = indexedDB.open('pale-ledger');
					r.onsuccess = () => {
						const tx = r.result.transaction(['profiles', 'meta'], 'readwrite');
						tx.oncomplete = () => {
							r.result.close();
							resolve();
						};
						tx.onerror = () => reject(tx.error);
					};
				})
		);
}

/**
 * Whether every save in IndexedDB has Quick setup put away. A control shows its new state at once
 * and saves a moment later; a full reload in that moment drops the save (no in-app navigation does),
 * so a test waits for the save before it reloads.
 */
async function storedSetupDone(page: Page) {
	return page.evaluate(
		() =>
			new Promise<boolean>((resolve) => {
				const r = indexedDB.open('pale-ledger');
				r.onsuccess = () => {
					const all = r.result.transaction('profiles').objectStore('profiles').getAll();
					all.onsuccess = () => resolve(all.result.every((p: { setupDone?: boolean }) => p.setupDone === true));
				};
			}),
		undefined
	);
}

/** Resolves to the `names` protection of the active save in IndexedDB (-1 while unanswered). */
async function storedNames(page: Page) {
	return page.evaluate(
		() =>
			new Promise<number>((resolve) => {
				const r = indexedDB.open('pale-ledger');
				r.onsuccess = () => {
					const all = r.result.transaction('profiles').objectStore('profiles').getAll();
					all.onsuccess = () => resolve(Math.max(-1, ...all.result.map((p: { lift?: { names: number } }) => p.lift?.names ?? -1)));
				};
			}),
		undefined
	);
}

const QUESTION = 'Have you played Hollow Knight before?';

/** Answers the question on Here a new save starts with. "Yes, a little" names everything but the big story spoilers. */
async function played(page: Page, answer: 'No, first time' | 'Yes, a little' = 'Yes, a little') {
	await ready(page, '/');
	await page.getByRole('group', { name: QUESTION }).getByRole('button', { name: new RegExp(`^${answer}`) }).click();
	await expect(page.getByRole('group', { name: QUESTION })).toHaveCount(0);
	await expect.poll(() => storedNames(page)).toBe(answer === 'Yes, a little' ? 1 : 0);
}

async function markCharm(page: Page) {
	await played(page);
	await ready(page, '/checklist/charm');
	const btn = page.getByRole('button', { name: `Mark ${CHARM}` });
	await btn.click();
	await expect(page.getByRole('button', { name: `Unmark ${CHARM}` })).toHaveAttribute('aria-pressed', 'true');
	await expect.poll(() => storedLevel(page, 'charm-thorns-of-agony')).toBe(1);
}

test('every main screen renders without errors or sideways scrolling', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(String(e)));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
	for (const path of ['/', '/tracker', '/checklist', '/checklist/charm', '/checklist/journal', '/areas', '/areas/greenpath', '/achievements', '/achievements/fk_defeat', '/item/charm-grubsong', '/search', '/more', '/more/profiles', '/more/setup', '/more/completion', '/more/everything', '/more/choices', '/more/backup', '/more/saved', '/more/about']) {
		await ready(page, path);
		const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
		expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
	}
	expect(errors).toEqual([]);
});

test('bottom navigation reaches all five tabs', async ({ page }) => {
	await ready(page);
	const nav = page.getByRole('navigation', { name: 'Main' });
	for (const [label, url] of [['Tracker', /\/tracker$/], ['Checklist', /\/checklist$/], ['Achievements', /\/achievements$/], ['More', /\/more$/], ['Here', /\/$/]] as const) {
		await nav.getByRole('link', { name: label }).click();
		await expect(page).toHaveURL(url);
	}
});

test('one-tap toggle, undo and persistence across reload', async ({ page }) => {
	await markCharm(page);
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(page.getByRole('button', { name: `Mark ${CHARM}` })).toHaveAttribute('aria-pressed', 'false');

	await page.getByRole('button', { name: `Mark ${CHARM}` }).click();
	await expect.poll(() => storedLevel(page, 'charm-thorns-of-agony')).toBe(1);
	await page.reload();
	await expect(page.getByRole('button', { name: `Unmark ${CHARM}` })).toHaveAttribute('aria-pressed', 'true');

	await ready(page, '/tracker');
	await expect(page.getByText('111% to go for 112%.')).toBeVisible();
});

test('Here follows the player and opens hints step by step', async ({ page }) => {
	await ready(page, '/');
	await expect(page.getByRole('heading', { name: "King's Pass" })).toBeVisible();
	await ready(page, '/item/ability-mothwing-cloak');
	await page.getByRole('button', { name: 'Got it', exact: true }).click();
	await ready(page, '/');
	await expect(page.getByRole('heading', { name: 'Greenpath' })).toBeVisible();
	await expect(page.getByText(/This session|Welcome back/)).toHaveCount(0);
	const card = page.locator('article.hint').first();
	// The first step is a whisper: a few fragments, never the answer.
	await expect(card.getByRole('button', { name: /^Hint for/ })).toHaveCount(0);
	await card.getByRole('button', { name: /^Whisper for/ }).click();
	await expect(card.locator('p.whisper')).toBeVisible();
	await card.getByRole('button', { name: /^Hint for/ }).click();
	// From the hint straight back to spoiler-free, without the full guide.
	await card.getByRole('button', { name: /^Hide again/ }).click();
	await expect(card.getByRole('button', { name: /^Full guide for/ })).toHaveCount(0);
	// Hiding takes the whisper back too.
	await expect(card.getByRole('button', { name: /^Whisper for/ })).toBeVisible();
	await card.getByRole('button', { name: /^Whisper for/ }).click();
	await card.getByRole('button', { name: /^Hint for/ }).click();
	await card.getByRole('button', { name: /^Full guide for/ }).click();
	await expect(card.getByRole('button', { name: /^Hide again/ })).toBeVisible();
	await expect(card.getByRole('button', { name: /^Full guide for/ })).toHaveCount(0);
	// The opened guide is remembered, also after leaving the page.
	await saved(page);
	await page.reload();
	await expect(page.locator('article.hint').first().getByRole('button', { name: /^Hide again/ })).toBeVisible();
	await page.getByRole('button', { name: 'Change' }).click();
	await page.getByRole('dialog', { name: 'Where are you?' }).getByRole('button', { name: /Forgotten Crossroads/ }).click();
	await expect(page.getByRole('heading', { name: 'Forgotten Crossroads' })).toBeVisible();
});

test('Here offers one thing at a time, brings a waiting one forward, and folds the rest under Further', async ({ page }) => {
	await played(page);
	const offer = page.getByRole('region', { name: 'In reach here' });
	await expect(offer.locator('article.hint')).toHaveCount(1);
	const wait = offer.getByRole('button', { name: /^Bring forward: / }).first();
	const name = (await wait.getAttribute('aria-label'))!.replace('Bring forward: ', '');
	await wait.click();
	await expect(offer.locator('article.hint .name')).toHaveText(name);
	// Everything beyond this place waits, folded.
	await expect(page.getByText('Where next')).toHaveCount(0);
	await page.getByRole('button', { name: /^Further/ }).click();
	await expect(page.getByText('Where next')).toBeVisible();
});

test('tracker shows a chosen subset and marks from a tile', async ({ page }) => {
	await played(page);
	await ready(page, '/tracker');
	await page.getByRole('button', { name: /Bosses & charms/ }).click();
	await page.getByRole('button', { name: /^Track 5 categories/ }).click();
	await expect(page.getByRole('region', { name: 'Charms' })).toBeVisible();
	// Quests come along with every set.
	await expect(page.getByRole('region', { name: 'NPC quests & choices' })).toBeVisible();
	await expect(page.getByRole('region', { name: 'Grubs' })).toHaveCount(0);
	await page.getByRole('button', { name: /^Wayward Compass: not done/ }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Got it' }).click();
	await expect.poll(() => storedLevel(page, 'charm-wayward-compass')).toBe(1);
	await page.keyboard.press('Escape');
	await expect(page.getByRole('button', { name: /^Wayward Compass: done/ })).toBeVisible();
	await ready(page, '/');
	await expect(page.getByRole('button', { name: /^Tracked: Charms, Bosses/ })).toHaveAttribute('aria-pressed', 'true');
});

test('the tracked subset applies in every list until Everything is chosen', async ({ page }) => {
	await ready(page, '/tracker');
	await page.getByRole('button', { name: /Bosses & charms/ }).click();
	await page.getByRole('button', { name: /^Track 5 categories/ }).click();
	await ready(page, '/checklist');
	await expect(page.getByRole('link', { name: /^Charms/ })).toBeVisible();
	await expect(page.getByRole('link', { name: /^Grubs/ })).toHaveCount(0);
	// What the list shows is in List options; Tune carries a dot while the list is narrowed.
	await page.getByRole('button', { name: /^List options: only what you track/ }).click();
	await page.getByRole('dialog').getByRole('radio', { name: 'Everything' }).click();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('link', { name: /^Grubs/ })).toBeVisible();
	await expect(page.getByRole('button', { name: 'List options', exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'List options', exact: true }).click();
	await page.getByRole('dialog').getByRole('radio', { name: 'What you track' }).click();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('link', { name: /^Grubs/ })).toHaveCount(0);
	await ready(page, '/areas/forgotten-crossroads');
	await expect(page.getByText(/more not tracked/)).toBeVisible();
	await ready(page, '/achievements');
	await expect(page.getByText(/more not tracked/)).toBeVisible();
});

test('achievements as tracker tiles: looks earned, confirm from the tile', async ({ page }) => {
	await ready(page, '/item/boss-false-knight');
	await page.getByRole('button', { name: 'Got it', exact: true }).click();
	await ready(page, '/');
	const earned = page.getByRole('region', { name: 'Looks earned' });
	await expect(earned).toContainText('Falsehood');
	// What it is for, right on Here, with hint and guide a tap away.
	await expect(earned).toContainText('Defeat the False Knight');
	await expect(earned.getByRole('button', { name: 'Hint for Falsehood' })).toBeVisible();

	await ready(page, '/tracker');
	await page.getByRole('group', { name: 'Categories to track' }).getByRole('button', { name: 'Achievements' }).click();
	await page.getByRole('button', { name: /^Track 1 category/ }).click();
	const section = page.getByRole('region', { name: 'Achievements' });
	await section.getByRole('button', { name: /^Falsehood: looks earned/ }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Confirm unlocked' }).click();
	await page.keyboard.press('Escape');
	await expect(section.getByRole('button', { name: /^Falsehood: unlocked/ })).toBeVisible();
	await ready(page, '/');
	await expect(page.getByRole('region', { name: 'Looks earned' })).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Tracked: Achievements' })).toHaveAttribute('aria-pressed', 'true');
});

test('charm loadout before a boss stays hidden until asked for', async ({ page }) => {
	await ready(page, '/item/charm-grubsong');
	await page.getByRole('button', { name: 'Got it', exact: true }).click();
	await ready(page, '/item/boss-false-knight');
	await expect(page.getByRole('region', { name: 'Charm loadout' })).toHaveCount(0);
	await page.getByRole('button', { name: /Charm loadout/ }).click();
	const box = page.getByRole('region', { name: 'Charm loadout' });
	await expect(box).toContainText('Grubsong');
	await expect(box).toContainText('1/3 notches');
	await box.getByRole('button', { name: 'Hide' }).click();
	await expect(box).toHaveCount(0);
});

test('reset progress starts a profile over and can be undone', async ({ page }) => {
	await markCharm(page);
	await ready(page, '/more/profiles');
	await page.getByRole('button', { name: /^Edit / }).first().click();
	await page.getByRole('button', { name: 'Reset progress' }).click();
	const panel = page.getByRole('group', { name: 'Reset progress' });
	await panel.getByRole('button', { name: 'Reset progress' }).click();
	await expect.poll(() => storedLevel(page, 'charm-thorns-of-agony')).toBe(0);
	await expect(page.getByText(/Main playthrough · 0%/)).toBeVisible();
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect.poll(() => storedLevel(page, 'charm-thorns-of-agony')).toBe(1);
});

test('new paths after a mark says what opened up and can be closed', async ({ page }) => {
	await ready(page, '/item/ability-mantis-claw');
	await page.getByRole('button', { name: 'Got it', exact: true }).click();
	await ready(page, '/');
	const card = page.getByRole('region', { name: 'New paths' });
	await expect(card).toContainText('Mantis Claw opened new paths');
	await card.getByRole('button', { name: 'Hide new paths' }).click();
	await expect(card).toHaveCount(0);
	await ready(page, '/');
	await expect(page.getByText(/opened new paths/)).toHaveCount(0);
});

test('after a boss, Here asks about its reward without naming it', async ({ page }) => {
	await ready(page, '/item/boss-mantis-lords');
	await page.getByRole('button', { name: 'Got it', exact: true }).click();
	await ready(page, '/');
	const box = page.getByRole('region', { name: /After Mantis Lords/ });
	await expect(box).toContainText('A charm from this fight');
	await expect(box).not.toContainText('Mark of Pride');
	await box.getByRole('button', { name: 'Show names' }).click();
	await expect(box).toContainText('Mark of Pride');
	await box.getByRole('button', { name: 'Got Mark of Pride' }).click();
	await expect.poll(() => storedLevel(page, 'charm-mark-of-pride')).toBe(1);
	// Once marked it is no longer asked about (the box goes away when nothing else is left).
	await expect(box.filter({ hasText: 'Mark of Pride' })).toHaveCount(0);
});

test('live search finds items by name and alias', async ({ page }) => {
	await played(page);
	await ready(page, '/search');
	await page.getByRole('searchbox', { name: 'Search' }).fill('thorns');
	await expect(page.getByRole('link', { name: new RegExp(CHARM) }).first()).toBeVisible();
});

test('backup export and import restore progress on a fresh device', async ({ page, browser }, info) => {
	await markCharm(page);
	await ready(page, '/more/backup');
	const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download backup/ }).click()]);
	const file = info.outputPath('backup.json');
	await download.saveAs(file);
	const backup = JSON.parse(await readFile(file, 'utf8'));
	expect(backup.format).toBe('pale-ledger-backup');
	expect(backup.profiles[0].items['charm-thorns-of-agony']).toBe(1);

	// A brand-new browser context has empty storage, like a new phone.
	const fresh = await browser.newContext({ ...info.project.use });
	const other = await fresh.newPage();
	other.on('dialog', (d) => d.accept());
	await ready(other, '/checklist/charm');
	// A new device starts fully protected; the save brings its own protection along.
	await expect(other.getByRole('button', { name: /^Mark Undiscovered charm/ }).first()).toBeVisible();
	await expect(other.getByRole('button', { name: `Mark ${CHARM}` })).toHaveCount(0);
	await ready(other, '/more/backup');
	await other.locator('#file').setInputFiles(file);
	await other.getByRole('button', { name: 'Replace all' }).click();
	await expect(other.getByText(/Imported 1 profile/)).toBeVisible();
	await ready(other, '/checklist/charm');
	await expect(other.getByRole('button', { name: `Unmark ${CHARM}` })).toBeVisible();
	await fresh.close();
});

test('works offline after the first visit', async ({ page, context }) => {
	await ready(page, '/');
	await page.evaluate(async () => {
		await navigator.serviceWorker.ready;
	});
	// Reload so the now-active service worker controls the page.
	await page.reload();
	await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
	await markCharm(page);
	await expect.poll(() => storedLevel(page, 'charm-thorns-of-agony')).toBe(1);

	await context.setOffline(true);
	await page.reload();
	await expect(page.getByRole('button', { name: `Unmark ${CHARM}` })).toBeVisible();
	await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Achievements' }).click();
	await expect(page).toHaveURL(/\/achievements$/);
	// A deep link that was never opened online still loads from the cached shell.
	await page.goto('/item/charm-grubsong');
	await expect(page.getByRole('heading', { name: 'Grubsong' })).toBeVisible();
	await context.setOffline(false);
});

test('a thing remembers its own spoiler level; list peeks reset on a new page', async ({ page }) => {
	await ready(page, '/item/charm-lifeblood-core');
	await expect(page.getByRole('heading', { level: 1 })).not.toContainText('Lifeblood Core');
	// Its own steps, the same ladder as on Here: spoiler-free until asked, then whisper, hint, full guide.
	const own = page.getByRole('region', { name: 'Guide' });
	await expect(own.getByRole('button', { name: /^Hide again/ })).toHaveCount(0);
	await own.getByRole('button', { name: /^Whisper for/ }).click();
	await expect(own.locator('p.whisper')).toBeVisible();
	await expect(page.getByRole('heading', { level: 1 })).not.toContainText('Lifeblood Core');
	await own.getByRole('button', { name: /^Hint for/ }).click();
	await own.getByRole('button', { name: /^Full guide for/ }).click();
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Lifeblood Core');
	await expect(page.getByRole('heading', { name: 'How to get it' })).toBeVisible();
	await saved(page);
	await page.reload();
	await expect(page.getByRole('heading', { name: 'How to get it' })).toBeVisible();
	await page.getByRole('region', { name: 'Guide' }).getByRole('button', { name: /^Hide again/ }).click();
	await expect(page.getByRole('heading', { name: 'Where' })).toBeVisible();
	await expect(page.getByRole('heading', { level: 1 })).not.toContainText('Lifeblood Core');

	await ready(page, '/checklist/charm');
	const list = page.getByRole('radiogroup', { name: 'Spoilers' });
	await list.getByRole('radio', { name: 'Full guide' }).click();
	await expect(page.getByText('Lifeblood Core').first()).toBeVisible();
	await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Tracker' }).click();
	await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Checklist' }).click();
	await page.getByRole('link', { name: /Charms/ }).first().click();
	await expect(page.getByRole('radiogroup', { name: 'Spoilers' }).getByRole('radio', { name: 'Spoiler-free' })).toHaveAttribute('aria-checked', 'true');
	await expect(page.getByText('Lifeblood Core')).toHaveCount(0);
});

test('warnings open hint and full guide in place', async ({ page }) => {
	await ready(page, '/areas/greenpath');
	const card = page.getByRole('article', { name: 'A choice with consequences' }).filter({ hasText: 'boastful knight' });
	await expect(card).not.toContainText("Zote's fate");
	await card.getByRole('button', { name: /^Hint for/ }).click();
	const open = page.getByRole('article', { name: "Zote's fate" });
	await expect(open).toBeVisible();
	await open.getByRole('button', { name: /^Full guide for/ }).click();
	await expect(open.locator('.option')).toHaveCount(2);
	await open.getByRole('button', { name: /^Hide again/ }).click();
	await expect(card).toBeVisible();
	await expect(page).toHaveURL(/areas\/greenpath/);
});

test('a warning link opens that warning on the choices page', async ({ page }) => {
	await ready(page, '/more/choices?focus=zote-fate');
	const card = page.locator('#c-zote-fate');
	await expect(card).toHaveClass(/focus/);
	await expect(card).toBeInViewport();
	await expect(card).not.toContainText("Zote's fate");
	await card.getByRole('button', { name: 'Show details' }).click();
	await expect(card).toContainText("Zote's fate");
	await card.getByRole('button', { name: 'Hide details' }).click();
	await expect(card).not.toContainText("Zote's fate");
});

test('a secret category stays unnamed until the game tells you, and Here can still mark it', async ({ page }) => {
	await ready(page, '/checklist');
	await expect(page.getByRole('link', { name: /Dreamers/ })).toHaveCount(0);
	await expect(page.getByRole('link', { name: /Undiscovered category/ }).first()).toBeVisible();

	await ready(page, '/');
	const find = page.getByRole('searchbox', { name: 'Find something to mark' });
	await find.fill('herr');
	const quick = page.getByRole('region', { name: 'Mark something you got' });
	await expect(quick.getByRole('button', { name: 'Mark Something undiscovered' })).toBeVisible();
	await expect(quick).not.toContainText('Herrah');
	await find.fill('herrah');
	await quick.getByRole('button', { name: 'Mark Herrah the Beast' }).click();
	await expect(quick.getByRole('button', { name: 'Unmark Herrah the Beast' })).toHaveAttribute('aria-pressed', 'true');

	// Marking one Dreamer tells you the category; the others keep their names hidden until the Dream Nail.
	await ready(page, '/checklist/dreamer');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dreamers');
	await expect(page.getByText('Undiscovered dreamer').first()).toBeVisible();
	await ready(page, '/item/dn-dream-nail');
	await page.getByRole('button', { name: 'Got it', exact: true }).click();
	await ready(page, '/checklist/dreamer');
	await expect(page.getByText('Monomon the Teacher')).toBeVisible();
});

test('a first playthrough hides even harmless names, and one tap shows only the name', async ({ page }) => {
	await played(page, 'No, first time');
	await ready(page, '/checklist/charm');
	await expect(page.getByRole('button', { name: `Mark ${CHARM}` })).toHaveCount(0);
	await expect(page.getByRole('button', { name: /^Mark Undiscovered charm/ }).first()).toBeVisible();

	await ready(page, '/');
	const card = page.locator('article.hint').first();
	await expect(card.locator('.name')).toContainText('Undiscovered');
	await card.getByRole('button', { name: /^Show the name of this/ }).click();
	await expect(card.locator('a.name')).not.toContainText('Undiscovered');
	// Only the name: the whisper is still unheard, and Hide takes the name back.
	await expect(card.getByRole('button', { name: /^Whisper for/ })).toBeVisible();
	await saved(page);
	await page.reload();
	await expect(page.locator('article.hint').first().locator('a.name')).not.toContainText('Undiscovered');
	await page.locator('article.hint').first().getByRole('button', { name: /^Hide again/ }).click();
	await expect(page.locator('article.hint').first().getByRole('button', { name: /^Show the name of this/ })).toBeVisible();
});

test('a card on Here never names an area the save has not found', async ({ page }) => {
	await played(page, 'No, first time');
	// Far enough to be offered things in Deepnest and Kingdom's Edge, without having been to either.
	for (const id of ['ability-mothwing-cloak', 'ability-mantis-claw', 'ability-crystal-heart', 'spell-desolate-dive']) {
		await ready(page, `/item/${id}`);
		await page.getByRole('button', { name: 'Got it', exact: true }).click();
		await expect.poll(() => storedLevel(page, id)).toBe(1);
	}
	await ready(page, '/');
	const folded = page.locator('main button[aria-expanded="false"]');
	while (await folded.count()) await folded.first().click();
	for (const [id, area] of [['hj-belfly', "Kingdom's Edge"], ['hj-husk-hornhead', 'Deepnest']]) {
		const card = page.locator('article.hint').filter({ has: page.locator(`a.art[href="/item/${id}"]`) });
		await expect(card).toHaveCount(1);
		await expect(card.locator('.sub')).toContainText('Undiscovered area');
		await expect(card).toContainText('Somewhere in an undiscovered area.');
		await expect(card).not.toContainText(area);
	}
	await expect(page.locator('main')).not.toContainText(/Kingdom's Edge|Deepnest/);
});

test('the Quick setup banner goes once you mark something, or when closed', async ({ page, browser }) => {
	const banner = (p: Page) => p.getByRole('link', { name: /Already playing\?/ });
	await markCharm(page);
	await ready(page, '/');
	await expect(banner(page)).toHaveCount(0);

	const fresh = await browser.newPage();
	await played(fresh);
	await expect(banner(fresh)).toBeVisible();
	await fresh.getByRole('button', { name: 'Hide Quick setup' }).click();
	await expect(banner(fresh)).toHaveCount(0);
	await expect.poll(() => storedSetupDone(fresh)).toBe(true);
	await fresh.reload();
	await expect(fresh.getByRole('navigation', { name: 'Main' })).toBeVisible();
	await expect(banner(fresh)).toHaveCount(0);
	await fresh.close();
});

test('a new save asks whether you have played before, and Quick setup asks before showing names', async ({ page }) => {
	await played(page, 'No, first time');
	await ready(page, '/more/setup');
	const ask = page.getByRole('region', { name: 'Show names?' });
	await expect(ask).toBeVisible();
	await expect(page.getByText('Mothwing Cloak')).toHaveCount(0);
	await ask.getByRole('button', { name: 'Show names' }).click();
	await expect(page.getByText('Mothwing Cloak')).toBeVisible();

	await ready(page, '/more/profiles');
	await page.getByRole('button', { name: 'Add profile' }).click();
	await page.getByRole('button', { name: /^Steel Soul/ }).click();
	const q = page.getByRole('group', { name: QUESTION });
	await expect(q.getByRole('button', { name: /^Yes, a little/ })).toHaveAttribute('aria-pressed', 'true');
	await page.getByRole('button', { name: 'Create and set up' }).click();
	await expect(page).toHaveURL(/\/more\/setup$/);
	// Names show right away for someone who has played before.
	await expect(page.getByText('Mothwing Cloak')).toBeVisible();
});

test('spoiler protections can be lifted for this save in More', async ({ page }) => {
	const nav = page.getByRole('navigation', { name: 'Main' });
	await ready(page, '/more');
	const box = page.getByRole('region', { name: 'Spoiler protection' });
	// On means protected: switching it off lifts the protection.
	const off = box.getByRole('switch', { name: 'Secret categories' });
	await expect(off).toHaveAttribute('aria-checked', 'true');
	await off.click();
	await expect(off).toHaveAttribute('aria-checked', 'false');
	await nav.getByRole('link', { name: 'Checklist' }).click();
	await expect(page.getByRole('link', { name: /Dreamers/ })).toBeVisible();
	await nav.getByRole('link', { name: 'More' }).click();
	const all = page.getByRole('region', { name: 'Spoiler protection' }).getByRole('radiogroup', { name: 'Things not found yet' }).getByRole('radio', { name: 'Off' });
	await all.click();
	await expect(all).toHaveAttribute('aria-checked', 'true');
	await nav.getByRole('link', { name: 'Checklist' }).click();
	await page.getByRole('link', { name: /Dreamers/ }).click();
	await expect(page.getByText('Herrah the Beast')).toBeVisible();
	// Settings survive a reload.
	await saved(page);
	await page.reload();
	await expect(page.getByText('Herrah the Beast')).toBeVisible();
});

/* ------------------------------------------------------------------ navigation shell (REDESIGN-PLAN.md, phase 1) */

const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' });

test('Back returns to the screen a thing was opened from, where you were, with its tab lit', async ({ page }) => {
	await played(page);
	await ready(page, '/tracker');
	await page.getByRole('button', { name: /Recommended/ }).click();
	await page.getByRole('button', { name: /^Track \d+ categories/ }).click();
	const tile = page.getByRole('button', { name: /^Wayward Compass: not done/ });
	await tile.scrollIntoViewIfNeeded();
	const y = await page.evaluate(() => window.scrollY);
	expect(y).toBeGreaterThan(200);
	await tile.click();
	await page.getByRole('dialog').getByRole('link', { name: /All details/ }).click();
	await expect(page).toHaveURL(/\/item\/charm-wayward-compass$/);
	// An item opened from the Tracker keeps the Tracker lit.
	await expect(nav(page).getByRole('link', { name: 'Tracker' })).toHaveAttribute('aria-current', 'true');
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(page).toHaveURL(/\/tracker$/);
	await expect(nav(page).getByRole('link', { name: 'Tracker' })).toHaveAttribute('aria-current', 'page');
	await expect(page.getByRole('dialog')).toBeHidden();
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(y - 60);
	expect(await page.evaluate(() => window.scrollY)).toBeLessThan(y + 60);
});

test('Back keeps a list filter but always resets the spoiler level', async ({ page }) => {
	await ready(page, '/achievements');
	await page.getByRole('button', { name: 'Missing', exact: true }).click();
	await page.getByRole('radiogroup', { name: 'Spoilers' }).getByRole('radio', { name: 'Hint' }).click();
	await page.getByRole('link', { name: /^Completion Achieve/ }).click();
	await expect(page).toHaveURL(/\/achievements\/.+/);
	await expect(nav(page).getByRole('link', { name: 'Achievements' })).toHaveAttribute('aria-current', 'true');
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(page).toHaveURL(/\/achievements$/);
	await expect(page.getByRole('button', { name: 'Missing', exact: true })).toHaveAttribute('aria-pressed', 'true');
	await expect(page.getByRole('radiogroup', { name: 'Spoilers' }).getByRole('radio', { name: 'Spoiler-free' })).toHaveAttribute('aria-checked', 'true');

	// The same with the system back gesture.
	await ready(page, '/checklist/charm');
	await page.getByRole('radiogroup', { name: 'Spoilers' }).getByRole('radio', { name: 'Full guide' }).click();
	await page.locator('a.main').first().click();
	await expect(page).toHaveURL(/\/item\//);
	await page.goBack();
	await expect(page).toHaveURL(/\/checklist\/charm$/);
	await expect(page.getByRole('radiogroup', { name: 'Spoilers' }).getByRole('radio', { name: 'Spoiler-free' })).toHaveAttribute('aria-checked', 'true');
});

test('a screen opened directly goes up to its parent, replacing itself', async ({ page }) => {
	await ready(page, '/more/completion');
	const entries = await page.evaluate(() => history.length);
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(page).toHaveURL(/\/more$/);
	// Up replaced the screen: the system back gesture will not bring it back.
	expect(await page.evaluate(() => history.length)).toBe(entries);
	await expect(nav(page).getByRole('link', { name: 'More' })).toHaveAttribute('aria-current', 'page');
	await ready(page, '/item/charm-grubsong');
	await expect(nav(page).getByRole('link', { name: 'Checklist' })).toHaveAttribute('aria-current', 'true');
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(page).toHaveURL(/\/checklist\/charm$/);
});

test('Areas is the Checklist by area: its tab, its switch, and no row in More', async ({ page }) => {
	await ready(page, '/');
	await nav(page).getByRole('link', { name: 'Checklist' }).click();
	await expect(page).toHaveURL(/\/checklist$/);
	await page.getByRole('tab', { name: 'By area' }).click();
	await expect(page).toHaveURL(/\/areas$/);
	await expect(page.getByRole('tab', { name: 'By area' })).toHaveAttribute('aria-selected', 'true');
	await expect(nav(page).getByRole('link', { name: 'Checklist' })).toHaveAttribute('aria-current', 'page');
	await expect(page.getByRole('region', { name: 'World map' })).toBeVisible();
	// Switching view replaced the screen: Back leaves the Checklist.
	await page.goBack();
	await expect(page).toHaveURL(/\/$/);
	// The Checklist tab now opens on the view last used.
	await nav(page).getByRole('link', { name: 'Checklist' }).click();
	await expect(page).toHaveURL(/\/areas$/);
	await page.getByRole('link', { name: /Greenpath/ }).first().click();
	await expect(nav(page).getByRole('link', { name: 'Checklist' })).toHaveAttribute('aria-current', 'true');
	await ready(page, '/more');
	await expect(page.getByRole('link', { name: /Areas & world map/ })).toHaveCount(0);
});

test('the save pill switches saves in one tap', async ({ page }) => {
	await played(page);
	await ready(page, '/more/profiles');
	await page.getByRole('button', { name: 'Add profile' }).click();
	await page.getByRole('textbox', { name: 'Profile name' }).fill('Steel Soul run');
	await page.getByRole('button', { name: 'Create and set up' }).click();
	await expect(page).toHaveURL(/\/more\/setup$/);
	await page.getByRole('button', { name: /^Save: Steel Soul run/ }).click();
	const sheet = page.getByRole('dialog', { name: 'Switch save' });
	await expect(sheet.getByRole('radio', { name: /Steel Soul run/ })).toHaveAttribute('aria-checked', 'true');
	await sheet.getByRole('radio', { name: /^Main playthrough/ }).click();
	await expect(sheet).toBeHidden();
	await expect(page.getByRole('button', { name: /^Save: Main playthrough/ })).toBeVisible();
	await expect(page.getByRole('status')).toContainText('Now on Main playthrough');
	await page.getByRole('button', { name: /^Save: Main playthrough/ }).click();
	await page.getByRole('dialog', { name: 'Switch save' }).getByRole('link', { name: 'Manage profiles' }).click();
	await expect(page).toHaveURL(/\/more\/profiles$/);
});

/* ------------------------------------------------------------------ shared controls (REDESIGN-PLAN.md, phase 2) */

/**
 * Controls on screen whose target is under 48px: the box, grown by a `.hit` ::after, clipped by any
 * ancestor that hides overflow. Links in running text, and requirement names in a card's bulleted list
 * (not a thing's own page, which lists them as rows), are exempt.
 */
async function smallTargets(page: Page) {
	return page.evaluate(() => {
		const out: string[] = [];
		for (const el of document.querySelectorAll<HTMLElement>('button, a[href], [role=radio], [role=tab], [role=switch], input:not(.sr-only), select, textarea')) {
			if (el.closest('dialog:not([open])') || el.closest('ul.missing:not(.rows)')) continue;
			if (el.closest('dialog[open]') === null && document.querySelector('dialog[open]')) continue;
			const r = el.getBoundingClientRect();
			const cs = getComputedStyle(el);
			if (!r.width || !r.height || cs.visibility === 'hidden') continue;
			if (el.tagName === 'A' && cs.display === 'inline' && el.closest('p')) continue;
			let [x0, y0, x1, y1] = [r.left, r.top, r.right, r.bottom];
			const a = getComputedStyle(el, '::after');
			if (a.content !== 'none' && a.position === 'absolute' && cs.overflow === 'visible') {
				const ax = r.left + parseFloat(cs.borderLeftWidth) + parseFloat(a.left);
				const ay = r.top + parseFloat(cs.borderTopWidth) + parseFloat(a.top);
				[x0, y0, x1, y1] = [Math.min(x0, ax), Math.min(y0, ay), Math.max(x1, ax + parseFloat(a.width)), Math.max(y1, ay + parseFloat(a.height))];
			}
			for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
				const ps = getComputedStyle(p);
				if (ps.overflowY === 'visible') continue;
				const pr = p.getBoundingClientRect();
				[y0, y1] = [Math.max(y0, pr.top), Math.min(y1, pr.bottom)];
			}
			if (y1 - y0 < 47 || x1 - x0 < 47) out.push(`${(el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 40)}: ${Math.round(x1 - x0)}×${Math.round(y1 - y0)}`);
		}
		return out;
	});
}

test('every control is a 48px target, drawn or not', async ({ page }) => {
	await played(page);
	await ready(page, '/tracker');
	await page.getByRole('button', { name: /Bosses & charms/ }).click();
	await page.getByRole('button', { name: /^Track 5 categories/ }).click();
	for (const path of ['/', '/checklist', '/checklist/charm', '/checklist/journal', '/areas', '/areas/greenpath', '/achievements', '/achievements/fk_defeat', '/item/charm-grubsong', '/more', '/more/profiles']) {
		await ready(page, path);
		expect(await smallTargets(page), `small targets on ${path}`).toEqual([]);
	}
	// And inside the sheets: List options and Switch save.
	await ready(page, '/checklist/charm');
	await page.getByRole('button', { name: /^List options/ }).click();
	await expect(page.getByRole('dialog', { name: 'List options' })).toBeVisible();
	expect(await smallTargets(page), 'small targets in List options').toEqual([]);
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog', { name: 'List options' })).toBeHidden();
	await page.getByRole('button', { name: /^Save: / }).click();
	await expect(page.getByRole('dialog', { name: 'Switch save' })).toBeVisible();
	expect(await smallTargets(page), 'small targets in Switch save').toEqual([]);
});

test('one marking control: Got it fills as Done on a thing, Confirm unlocked turns gold on an achievement', async ({ page }) => {
	await ready(page, '/item/charm-grubsong');
	const got = page.getByRole('button', { name: 'Got it', exact: true });
	await expect(got).toHaveAttribute('aria-pressed', 'false');
	await got.click();
	const done = page.getByRole('button', { name: 'Done', exact: true });
	await expect(done).toHaveAttribute('aria-pressed', 'true');
	await expect.poll(() => storedLevel(page, 'charm-grubsong')).toBe(1);
	// Pressing Done again takes the mark back, with an undo on the way.
	await done.click();
	await expect(page.getByRole('button', { name: 'Got it', exact: true })).toHaveAttribute('aria-pressed', 'false');

	await ready(page, '/achievements/fk_defeat');
	await page.getByRole('button', { name: 'Confirm unlocked' }).click();
	await expect(page.getByRole('button', { name: 'Unlocked', exact: true })).toHaveAttribute('aria-pressed', 'true');
	// The achievement page uses the same steps as Here: no whisper, Hint first.
	const how = page.locator('section.how');
	await expect(how.getByRole('button', { name: /^Whisper for/ })).toHaveCount(0);
	await how.getByRole('button', { name: /^Hint for/ }).click();
	await expect(how.getByRole('button', { name: /^Hide again/ })).toBeVisible();
});

test('List options narrows a list and says so; the spoiler level stays one tap away', async ({ page }) => {
	await ready(page, '/checklist/charm');
	await expect(page.getByRole('radiogroup', { name: 'Spoilers' })).toBeVisible();
	const tune = page.getByRole('button', { name: /^List options/ });
	await expect(tune).toHaveAccessibleName('List options');
	await expect(page.locator('.section-title')).toHaveCount(0);
	await tune.click();
	const sheet = page.getByRole('dialog');
	await sheet.getByRole('switch', { name: '112% only' }).click();
	await expect(sheet.getByRole('switch', { name: '112% only' })).toHaveAttribute('aria-checked', 'true');
	await sheet.getByRole('switch', { name: 'Group by area' }).click();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
	// Tune carries the dot, and the count says what the list leaves out.
	await expect(page.getByRole('button', { name: 'List options: 112% only' })).toBeVisible();
	await expect(page.locator('p.count')).toContainText(/of \d+ done · 112% only/);
	await expect(page.locator('.section-title').first()).toBeVisible();
	// The Checklist's own view is not a list option: switching it does not regroup this list.
	await ready(page, '/checklist');
	await page.getByRole('tab', { name: 'By area' }).click();
	await page.getByRole('tab', { name: 'By category' }).click();
	await ready(page, '/checklist/charm');
	await expect(page.locator('.section-title').first()).toBeVisible();
});

test('a thing with levels shows Journal pips, not a fraction', async ({ page }) => {
	await played(page);
	await ready(page, '/checklist/journal');
	const mark = page.getByRole('button', { name: 'Mark Vengefly: Encountered, level 1 of 2' });
	await mark.click();
	const part = page.getByRole('button', { name: 'Mark Vengefly: Notes complete, level 2 of 2' });
	await expect(part).toHaveAttribute('aria-pressed', 'false');
	await expect(part.locator('.pips i')).toHaveCount(2);
	await expect(part.locator('.pips i.on')).toHaveCount(1);
	await expect(part).not.toContainText('1/2');
});

/* ------------------------------------------------------------------ category lists */

/** The names of the areas the Areas list hides on this save. */
async function hiddenAreas(page: Page) {
	await ready(page, '/areas');
	const shown = await page.locator('main a').allInnerTexts();
	const all = ["King's Pass", 'Dirtmouth', 'Forgotten Crossroads', 'Greenpath', 'Howling Cliffs', 'Fog Canyon', 'Fungal Wastes', 'City of Tears', 'Royal Waterways', 'Crystal Peak', 'Resting Grounds', "Queen's Gardens", 'Deepnest', "Kingdom's Edge", 'Colosseum of Fools', 'The Hive', 'Ancient Basin', 'The Abyss', 'White Palace', 'Godhome'];
	const hidden = all.filter((a) => !shown.some((t) => t.split('\n')[0] === a));
	expect(hidden.length).toBeGreaterThan(3);
	return hidden;
}

/** Every word the rows of a list say, seen or heard: their text and accessible names. */
async function everyWord(page: Page) {
	return page.evaluate(() => {
		const rows = [...document.querySelectorAll('main .info > .muted, main .info > .scope, main .row-item, main .card-item, main .sec, dialog .jump-row')];
		const out = rows.map((r) => r.textContent ?? '');
		for (const r of rows) for (const el of [r, ...r.querySelectorAll('[aria-label], [title]')]) out.push(el.getAttribute('aria-label') ?? '', el.getAttribute('title') ?? '');
		return out.join('\n');
	});
}

test('lists never name an area the save has not found, in a sub-line, a name or a label', async ({ page }) => {
	// It walks most of the app's lists.
	test.slow();
	await played(page, 'No, first time');
	const hidden = await hiddenAreas(page);
	for (const path of ['/checklist/charm', '/checklist/grub', '/checklist/mask', '/checklist/boss', '/checklist/relic', '/checklist/bench', '/checklist/stag', '/checklist/ability', '/checklist/ending', '/checklist/quest', '/checklist/grimm']) {
		await ready(page, path);
		// The Scope note too, opened.
		await page.locator('main button.info').click();
		await expect(page.locator('main .info > .scope')).toBeVisible();
		const words = await everyWord(page);
		for (const a of hidden) expect(words, `${a} on ${path}`).not.toContain(a);
		// Nor do the description and Scope name what the rows keep hidden.
		const copy = await page.locator('main .info').innerText();
		for (const n of ['Void Heart', 'Kingsoul', 'Carefree Melody', "King's Brand", 'Stag Nest', 'Embrace the Void', 'Sealed Siblings', 'Dream No More', 'Delicate Flower', 'Troupe Master Grimm'])
			expect(copy, `${n} on ${path}`).not.toContain(n);
	}
	// A heading never names a questline the save hides: such sections are one, at the end.
	await ready(page, '/checklist/quest');
	const heads = await page.locator('.sec .lab').allTextContents();
	for (const n of ['Delicate Flower', 'Zote', 'Nailsmith', 'Millibelle']) expect(heads, n).not.toContain(n);
	expect(heads.at(-1)).toBe('Undiscovered quest steps');
	expect(await everyWord(page)).not.toContain('Delicate Flower');
	// A category named after a place waits for it, like White Palace.
	await ready(page, '/checklist/colosseum');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Undiscovered category');
	// Names shown, areas still protected: a name that says where a thing is waits for its place.
	await ready(page, '/more');
	await page.getByRole('radiogroup', { name: 'Things not found yet' }).getByRole('radio', { name: 'Off' }).click();
	await expect(page.getByRole('switch', { name: /^Area names/ })).toHaveAttribute('aria-checked', 'true');
	for (const path of ['/checklist/map', '/checklist/stag', '/checklist/bench', '/checklist/travel', '/checklist/grub', '/checklist/root', '/checklist/relic']) {
		await ready(page, path);
		await expect(page.locator('.row-item').first()).toBeVisible();
		const words = await everyWord(page);
		for (const a of hidden) expect(words, `${a} on ${path}`).not.toContain(a);
	}
	await ready(page, '/checklist/stag');
	await expect(page.getByText('Stag Station: Distant Village')).toHaveCount(0);
	await expect(page.getByText('Undiscovered stag station').first()).toBeVisible();
	// Search shares the rows.
	await ready(page, '/search');
	// Typed again if the page took it before it was ready.
	await expect(async () => {
		await page.getByRole('searchbox', { name: 'Search' }).fill('map');
		await expect(page.locator('.row-item').first()).toBeVisible({ timeout: 1500 });
	}).toPass();
	const words = await everyWord(page);
	for (const a of hidden) expect(words, `${a} in Search`).not.toContain(a);
});

test('a category list says a shared percent and a shared kind once', async ({ page }) => {
	await played(page);
	await ready(page, '/checklist/charm');
	await expect(page.locator('p.count')).toContainText('each counts 1% toward 112%');
	await expect(page.locator('.row-item:not(.done) .badge', { hasText: '%' })).toHaveCount(0);
	await page.getByRole('button', { name: `Mark ${CHARM}` }).click();
	await expect(page.locator('.row-item.done .badge.gold', { hasText: '1%' })).toHaveCount(1);
	// Where things count differently, every row that counts keeps its badge.
	await ready(page, '/checklist/boss');
	await expect(page.locator('p.count')).not.toContainText('each counts');
	expect(await page.locator('.row-item:not(.done) .badge', { hasText: '%' }).count()).toBeGreaterThan(5);
	// Grubs lead with their place; the full name is still what is read out and marked.
	await ready(page, '/checklist/grub');
	const row = page.locator('.row-item', { has: page.getByRole('button', { name: 'Mark Grub (West Crossroads, acid pool)' }) });
	await expect(row.locator('.name [aria-hidden]')).toHaveText('West Crossroads, acid pool');
	await expect(row.getByRole('link')).toHaveAccessibleName(/^Grub \(West Crossroads, acid pool\)/);
	await expect(row.locator('.sub')).toHaveText('Forgotten Crossroads');
	// The filter chips fade where they scroll on a phone.
	const chips = page.locator('.chips.filters');
	if (await chips.evaluate((el) => el.scrollWidth > el.clientWidth + 2)) await expect(chips).toHaveClass(/fade-r/);
	else await expect(chips).not.toHaveClass(/fade-r/);
});

test('a thing with levels says which level a tap marks, never Got it while levels remain', async ({ page }) => {
	await played(page);
	await ready(page, '/checklist/journal');
	await page.getByRole('button', { name: 'Mark Vengefly: Encountered, level 1 of 2' }).click();
	const row = page.locator('.row-item', { has: page.getByRole('button', { name: /^Mark Vengefly: Notes complete/ }) });
	await expect(row.locator('.sub')).toContainText('Next: Notes complete');
	await page.getByRole('button', { name: /^List options/ }).click();
	await page.getByRole('dialog').getByRole('radio', { name: /Images/ }).click();
	await page.keyboard.press('Escape');
	const card = page.getByRole('button', { name: /^Mark Vengefly: Notes complete, level 2 of 2/ });
	await expect(card).toContainText('Level 2');
	// The plus says the level is still to come; Done and Got it carry none.
	await expect(card.locator('.act svg')).toHaveCount(1);
	await expect(page.getByRole('button', { name: /^Mark Crawlid$/ })).toContainText('Got it');
	await expect(page.getByRole('button', { name: /^Mark Vengefly King: Encountered/ })).toContainText('Level 1');
	await card.click();
	await expect(page.getByRole('button', { name: 'Unmark Vengefly, all 2 levels' })).toContainText('Done');
	await page.getByRole('button', { name: /^List options/ }).click();
	await page.getByRole('dialog').getByRole('radio', { name: /Compact/ }).click();
	await page.keyboard.press('Escape');
});

/** Scrolls the page slowly, as a thumb nudging the list to see one more row (well under a flick's speed). */
async function nudge(page: Page, dy: number) {
	const steps = Math.ceil(Math.abs(dy) / 5);
	for (let i = 0; i < steps; i++) {
		await page.mouse.wheel(0, Math.sign(dy) * 5);
		await page.waitForTimeout(40);
	}
	await page.waitForTimeout(350);
}

/** Scrolls the page by small steps, as a thumb does. */
async function flick(page: Page, dy: number) {
	const steps = Math.ceil(Math.abs(dy) / 40);
	for (let i = 0; i < steps; i++) {
		await page.mouse.wheel(0, Math.sign(dy) * 40);
		await page.waitForTimeout(16);
	}
	await page.waitForTimeout(350);
}

test('the list header steps aside while reading down and comes back on the way up, moving nothing', async ({ page }) => {
	await played(page);
	await ready(page, '/checklist/relic');
	const head = page.locator('.controls');
	await page.mouse.move(180, 400);
	const row = page.locator('.row-item').nth(14);
	const docTop = () => row.evaluate((el) => el.getBoundingClientRect().top + scrollY);
	const before = await docTop();
	await flick(page, 900);
	await expect(head).toHaveClass(/away/);
	expect(await docTop(), 'a row stays where it was in the page').toBe(before);
	// A heading holds its section under the top bar, with its count.
	const held = page.locator('.sec.stuck');
	await expect(held).toHaveCount(1);
	const bar = await page.locator('header.top').evaluate((el) => el.getBoundingClientRect().bottom);
	expect(Math.abs((await held.boundingBox())!.y - bar)).toBeLessThan(2);
	// A slow nudge back up, to see a row cut off at the top, leaves the header away: it would cover that row.
	await nudge(page, -60);
	await expect(head).toHaveClass(/away/);
	// A little further, or a quick flick up, brings the spoiler level and filters back, the heading under them.
	await nudge(page, -30);
	await expect(head).not.toHaveClass(/away/);
	await flick(page, 300);
	await expect(head).toHaveClass(/away/);
	await flick(page, -60);
	await expect(head).not.toHaveClass(/away/);
	await expect(page.getByRole('radiogroup', { name: 'Spoilers' })).toBeInViewport();
	const h = (await head.boundingBox())!;
	expect(Math.abs((await held.boundingBox())!.y - (h.y + h.height))).toBeLessThan(2);
	expect(await docTop()).toBe(before);
	// A tap that lands where the header was, in the moment it stepped aside, marks nothing: it was aimed at the header.
	const x = await page.locator('button.check').first().evaluate((el) => el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2);
	const y = h.y + h.height - 20;
	const marked = () => page.locator('button.check[aria-pressed=true]').count();
	const was = await marked();
	// High in the uncovered band: a row, before the held heading slides up over it. The finger is
	// already there and comes down at once, so a busy test machine cannot run out the guard.
	await page.mouse.move(x, h.y + 30);
	await page.evaluate(
		() =>
			new Promise<void>((done) => {
				scrollBy(0, 80);
				const wait = () => (document.querySelector('.controls.away') ? done() : requestAnimationFrame(wait));
				wait();
			})
	);
	await page.mouse.down();
	// Nor does the row answer the press as if it were taken.
	await expect(page.locator('.row-item[data-held]')).toHaveCount(1);
	expect(await page.locator('.row-item[data-held] .box').evaluate((el) => getComputedStyle(el).transform)).toBe('none');
	await page.mouse.up();
	await page.waitForTimeout(300);
	expect(await marked(), 'no mark from a tap on the moving header').toBe(was);
	await expect(page.locator('[data-held]')).toHaveCount(0);
	// The same spot a moment later is a checkbox like any other.
	await page.waitForTimeout(400);
	await page.mouse.click(x, y);
	await expect.poll(marked).toBe(was + 1);
	await page.mouse.click(x, y);
	await expect.poll(marked).toBe(was);
	// A tap on the header as it comes back is taken at once: the filters are never held back.
	await flick(page, 600);
	await expect(head).toHaveClass(/away/);
	await flick(page, -60);
	const notYet = page.getByRole('button', { name: 'Not yet' });
	await notYet.click();
	await expect(notYet).toHaveAttribute('aria-pressed', 'true');
	// The keyboard reaches the filters wherever the list is.
	await flick(page, 600);
	await expect(head).toHaveClass(/away/);
	await page.getByRole('button', { name: 'Missing' }).focus();
	await expect(head).not.toHaveClass(/away/);
	// At the top of the page it is simply the top of the page.
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(200);
	await expect(head).not.toHaveClass(/away/);
});

test('a section heading opens Jump to, which goes straight to a section', async ({ page }) => {
	await played(page);
	await ready(page, '/checklist/relic');
	await page.mouse.move(180, 400);
	await page.evaluate(() => window.scrollTo(0, document.querySelectorAll('section.grp')[1].getBoundingClientRect().top + scrollY));
	await flick(page, 200);
	const held = page.locator('.sec.stuck');
	await expect(held).toContainText('Hallownest Seal');
	await held.getByRole('button').click();
	const sheet = page.getByRole('dialog', { name: 'Jump to' });
	await expect(sheet.getByRole('button')).toHaveCount(5);
	await expect(sheet.getByRole('button', { name: /Hallownest Seal/ })).toHaveAttribute('aria-current', 'true');
	await expect(sheet.getByRole('button', { name: 'Arcane Egg, 0 of 4 done' })).toBeVisible();
	await sheet.getByRole('button', { name: /^Wanderer's Journal/ }).click();
	await expect(sheet).toBeHidden();
	const target = page.locator('section.grp').first().locator('.sec');
	const bar = await page.locator('header.top').evaluate((el) => el.getBoundingClientRect().bottom);
	await expect(target).toHaveClass(/stuck/);
	expect(Math.abs((await target.boundingBox())!.y - bar)).toBeLessThan(2);
	await expect(target.getByRole('button')).toBeFocused();
	// A list without at least three sections has plain headings.
	await ready(page, '/checklist/journal');
	await expect(page.locator('.sec')).toHaveCount(2);
	await expect(page.locator('.sec button')).toHaveCount(0);
});

test('areas the save has not found make one section, said once in Jump to', async ({ page }) => {
	await played(page, 'No, first time');
	await ready(page, '/checklist/grub');
	await page.getByRole('button', { name: /^List options/ }).click();
	await page.getByRole('dialog').getByRole('switch', { name: /Group by area/ }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
	const heads = page.locator('.sec .lab');
	const names = await heads.allTextContents();
	expect(names.filter((n) => /undiscovered/i.test(n))).toEqual(['Undiscovered areas']);
	expect(names.at(-1)).toBe('Undiscovered areas');
	// Its count is every grub in those areas together.
	const all = await page.locator('section.grp').last().locator('.row-item').count();
	await expect(page.locator('.sec').last().locator('.n')).toHaveText(`0/${all}`);
	await page.locator('.sec-btn').first().click();
	const sheet = page.getByRole('dialog', { name: 'Jump to' });
	await expect(sheet.getByRole('button', { name: /^Undiscovered areas, 0 of \d+ done$/ })).toHaveCount(1);
	const labels = await sheet.locator('.jump-row .grow').allTextContents();
	expect(new Set(labels).size, 'no two Jump to rows read the same').toBe(labels.length);
});

test('a category row for a thing not named yet says its area instead of the shared placeholder', async ({ page }) => {
	await played(page, 'No, first time');
	await ready(page, '/checklist/grub');
	const first = page.locator('.row-item').first();
	// Every grub would read "Undiscovered grub": the title says Grubs, so the row says its area, once.
	await expect(first.locator('.name [aria-hidden=true]')).toHaveText('Forgotten Crossroads');
	await expect(first.locator('.sub')).toHaveCount(0);
	await expect(first.locator('a.main')).toHaveAccessibleName(/^Undiscovered grub, Forgotten Crossroads/);
	await expect(first.getByRole('button', { name: /^Mark Undiscovered grub/ })).toBeVisible();
});

test('a category row never says its area twice', async ({ page }) => {
	// A name that holds its area does not say the area again under it.
	await played(page);
	await ready(page, '/checklist/relic');
	const seal = page.locator('.row-item', { has: page.getByRole('button', { name: "Mark Hallownest Seal (Queen's Gardens)" }) });
	await expect(seal.locator('.name')).toContainText("Queen's Gardens");
	await expect(seal.locator('.sub')).toHaveCount(0);
});

test('the toast keeps clear of marking: rapid marks, a tap or a swipe puts it away, Undo in reach, nothing moves', async ({ page }) => {
	await played(page);
	await ready(page, '/checklist/charm');
	await page.mouse.move(180, 300);
	await page.mouse.wheel(0, 600);
	await page.waitForTimeout(400);
	const checks = page.locator('button.check');
	const toast = page.locator('.toast');
	const nav = await page.getByRole('navigation', { name: 'Main' }).boundingBox();
	// Mark one row after another, down to the last one above the bottom nav: every tap is taken.
	const targets = await checks.evaluateAll((els, navTop) => els.map((el, i) => [i, el.getBoundingClientRect()] as const).filter(([, r]) => r.top > 120 && r.bottom < navTop).map(([i, r]) => ({ i, x: r.left + r.width / 2, y: r.top + r.height / 2 })), nav!.y);
	expect(targets.length).toBeGreaterThan(4);
	const anchor = page.locator('.row-item').nth(targets[0].i);
	const before = await anchor.boundingBox();
	for (const t of targets) {
		await page.mouse.click(t.x, t.y);
		await expect(checks.nth(t.i)).toHaveAttribute('aria-pressed', 'true');
		// One toast, in place: its words change, it does not come again.
		await expect(toast).toHaveCount(1);
		// It never covers a checkbox.
		const box = (await toast.boundingBox())!;
		const col = (await checks.nth(t.i).boundingBox())!;
		expect(box.x, 'toast clear of the checkbox column').toBeGreaterThanOrEqual(col.x + col.width);
	}
	// Nothing on the page moved for it.
	expect(await anchor.boundingBox()).toEqual(before);
	// Undo is a full tap target in the bottom right, and undoes the last mark.
	const undo = toast.getByRole('button', { name: 'Undo' });
	const u = (await undo.boundingBox())!;
	expect(u.height).toBeGreaterThanOrEqual(48);
	expect(u.x + u.width).toBeGreaterThan(page.viewportSize()!.width * 0.7);
	const lastName = (await checks.nth(targets.at(-1)!.i).getAttribute('aria-label'))!.replace(/^Unmark /, 'Mark ');
	await undo.click();
	await expect(page.getByRole('button', { name: lastName })).toHaveAttribute('aria-pressed', 'false');
	// A tap on the toast puts it away and does nothing else.
	await checks.nth(targets.at(-1)!.i).click();
	await expect(toast).toBeVisible();
	const url = page.url();
	const marked = await page.locator('button.check[aria-pressed=true]').count();
	const t1 = (await toast.boundingBox())!;
	await page.mouse.click(t1.x + 20, t1.y + t1.height / 2);
	await expect(toast).toHaveCount(0);
	expect(page.url()).toBe(url);
	expect(await page.locator('button.check[aria-pressed=true]').count()).toBe(marked);
	// A swipe down puts it away; a short drag springs back and keeps it.
	await checks.nth(targets[0].i).click();
	await expect(toast).toBeVisible();
	const t2 = (await toast.boundingBox())!;
	await page.mouse.move(t2.x + 20, t2.y + 10);
	await page.mouse.down();
	await page.mouse.move(t2.x + 20, t2.y + 20, { steps: 4 });
	await page.waitForTimeout(200);
	await page.mouse.up();
	await page.waitForTimeout(300);
	await expect(toast).toBeVisible();
	await page.mouse.move(t2.x + 20, t2.y + 10);
	await page.mouse.down();
	await page.mouse.move(t2.x + 20, t2.y + 10 + t2.height, { steps: 6 });
	await page.mouse.up();
	await expect(toast).toHaveCount(0);
});

test('a questline heading comes back once the save knows one of its steps', async ({ page }) => {
	await played(page);
	await ready(page, '/checklist/quest');
	const heads = await page.locator('.sec .lab').allTextContents();
	expect(heads).toContain('Zote');
	expect(heads).toContain('Delicate Flower');
});

test('at 320, 360 and 412px, in rows and in images, the toast never lies over a mark and Undo stays in reach', async ({ page }) => {
	// Six screens of marking.
	test.slow();
	await played(page);
	/**
	 * Marks the toast spoils: one whose box or tick it lies over, or one it leaves less than a
	 * thumb's 48px of to tap. (A round Undo over a three-column grid can lie over the end of a
	 * card's word; its tick and the rest of its strip stay clear.)
	 */
	const covered = () =>
		page.evaluate(() => {
			const t = document.querySelector('.toast')?.getBoundingClientRect();
			if (!t) return [];
			const hit = (r: DOMRect) => r.width > 0 && r.right > t.left && r.left < t.right && r.bottom > t.top && r.top < t.bottom;
			return [...document.querySelectorAll('[data-mark]')]
				.filter((m) => {
					const r = m.getBoundingClientRect();
					if (!hit(r)) return false;
					const box = m.querySelector('.box, .tick');
					return (box && hit(box.getBoundingClientRect())) || Math.max(t.left - r.left, r.right - t.right) < 48;
				})
				.map((m) => m.getAttribute('aria-label'));
		});
	let round = 0;
	for (const width of [320, 360, 412]) {
		await page.setViewportSize({ width, height: 720 });
		for (const layout of ['Compact', 'Images'] as const) {
			await ready(page, '/checklist/charm');
			await page.getByRole('button', { name: /^List options/ }).click();
			await page.getByRole('dialog').getByRole('radio', { name: new RegExp(layout) }).click();
			await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
			await page.mouse.move(width / 2, 300);
			// Each round further down, where nothing is marked yet.
			await page.mouse.wheel(0, 300 + 380 * round++);
			await page.waitForTimeout(400);
			const nav = (await page.getByRole('navigation', { name: 'Main' }).boundingBox())!.y;
			// Mark every visible mark from the top of the list down to the bottom nav, as fast as one taps.
			const marks = page.locator('[data-mark][aria-pressed=false]');
			let n = 0;
			for (let k = 0; k < 8; k++) {
				const next = await marks.evaluateAll((els, navTop) => {
					const r = els.map((el) => el.getBoundingClientRect()).find((r) => r.top > 140 && r.bottom < navTop - 2);
					return r ? { x: r.left + Math.min(24, r.width / 2), y: r.top + r.height / 2 } : null;
				}, nav);
				if (!next) break;
				const was = await page.locator('[data-mark][aria-pressed=true]').count();
				await page.mouse.click(next.x, next.y);
				await expect.poll(() => page.locator('[data-mark][aria-pressed=true]').count(), `${width}px ${layout}: tap ${k} taken`).toBe(was + 1);
				await page.waitForTimeout(50);
				expect(await covered(), `${width}px ${layout}: no mark under the toast`).toEqual([]);
				n++;
			}
			expect(n, `${width}px ${layout}: marks made`).toBeGreaterThanOrEqual(2);
			// Scrolling on with it showing, it still lies over no mark.
			for (let i = 0; i < 6; i++) {
				await page.mouse.wheel(0, 90);
				await page.waitForTimeout(60);
				expect(await covered(), `${width}px ${layout}: no mark under the toast while scrolling`).toEqual([]);
			}
			// Undo is a 48px target in the bottom right, and undoes the last mark.
			const undo = page.locator('.toast').getByRole('button', { name: 'Undo' });
			const u = (await undo.boundingBox())!;
			expect(u.height).toBeGreaterThanOrEqual(48);
			expect(u.x + u.width).toBeGreaterThan(width * 0.75);
			const before = await page.locator('[data-mark][aria-pressed=true]').count();
			await undo.click();
			await expect.poll(() => page.locator('[data-mark][aria-pressed=true]').count()).toBe(before - 1);
		}
	}
	await page.getByRole('button', { name: /^List options/ }).click();
	await page.getByRole('dialog').getByRole('radio', { name: /Compact/ }).click();
});

/* ------------------------------------------------------------------ hit areas that meet but do not overlap */

/**
 * Puts `hitBox(el)` on the page: the area a tap on `el` lands in. That is its box, grown by a
 * `.hit`/`.chip` ::after and clipped by any ancestor that hides overflow and by the viewport.
 */
async function installHitBox(page: Page) {
	await page.evaluate(() => {
		(window as unknown as { hitBox: (el: Element) => number[] }).hitBox = (el: Element) => {
			const r = el.getBoundingClientRect();
			const cs = getComputedStyle(el);
			let [x0, y0, x1, y1] = [r.left, r.top, r.right, r.bottom];
			const a = getComputedStyle(el, '::after');
			if (a.content !== 'none' && a.position === 'absolute' && cs.overflow === 'visible') {
				const ax = r.left + parseFloat(cs.borderLeftWidth) + parseFloat(a.left);
				const ay = r.top + parseFloat(cs.borderTopWidth) + parseFloat(a.top);
				[x0, y0, x1, y1] = [Math.min(x0, ax), Math.min(y0, ay), Math.max(x1, ax + parseFloat(a.width)), Math.max(y1, ay + parseFloat(a.height))];
			}
			for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
				const ps = getComputedStyle(p);
				if (ps.overflowX === 'visible' && ps.overflowY === 'visible') continue;
				const pr = p.getBoundingClientRect();
				[x0, y0, x1, y1] = [Math.max(x0, pr.left), Math.max(y0, pr.top), Math.min(x1, pr.right), Math.min(y1, pr.bottom)];
			}
			return [Math.max(x0, 0), Math.max(y0, 0), Math.min(x1, innerWidth), Math.min(y1, innerHeight), r.left, r.top, r.right, r.bottom];
		};
	});
}

/**
 * Every control on screen, scrolled to the middle and tapped (by hit test) at its centre and 1.5px
 * inside each edge of its hit area. Returns each point that lands on something else: an overlap.
 */
async function hitMisses(page: Page) {
	await installHitBox(page);
	return page.evaluate(() => {
		const hitBox = (window as unknown as { hitBox: (el: Element) => number[] }).hitBox;
		const SEL = 'button, a[href], [role=radio], [role=tab], [role=switch], input:not(.sr-only), select, textarea';
		const dialog = document.querySelector('dialog[open]');
		const name = (el: Element) => (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 36);
		const out: string[] = [];
		for (const el of document.querySelectorAll<HTMLElement>(SEL)) {
			if (dialog ? !dialog.contains(el) : el.closest('dialog')) continue;
			if (el.closest('ul.missing:not(.rows)')) continue;
			const cs = getComputedStyle(el);
			if (cs.visibility === 'hidden' || (el as HTMLButtonElement).disabled || !el.getClientRects().length) continue;
			if (el.tagName === 'A' && cs.display === 'inline' && el.closest('p')) continue;
			el.scrollIntoView({ block: 'center', inline: 'nearest' });
			const [x0, y0, x1, y1] = hitBox(el);
			if (x1 - x0 < 4 || y1 - y0 < 4) continue;
			const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
			const points: Record<string, number[]> = { centre: [cx, cy], top: [cx, y0 + 1.5], bottom: [cx, y1 - 1.5], left: [x0 + 1.5, cy], right: [x1 - 1.5, cy] };
			for (const [k, [x, y]] of Object.entries(points)) {
				const ctl = document.elementFromPoint(x, y)?.closest(SEL);
				if (ctl !== el) out.push(`${name(el)} @${k} → ${ctl ? name(ctl) : 'nothing'}`);
			}
		}
		scrollTo(0, 0);
		return out;
	});
}

/**
 * Taps `target` 2px inside the `side` edge of its hit area, so outside the drawn control wherever
 * the hit area is larger than it. A finger on a phone, the mouse on desktop.
 */
async function edgeTap(page: Page, target: ReturnType<Page['locator']>, side: 'top' | 'bottom' | 'left' | 'right' = 'bottom') {
	// To the middle of the screen, clear of the sticky header and the tab bar.
	await target.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
	// A person taps what has stopped moving: let the scroll be handled and anything it set moving
	// (a list header coming back) come to rest before measuring.
	await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
	await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
	await installHitBox(page);
	const [x0, y0, x1, y1] = await target.evaluate((el) => (window as unknown as { hitBox: (el: Element) => number[] }).hitBox(el));
	const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
	const [x, y] = { top: [cx, y0 + 2], bottom: [cx, y1 - 2], left: [x0 + 2, cy], right: [x1 - 2, cy] }[side];
	if (test.info().project.use.hasTouch) await page.touchscreen.tap(x, y);
	else await page.mouse.click(x, y);
}

test('no hit area overlaps another, in rows that wrap too', async ({ page }) => {
	await played(page);
	for (const path of ['/', '/tracker', '/checklist/charm', '/areas/greenpath', '/achievements', '/achievements/fk_defeat', '/item/boss-false-knight', '/item/charm-lifeblood-core', '/item/hj-vengefly', '/more']) {
		await ready(page, path);
		expect(await hitMisses(page), `overlapping hit areas on ${path}`).toEqual([]);
	}
	// A long category line wraps on a phone and pushes the area link down towards Got it.
	await ready(page, '/item/pantheon-4-no-hit');
	expect(await hitMisses(page), 'overlapping hit areas on a Pantheon').toEqual([]);
	// The same in an open sheet.
	await ready(page, '/checklist/charm');
	await page.getByRole('button', { name: /^List options/ }).click();
	await expect(page.getByRole('dialog', { name: 'List options' })).toBeVisible();
	expect(await hitMisses(page), 'overlapping hit areas in List options').toEqual([]);
});

test('a tap at the edge of a hit area, outside the drawn control, does what the control does', async ({ page }) => {
	await played(page);

	// A filter chip.
	await ready(page, '/achievements');
	const filter = page.getByRole('group', { name: 'Filter' }).getByRole('button').nth(1);
	await edgeTap(page, filter);
	await expect(filter).toHaveAttribute('aria-pressed', 'true');

	// A segment, a list checkbox, Tune and a toggle in its sheet.
	await ready(page, '/checklist/charm');
	const hint = page.getByRole('radiogroup', { name: 'Spoilers' }).getByRole('radio', { name: 'Hint' });
	await edgeTap(page, hint, 'top');
	await expect(hint).toHaveAttribute('aria-checked', 'true');
	await edgeTap(page, page.getByRole('button', { name: `Mark ${CHARM}` }), 'left');
	await expect(page.getByRole('button', { name: `Unmark ${CHARM}` })).toHaveAttribute('aria-pressed', 'true');
	await edgeTap(page, page.getByRole('button', { name: /^List options/ }), 'top');
	const sheet = page.getByRole('dialog', { name: 'List options' });
	await expect(sheet).toBeVisible();
	const only = sheet.getByRole('switch', { name: '112% only' });
	await edgeTap(page, only, 'right');
	await expect(only).toHaveAttribute('aria-checked', 'true');
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();

	// A ladder step, Got it and the area link on a thing.
	await ready(page, '/item/charm-grubsong');
	const guide = page.getByRole('region', { name: 'Guide' });
	await edgeTap(page, guide.getByRole('button', { name: /^Whisper for/ }));
	await expect(guide.locator('p.whisper')).toBeVisible();
	await edgeTap(page, page.getByRole('button', { name: 'Got it', exact: true }), 'top');
	await expect(page.getByRole('button', { name: 'Done', exact: true })).toHaveAttribute('aria-pressed', 'true');
	await edgeTap(page, page.locator('a.area-link'));
	await expect(page).toHaveURL(/\/areas\/forgotten-crossroads$/);

	// Chips in a row that wraps: the edge between two lines belongs to the chip on each side of it.
	await ready(page, '/item/boss-false-knight');
	const unlocks = page.locator('.links a.chip');
	expect(await unlocks.count()).toBeGreaterThan(1);
	for (let i = 0; i < Math.min(await unlocks.count(), 4); i++) {
		for (const side of ['top', 'bottom'] as const) {
			const href = await unlocks.nth(i).getAttribute('href');
			await edgeTap(page, unlocks.nth(i), side);
			await expect(page, `Helps unlock ${i}, ${side} edge`).toHaveURL(new RegExp(`${href}$`));
			await ready(page, '/item/boss-false-knight');
		}
	}

	// The answers on More (they change the save's protection, so they come last).
	await ready(page, '/more');
	const answers = page.getByRole('group', { name: 'Played before?' }).getByRole('button');
	const n = await answers.count();
	expect(n).toBeGreaterThan(1);
	for (let i = 0; i < n; i++) {
		for (const side of ['top', 'bottom'] as const) {
			// Choose another answer first, so the edge tap is a real change.
			await answers.nth(i ? 0 : 1).click();
			await expect(answers.nth(i)).toHaveAttribute('aria-pressed', 'false');
			await edgeTap(page, answers.nth(i), side);
			await expect(answers.nth(i), `answer ${i}, ${side} edge`).toHaveAttribute('aria-pressed', 'true');
		}
	}
});

/* ------------------------------------------------------------------ Phase 3: Android platform */
// These run in emulated Chromium. They check the app's side of each platform feature (what it asks the
// browser to do, and what it does when the browser says no); whether a phone actually vibrates, which
// apps the share sheet offers and what the launcher shows on a long press need a real Android phone.

/** Records every `navigator.vibrate` call in `window.__ticks`, or removes the API (`absent`). */
async function stubVibrate(page: Page, absent = false) {
	await page.addInitScript((absent) => {
		const w = window as unknown as { __ticks: unknown[] };
		w.__ticks = [];
		if (absent) {
			delete (Navigator.prototype as { vibrate?: unknown }).vibrate;
			return;
		}
		Object.defineProperty(navigator, 'vibrate', {
			configurable: true,
			value: (p: unknown) => {
				w.__ticks.push(p);
				return true;
			}
		});
	}, absent);
}
/**
 * The haptics setting as saved in IndexedDB (undefined until first saved). A switch shows its new
 * state at once and saves a moment later; a full reload in that moment would drop the save, which
 * no in-app navigation does, so wait for it before reloading.
 */
async function storedHaptics(page: Page) {
	return page.evaluate(
		() =>
			new Promise<boolean | undefined>((resolve) => {
				const r = indexedDB.open('pale-ledger');
				r.onsuccess = () => {
					const g = r.result.transaction('meta').objectStore('meta').get('settings');
					g.onsuccess = () => resolve((g.result as { haptics?: boolean } | undefined)?.haptics);
				};
			}),
		undefined
	);
}
const ticks = (page: Page) => page.evaluate(() => (window as unknown as { __ticks: unknown[] }).__ticks);

test('marking gives a short tick where the phone can vibrate, with an off switch in Display', async ({ page }, info) => {
	const touch = info.project.name !== 'desktop';
	await stubVibrate(page);
	await markCharm(page);
	expect(await ticks(page)).toEqual(touch ? [10] : []);
	// Undo is not a mark: nothing is felt.
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(page.getByRole('button', { name: `Mark ${CHARM}` })).toHaveAttribute('aria-pressed', 'false');
	expect(await ticks(page)).toHaveLength(touch ? 1 : 0);

	await ready(page, '/more');
	const sw = page.getByRole('switch', { name: 'Vibrate when marking' });
	if (!touch) {
		// No touch screen: nothing to feel, so no setting.
		await expect(page.getByRole('switch', { name: 'Show excluded and missed items' })).toBeVisible();
		await expect(sw).toHaveCount(0);
		return;
	}
	await expect(sw).toHaveAttribute('aria-checked', 'true');
	await sw.click();
	await expect(sw).toHaveAttribute('aria-checked', 'false');
	await expect.poll(() => storedHaptics(page)).toBe(false);
	await ready(page, '/checklist/charm');
	await page.getByRole('button', { name: `Mark ${CHARM}` }).click();
	await expect(page.getByRole('button', { name: `Unmark ${CHARM}` })).toBeVisible();
	expect(await ticks(page)).toHaveLength(0); // a new page load starts a new record
	// The choice is kept on the device.
	await ready(page, '/more');
	await expect(sw).toHaveAttribute('aria-checked', 'false');
	// Turning it back on gives one tick, so you know what it feels like.
	await sw.click();
	await expect(sw).toHaveAttribute('aria-checked', 'true');
	expect(await ticks(page)).toEqual([10]);
});

test('without the Vibration API (Safari on iPhone) there is no haptics setting and marking works the same', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await stubVibrate(page, true);
	await markCharm(page);
	await ready(page, '/more');
	await expect(page.getByRole('switch', { name: 'Show excluded and missed items' })).toBeVisible();
	await expect(page.getByRole('switch', { name: 'Vibrate when marking' })).toHaveCount(0);
	expect(errors).toEqual([]);
});

type ShareMode = 'ok' | 'abort' | 'deny';
/** A share sheet: records what was shared in `window.__shared`; `window.__shareMode` decides how it ends. */
async function stubShare(page: Page, supported = true) {
	await page.addInitScript((supported) => {
		const w = window as unknown as { __shared: { name: string; type: string; text: string }[]; __shareMode: ShareMode };
		w.__shared = [];
		w.__shareMode = 'ok';
		if (!supported) {
			delete (Navigator.prototype as { share?: unknown }).share;
			delete (Navigator.prototype as { canShare?: unknown }).canShare;
			return;
		}
		Object.defineProperty(navigator, 'canShare', { configurable: true, value: (d: { files?: File[] }) => !!d.files?.length });
		Object.defineProperty(navigator, 'share', {
			configurable: true,
			value: async (d: { files: File[] }) => {
				if (w.__shareMode === 'abort') throw new DOMException('Share canceled', 'AbortError');
				if (w.__shareMode === 'deny') throw new DOMException('Permission denied', 'NotAllowedError');
				for (const f of d.files) w.__shared.push({ name: f.name, type: f.type, text: await f.text() });
			}
		});
	}, supported);
}
const setShareMode = (page: Page, mode: ShareMode) => page.evaluate((m) => ((window as unknown as { __shareMode: string }).__shareMode = m), mode);
const shared = (page: Page) => page.evaluate(() => (window as unknown as { __shared: { name: string; type: string; text: string }[] }).__shared);

test('a backup goes out through the share sheet as text, says when it was made, and downloads when sharing fails', async ({ page, browser }, info) => {
	await stubShare(page);
	await markCharm(page);
	await ready(page, '/more');
	await expect(page.getByRole('link', { name: /Backup.*No backup from this device yet/ })).toBeVisible();
	await page.getByRole('link', { name: /Backup/ }).click();
	await expect(page.getByText('No backup from this device yet')).toBeVisible();
	const share = page.getByRole('button', { name: 'Share backup…' });
	await expect(share).toHaveClass(/primary/);
	await expect(page.getByRole('button', { name: /Download backup/ })).toBeVisible();

	// Closing the share sheet: nothing left the device, nothing is recorded, nothing downloads.
	await setShareMode(page, 'abort');
	let downloaded = false;
	page.on('download', () => (downloaded = true));
	await share.click();
	await expect(share).toBeEnabled();
	await expect(page.getByText('No backup from this device yet')).toBeVisible();
	expect(downloaded).toBe(false);

	// Shared: a .txt file holding the backup's JSON, and Last backup today.
	await setShareMode(page, 'ok');
	await share.click();
	await expect(page.getByText('Backup shared.')).toBeVisible();
	await expect(page.getByText('Last backup today')).toBeVisible();
	const [file] = await shared(page);
	expect(file.name).toMatch(/^pale-ledger-backup-\d{4}-\d{2}-\d{2}\.txt$/);
	expect(file.type).toBe('text/plain');
	const backup = JSON.parse(file.text);
	expect(backup.format).toBe('pale-ledger-backup');
	expect(backup.profiles[0].items['charm-thorns-of-agony']).toBe(1);
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(page.getByRole('link', { name: /Backup.*Last backup today/ })).toBeVisible();

	// The share sheet refuses (a file type it does not allow, a policy): the backup downloads instead.
	await ready(page, '/more/backup');
	await expect(page.getByText('Last backup today')).toBeVisible();
	await setShareMode(page, 'deny');
	const [dl] = await Promise.all([page.waitForEvent('download'), share.click()]);
	expect(dl.suggestedFilename()).toMatch(/\.json$/);
	await expect(page.getByText('Sharing did not work here, so the backup was downloaded instead.')).toBeVisible();

	// The shared .txt restores on a new phone.
	const fresh = await browser.newContext({ ...info.project.use });
	const other = await fresh.newPage();
	other.on('dialog', (d) => d.accept());
	await ready(other, '/more/backup');
	await other.locator('#file').setInputFiles({ name: file.name, mimeType: 'text/plain', buffer: Buffer.from(file.text) });
	await other.getByRole('button', { name: 'Replace all' }).click();
	await expect(other.getByText(/Imported 1 profile/)).toBeVisible();
	// Importing does not count as backing up this device.
	await expect(other.getByText('No backup from this device yet')).toBeVisible();
	await ready(other, '/checklist/charm');
	await expect(other.getByRole('button', { name: `Unmark ${CHARM}` })).toBeVisible();
	await fresh.close();
});

test('without file sharing, Download is the one way out and still records Last backup', async ({ page }) => {
	await stubShare(page, false);
	await ready(page, '/more/backup');
	await expect(page.getByRole('button', { name: 'Share backup…' })).toHaveCount(0);
	const dl = page.getByRole('button', { name: /Download backup/ });
	await expect(dl).toHaveClass(/primary/);
	await Promise.all([page.waitForEvent('download'), dl.click()]);
	await expect(page.getByText('Last backup today')).toBeVisible();
	await saved(page);
	await page.reload();
	await expect(page.getByText('Last backup today')).toBeVisible();
});

test('the app shortcuts open Search and Tracker, offline too', async ({ page, context }) => {
	await ready(page, '/');
	const manifestUrl = await page.locator('link[rel="manifest"]').evaluate((l: HTMLLinkElement) => l.href);
	const manifest = await (await page.request.get(manifestUrl)).json();
	const shortcuts: { name: string; url: string; icons: { src: string }[] }[] = manifest.shortcuts;
	expect(shortcuts.map((s) => s.name)).toEqual(['Search', 'Tracker']);
	for (const s of shortcuts)
		for (const i of s.icons) {
			const res = await page.request.get(new URL(i.src, manifestUrl).href);
			expect(res.status()).toBe(200);
			expect(res.headers()['content-type']).toContain('image/png');
		}
	await page.evaluate(async () => {
		await navigator.serviceWorker.ready;
	});
	await page.reload();
	await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
	await context.setOffline(true);
	const open = async (name: string) => {
		await page.goto(new URL(shortcuts.find((s) => s.name === name)!.url, manifestUrl).href);
		await expect(nav(page)).toBeVisible();
	};
	await open('Search');
	await expect(page.getByRole('searchbox', { name: 'Search' })).toBeVisible();
	await open('Tracker');
	await expect(page.getByRole('heading', { name: 'Tracker' })).toBeVisible();
	await expect(nav(page).getByRole('link', { name: 'Tracker' })).toHaveAttribute('aria-current', 'page');
	await context.setOffline(false);
});

/* ------------------------------------------------------------------ Phase 4: the item page as a Journal entry */

const head = (page: Page) => page.locator('main header.head');
const echo = (page: Page) => page.locator('header.top .echo');

test('a thing is one Journal entry: its name heads the page, and the Descent keeps what was opened', async ({ page }) => {
	await played(page);
	await ready(page, '/item/charm-grubsong');
	// One heading names the page; the bar repeats it only once that heading has scrolled away.
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Grubsong');
	await expect(echo(page)).toHaveAttribute('aria-hidden', 'true');
	await expect(echo(page)).not.toHaveClass(/shown/);
	await page.getByRole('heading', { name: 'Notes' }).scrollIntoViewIfNeeded();
	await expect(echo(page)).toHaveClass(/shown/);
	await page.evaluate(() => window.scrollTo(0, 0));
	await expect(echo(page)).not.toHaveClass(/shown/);

	// Where is always there; each step hangs below it once opened, and a heard whisper stays.
	const guide = page.getByRole('region', { name: 'Guide' });
	await expect(guide.getByRole('heading', { name: 'Where' })).toBeVisible();
	await expect(guide.getByRole('link', { name: 'Forgotten Crossroads' })).toBeVisible();
	await guide.getByRole('button', { name: /^Whisper for/ }).click();
	await expect(guide.locator('p.whisper')).toBeVisible();
	await guide.getByRole('button', { name: /^Hint for/ }).click();
	await expect(guide.getByRole('heading', { name: 'Hint' })).toBeVisible();
	await expect(guide.locator('p.whisper')).toBeVisible();
	await guide.getByRole('button', { name: /^Full guide for/ }).click();
	await expect(guide.getByRole('heading', { name: 'How to get it' })).toBeVisible();
	await expect(guide.getByRole('heading', { name: 'Hint' })).toBeVisible();
	await expect(guide.locator('p.whisper')).toBeVisible();
	// Hide takes the whole descent back to the place.
	await guide.getByRole('button', { name: /^Hide again/ }).click();
	await expect(guide.locator('p.whisper')).toHaveCount(0);
	await expect(guide.getByRole('heading')).toHaveText(['Where']);

	// Favourite and Later stay quiet secondary actions, kept for this save.
	const fav = page.getByRole('button', { name: 'Favourite' });
	await fav.click();
	await expect(fav).toHaveAttribute('aria-pressed', 'true');
	// Saved before the reload (the write to IndexedDB is asynchronous).
	await expect
		.poll(() =>
			page.evaluate(
				() =>
					new Promise<boolean>((resolve) => {
						const r = indexedDB.open('pale-ledger');
						r.onsuccess = () => {
							const all = r.result.transaction('profiles').objectStore('profiles').getAll();
							all.onsuccess = () => resolve(all.result.some((p: { favorites?: string[] }) => p.favorites?.includes('charm-grubsong')));
						};
					})
			)
		)
		.toBe(true);
	await page.reload();
	await expect(page.getByRole('button', { name: 'Favourite' })).toHaveAttribute('aria-pressed', 'true');
});

test('turning the page opens the next entry in place, and Back still returns to the list', async ({ page }) => {
	await played(page);
	await ready(page, '/checklist/charm');
	await page.getByRole('link', { name: /^Grubsong / }).first().click();
	await expect(page).toHaveURL(/\/item\/charm-grubsong$/);
	const leaf = page.getByRole('navigation', { name: 'Turn the page' });
	// The game's own inventory order, as the list shows it.
	await expect(leaf.getByRole('link', { name: 'Previous: Sprintmaster' })).toBeVisible();
	await leaf.getByRole('link', { name: "Next: Grubberfly's Elegy" }).click();
	await expect(page).toHaveURL(/\/item\/charm-grubberflys-elegy$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText("Grubberfly's Elegy");
	await expect(leaf.getByRole('link', { name: 'Previous: Grubsong' })).toBeVisible();
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(page).toHaveURL(/\/checklist\/charm$/);
});

test('the plate, the neighbours, the description and the place never show what the save hides', async ({ page }) => {
	await played(page, 'No, first time');
	await ready(page, '/item/charm-grubsong');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Undiscovered charm');
	// Unnamed: the plate is the shadow of its kind, no picture of its own.
	await expect(head(page).locator('.plate img')).toHaveCount(0);
	await expect(page.getByText("Grubs' gratitude")).toHaveCount(0);
	// The neighbours are drawn and named by their own spoiler state.
	const leaf = page.getByRole('navigation', { name: 'Turn the page' });
	await expect(leaf.getByRole('link', { name: 'Previous: Undiscovered charm' })).toBeVisible();
	await expect(leaf.getByRole('link', { name: 'Next: Undiscovered charm' })).toBeVisible();
	await expect(leaf.locator('img')).toHaveCount(0);
	await expect(page.getByText(/Sprintmaster|Grubberfly/)).toHaveCount(0);

	// Asking for only the name shows the name and its shape, not what the description says it leads to.
	await page.getByRole('button', { name: 'Show the name of this charm' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Grubsong');
	await expect(head(page).locator('.plate .shape img')).toHaveCount(1);
	await expect(page.getByText("Grubs' gratitude turns into Soul.")).toHaveCount(0);
	await page.getByRole('button', { name: 'Show description' }).click();
	await expect(page.getByText("Grubs' gratitude turns into Soul.")).toBeVisible();
	// A page turn never carries the asked name or description to the next entry.
	await leaf.getByRole('link', { name: /^Next:/ }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Undiscovered charm');
	await expect(head(page).locator('.plate img')).toHaveCount(0);

	// A big story spoiler in a place the player has not found: no name, no place, no picture.
	await ready(page, '/item/charm-lifeblood-core');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Undiscovered charm');
	await expect(page.getByRole('button', { name: /^Show the name of this/ })).toHaveCount(0);
	await expect(page.getByRole('region', { name: 'Guide' }).locator('a.area-link')).toHaveText('Undiscovered area');
	await expect(page.getByText('The Abyss')).toHaveCount(0);
	await expect(head(page).locator('.plate img')).toHaveCount(0);

	// A secret category stays a secret: no neighbours to turn to.
	await ready(page, '/item/dreamer-monomon');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Something undiscovered');
	await expect(page.getByRole('navigation', { name: 'Turn the page' })).toHaveCount(0);
	await expect(head(page).locator('.plate img')).toHaveCount(0);
});

test('the shade lifts from the plate when a thing is marked, and nothing moves under reduced motion', async ({ page }) => {
	await played(page);
	await ready(page, '/item/charm-grubsong');
	const plate = head(page).locator('.plate');
	await expect(plate.locator('.shape img')).toHaveCount(1);
	await page.getByRole('button', { name: 'Got it', exact: true }).click();
	// The picture rises out of the shade (an animation on its layer), then stays in its own colours.
	expect(await plate.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBeGreaterThan(0);
	await expect(plate.locator('.shape')).toHaveCount(0);
	await expect(plate.locator('img')).toHaveCount(1);
	await expect(plate).toHaveClass(/lit/);
	// Taken back: the shade returns.
	await page.getByRole('button', { name: 'Done', exact: true }).click();
	await expect(plate.locator('.shape img')).toHaveCount(1);
	await expect(plate.locator('img')).toHaveCount(1);

	await page.emulateMedia({ reducedMotion: 'reduce' });
	await ready(page, '/item/charm-grubsong');
	await page.getByRole('region', { name: 'Guide' }).getByRole('button', { name: /^Whisper for/ }).click();
	await expect(page.locator('p.whisper .frag').first()).toHaveCSS('animation-name', 'none');
	await page.getByRole('button', { name: 'Got it', exact: true }).click();
	expect(await plate.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
	await expect(plate.locator('img')).toHaveCount(1);
	await page.getByRole('heading', { name: 'Notes' }).scrollIntoViewIfNeeded();
	await expect(echo(page)).toHaveClass(/shown/);
	await expect(echo(page)).toHaveCSS('transition-duration', '0s');
});

test('a thing with levels marks each level on its page', async ({ page }) => {
	await played(page);
	await ready(page, '/item/hj-vengefly');
	const levels = page.getByRole('group', { name: 'Level' });
	await expect(page.getByRole('button', { name: 'Got it', exact: true })).toHaveCount(0);
	await levels.getByRole('button', { name: 'Encountered' }).click();
	await expect.poll(() => storedLevel(page, 'hj-vengefly')).toBe(1);
	await levels.getByRole('button', { name: 'Notes complete' }).click();
	await expect.poll(() => storedLevel(page, 'hj-vengefly')).toBe(2);
	await expect(levels.getByRole('button', { name: 'Notes complete' })).toHaveAttribute('aria-pressed', 'true');
	// Complete: the plate shows the thing itself, lit.
	await expect(head(page).locator('.plate')).toHaveClass(/lit/);
	await expect(head(page).locator('.plate .shape')).toHaveCount(0);
	await expect(page.getByRole('region', { name: 'Did you also get' })).toHaveCount(0);
});

/* ------------------------------------------------------------------ Item page review: usability fixes */

const mainNavTop = (page: Page) => page.getByRole('navigation', { name: 'Main' }).evaluate((n) => n.getBoundingClientRect().top);
const bottomOf = (page: Page, name: RegExp) => page.getByRole('region', { name: 'Guide' }).getByRole('button', { name }).evaluate((b) => b.getBoundingClientRect().bottom + 4);

test('the page follows the ladder, so each next step stays above the bottom nav', async ({ page }) => {
	await played(page);
	// The tallest head: on a 360px phone its Whisper sits at the nav.
	await ready(page, '/item/quest-delicate-flower');
	const guide = page.getByRole('region', { name: 'Guide' });
	await guide.getByRole('button', { name: /^Whisper for/ }).click();
	await expect.poll(async () => (await bottomOf(page, /^Hint for/)) <= (await mainNavTop(page))).toBe(true);
	await guide.getByRole('button', { name: /^Hint for/ }).click();
	await expect.poll(async () => (await bottomOf(page, /^Full guide for/)) <= (await mainNavTop(page))).toBe(true);
	// Full guide is long: the page stops with How to get it in view rather than run past it to Hide.
	await guide.getByRole('button', { name: /^Full guide for/ }).click();
	const how = guide.getByRole('heading', { name: 'How to get it' });
	await expect.poll(() => how.evaluate((h) => h.getBoundingClientRect().top)).toBeGreaterThanOrEqual(56);
	await expect(how).toBeInViewport();
});

test('the map on an item page lets one finger scroll the page, and a cancelled touch is no tap', async ({ page, isMobile }) => {
	await played(page);
	await ready(page, '/item/charm-grubsong');
	const guide = page.getByRole('region', { name: 'Guide' });
	await guide.getByRole('button', { name: /^Whisper for/ }).click();
	await guide.getByRole('button', { name: /^Hint for/ }).click();
	await guide.getByRole('button', { name: /^Full guide for/ }).click();
	const map = guide.locator('.map[role=application]');
	await expect(map).toHaveCSS('touch-action', 'pan-y');
	const view = () => map.locator(':scope > svg').getAttribute('viewBox');
	await map.scrollIntoViewIfNeeded();
	const before = await view();

	if (isMobile) {
		// Real touches (through the browser's own gesture handling): one finger up the map scrolls the page...
		const cdp = await page.context().newCDPSession(page);
		const drag = async (dx: number, dy: number) => {
			const box = (await map.boundingBox())!;
			const x = box.x + box.width / 2;
			const y = box.y + box.height / 2;
			await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
			for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }] });
			await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		};
		const scrolled = await page.evaluate(() => scrollY);
		await drag(0, -120);
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(scrolled + 40);
		expect(await view()).toBe(before);
		// ...and one finger across it leaves the map where it is and says how to move it.
		await drag(-120, 0);
		await expect(map.locator('.say')).toHaveText('Use two fingers to move the map');
		expect(await view()).toBe(before);
	}

	// The browser taking a touch for a scroll (pointercancel) is not a tap: the item stays selected.
	await expect(map.locator('circle.sel')).toHaveCount(1);
	await map.evaluate((el) => {
		const r = el.getBoundingClientRect();
		const o = { pointerId: 8, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: r.left + 10, clientY: r.top + 10 };
		el.dispatchEvent(new PointerEvent('pointerdown', o));
		el.dispatchEvent(new PointerEvent('pointercancel', o));
	});
	await expect(map.locator('circle.sel')).toHaveCount(1);

	// A plain wheel scrolls the page; Ctrl and the wheel (a trackpad pinch) zoom the map.
	const plain = await map.evaluate((el) => el.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true })));
	expect(plain).toBe(true);
	expect(await view()).toBe(before);
	await map.evaluate((el) => el.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, bubbles: true, cancelable: true })));
	expect(await view()).not.toBe(before);

	// The area page's map is not part of this change.
	await ready(page, '/areas/greenpath');
	await expect(page.locator('.map[role=application]').first()).toHaveCSS('touch-action', 'none');
});

async function storedNote(page: Page, id: string) {
	return page.evaluate(
		(id) =>
			new Promise<string>((resolve) => {
				const r = indexedDB.open('pale-ledger');
				r.onsuccess = () => {
					const all = r.result.transaction('profiles').objectStore('profiles').getAll();
					all.onsuccess = () => resolve(all.result.map((p: { notes?: Record<string, string> }) => p.notes?.[id] ?? '').join(''));
				};
			}),
		id
	);
}

test('a note is kept while typing and when the app goes to the background, without leaving the field', async ({ page }) => {
	await played(page);
	await ready(page, '/item/charm-grubsong');
	const field = page.getByRole('textbox', { name: 'Notes' });
	await field.fill('Grubfather after ten');
	await expect(field).toBeFocused();
	await expect.poll(() => storedNote(page, 'charm-grubsong')).toBe('Grubfather after ten');

	// Switching to the game hides the page: what was just typed is kept at once.
	await field.fill('Grubfather after ten grubs');
	await page.evaluate(() => {
		Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await expect.poll(() => storedNote(page, 'charm-grubsong'), { timeout: 400 }).toBe('Grubfather after ten grubs');
	await page.reload();
	await expect(page.getByRole('textbox', { name: 'Notes' })).toHaveValue('Grubfather after ten grubs');
});

test('Helps unlock says undiscovered twins once, and a name that reads as another gets its kind', async ({ page }) => {
	await played(page);
	await ready(page, '/item/quest-delicate-flower');
	const unlock = page.locator('section.sec', { has: page.getByRole('heading', { name: 'Helps unlock' }) });
	const chips = await unlock.locator('a.chip').allTextContents();
	expect(new Set(chips).size, 'no two chips read the same').toBe(chips.length);
	// The twins are one quiet chip that opens into their own chips, each still a link to its own page.
	const twins = unlock.getByRole('button', { name: /^\d+ undiscovered quest steps$/ });
	await expect(twins).toHaveAttribute('aria-expanded', 'false');
	const count = Number((await twins.textContent())!.match(/\d+/)![0]);
	await expect(unlock.getByRole('link', { name: /^Undiscovered quest step, / })).toHaveCount(0);
	await twins.click();
	await expect(twins).toHaveAttribute('aria-expanded', 'true');
	const steps = unlock.getByRole('link', { name: /^Undiscovered quest step, \d+ of \d+$/ });
	await expect(steps).toHaveCount(count);
	// Opened, they say no more than the chips always did: the same name, no picture.
	await expect(steps).toHaveText(Array(count).fill('Undiscovered quest step'));
	expect(new Set(await steps.evaluateAll((a) => a.map((x) => x.getAttribute('href')))).size).toBe(count);
	expect(await hitMisses(page), 'overlapping hit areas in Helps unlock, opened').toEqual([]);
	await steps.first().click();
	await expect(page).toHaveURL(/\/item\/quest-/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Undiscovered quest step');
	await page.goBack();
	// Closed again on return: an opened group is a peek, like the other reveals on the page.
	await expect(page.locator('section.sec', { has: page.getByRole('heading', { name: 'Helps unlock' }) }).getByRole('button', { name: /undiscovered quest steps$/ })).toHaveAttribute('aria-expanded', 'false');

	// On False Knight's page, its Hunter's Journal entry is not a second "False Knight".
	await ready(page, '/item/boss-false-knight');
	await page.getByRole('button', { name: 'Got it', exact: true }).click();
	await expect(page.getByRole('link', { name: "False Knight · Hunter's Journal" })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Failed Champion', exact: true }).first()).toBeVisible();
});

test('Turn the page never breaks a word in a neighbour’s name', async ({ page }) => {
	await played(page);
	await ready(page, '/item/quest-delicate-flower');
	const broken = await page.locator('nav.turn .leaf-name').evaluateAll((names) =>
		names.flatMap((el) => {
			const text = el.firstChild;
			if (!text || !text.textContent) return [];
			const out: string[] = [];
			for (const m of text.textContent.matchAll(/\S+/g)) {
				const r = document.createRange();
				r.setStart(text, m.index!);
				r.setEnd(text, m.index! + m[0].length);
				const lines = new Set([...r.getClientRects()].map((c) => Math.round(c.top)));
				if (lines.size > 1) out.push(m[0]);
			}
			return out;
		})
	);
	expect(broken).toEqual([]);
});
