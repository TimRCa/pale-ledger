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
}

test('every main screen renders without errors or sideways scrolling', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(String(e)));
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
	for (const path of ['/', '/tracker', '/checklist', '/checklist/charm', '/checklist/journal', '/areas', '/areas/greenpath', '/achievements', '/achievements/grubsong', '/item/charm-grubsong', '/search', '/more', '/more/profiles', '/more/setup', '/more/completion', '/more/everything', '/more/choices', '/more/backup', '/more/saved', '/more/about']) {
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
	await page.getByRole('button', { name: 'Mark as done' }).click();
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
	await page.getByRole('button', { name: 'Everything' }).click();
	await expect(page.getByRole('link', { name: /^Grubs/ })).toBeVisible();
	await page.getByRole('button', { name: /^Tracked:/ }).click();
	await expect(page.getByRole('link', { name: /^Grubs/ })).toHaveCount(0);
	await ready(page, '/areas/forgotten-crossroads');
	await expect(page.getByText(/more not tracked/)).toBeVisible();
	await ready(page, '/achievements');
	await expect(page.getByText(/more not tracked/)).toBeVisible();
});

test('achievements as tracker tiles: looks earned, confirm from the tile', async ({ page }) => {
	await ready(page, '/item/boss-false-knight');
	await page.getByRole('button', { name: 'Mark as done' }).click();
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
	await page.getByRole('button', { name: 'Mark as done' }).click();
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
	await page.getByRole('button', { name: 'Mark as done' }).click();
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
	await page.getByRole('button', { name: 'Mark as done' }).click();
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
	const own = page.getByRole('radiogroup', { name: 'Spoilers for this' });
	await expect(own.getByRole('radio', { name: 'Spoiler-free' })).toHaveAttribute('aria-checked', 'true');
	await own.getByRole('radio', { name: 'Full guide' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Lifeblood Core');
	await expect(page.getByRole('heading', { name: 'How to get it' })).toBeVisible();
	await page.reload();
	await expect(page.getByRole('heading', { name: 'How to get it' })).toBeVisible();
	await page.getByRole('radiogroup', { name: 'Spoilers for this' }).getByRole('radio', { name: 'Spoiler-free' }).click();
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
	await page.getByRole('button', { name: 'Mark as done' }).click();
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
	await page.reload();
	await expect(page.locator('article.hint').first().locator('a.name')).not.toContainText('Undiscovered');
	await page.locator('article.hint').first().getByRole('button', { name: /^Hide again/ }).click();
	await expect(page.locator('article.hint').first().getByRole('button', { name: /^Show the name of this/ })).toBeVisible();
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
	const off = box.getByRole('group', { name: 'Secret categories' }).getByRole('button', { name: 'Off' });
	await off.click();
	await expect(off).toHaveAttribute('aria-pressed', 'true');
	await nav.getByRole('link', { name: 'Checklist' }).click();
	await expect(page.getByRole('link', { name: /Dreamers/ })).toBeVisible();
	await nav.getByRole('link', { name: 'More' }).click();
	const all = page.getByRole('region', { name: 'Spoiler protection' }).getByRole('group', { name: 'Things not found yet' }).getByRole('button', { name: 'Off' });
	await all.click();
	await expect(all).toHaveAttribute('aria-pressed', 'true');
	await nav.getByRole('link', { name: 'Checklist' }).click();
	await page.getByRole('link', { name: /Dreamers/ }).click();
	await expect(page.getByText('Herrah the Beast')).toBeVisible();
	// Settings survive a reload.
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
