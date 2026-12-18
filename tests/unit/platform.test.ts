/**
 * Phase 3, Android platform: haptics on marking, the Last backup line and the share file, and
 * the manifest's app shortcuts. The browser side (vibration felt, share sheet, launcher) needs a
 * real phone; these tests pin down the rules and the fallbacks.
 */
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createProfile, DEFAULT_SETTINGS } from '#lib/logic/progress.ts';
import { impliedBy } from '#lib/logic/evaluate.ts';
import { ITEMS } from '#lib/data/index.ts';
import { migrateSettings } from '#lib/store/migrate.ts';
import { BACKUP_ACCEPT, backupFileName, lastBackupLabel, makeBackup, parseBackup, shareFileName } from '#lib/store/backup.ts';
import { memoryStore, openStore } from '#lib/store/db.ts';
import { app } from '#lib/store/app.svelte.ts';
import { canVibrate, tick, TICK_MS } from '#lib/ui/haptics.ts';

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));

/** A phone: the Vibration API and a touch screen. Returns the vibrate spy. */
function phone({ vibrate = true, coarse = true } = {}) {
	const spy = vi.fn(() => true);
	vi.stubGlobal('navigator', vibrate ? { vibrate: spy } : {});
	vi.stubGlobal('matchMedia', (q: string) => ({ matches: q === '(any-pointer: coarse)' && coarse }));
	return spy;
}

beforeEach(() => {
	globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
	vi.unstubAllGlobals();
});

describe('haptics', () => {
	it('is on by default, stays off once turned off, and saves from before get it', () => {
		expect(DEFAULT_SETTINGS.haptics).toBe(true);
		expect(migrateSettings({}).haptics).toBe(true);
		expect(migrateSettings({ follow: true }).haptics).toBe(true);
		expect(migrateSettings({ haptics: false }).haptics).toBe(false);
		expect(migrateSettings(undefined).haptics).toBe(true);
	});

	it('ticks only where a tick can be felt: the Vibration API and a touch screen', () => {
		const spy = phone();
		expect(canVibrate()).toBe(true);
		tick();
		expect(spy).toHaveBeenCalledWith(TICK_MS);
		expect(TICK_MS).toBeGreaterThanOrEqual(8);
		expect(TICK_MS).toBeLessThanOrEqual(10);

		const desktop = phone({ coarse: false });
		expect(canVibrate()).toBe(false);
		tick();
		expect(desktop).not.toHaveBeenCalled();

		phone({ vibrate: false });
		expect(canVibrate()).toBe(false);
		expect(() => tick()).not.toThrow();

		vi.unstubAllGlobals();
		vi.stubGlobal('navigator', undefined);
		expect(canVibrate()).toBe(false);
		expect(() => tick()).not.toThrow();
	});

	it('never lets a blocked vibration break a mark', () => {
		vi.stubGlobal('navigator', {
			vibrate: () => {
				throw new DOMException('Blocked by permissions policy', 'NotAllowedError');
			}
		});
		vi.stubGlobal('matchMedia', () => ({ matches: true }));
		expect(() => tick()).not.toThrow();
	});

	it('ticks once for each mark the player makes, and not for undo, a no-op or when turned off', async () => {
		await app.init(await openStore());
		const spy = phone();
		app.toggle('charm-grubsong');
		expect(spy).toHaveBeenCalledTimes(1);
		app.toggle('charm-grubsong'); // unmarking is a mark too
		expect(spy).toHaveBeenCalledTimes(2);
		app.setLevel('charm-grubsong', 0); // already 0: nothing changed, nothing felt
		expect(spy).toHaveBeenCalledTimes(2);
		app.undo();
		expect(spy).toHaveBeenCalledTimes(2);
		// Quick setup marks silently (no toast), but it is still a tap that marked something.
		app.setLevel('charm-wayward-compass', 1, { silent: true });
		expect(spy).toHaveBeenCalledTimes(3);
		app.setAchievement('fk_defeat', true, 'Test of Resolve');
		expect(spy).toHaveBeenCalledTimes(4);
		// A mark that implies others is still one tick.
		const parent = ITEMS.find((i) => impliedBy(i.id).length > 0)!;
		app.toggle(parent.id);
		expect(app.profile.implied?.length).toBeGreaterThan(0);
		expect(spy).toHaveBeenCalledTimes(5);
		app.updateSettings({ haptics: false });
		app.toggle('charm-grubsong');
		app.setAchievement('fk_defeat', false, 'Test of Resolve');
		expect(spy).toHaveBeenCalledTimes(5);
		app.updateSettings({ haptics: true });
		app.resetProgress(app.profile.id);
		expect(spy).toHaveBeenCalledTimes(5);
	});

	it('keeps the haptics setting in a backup', () => {
		const p = createProfile('Main', 'main');
		const r = parseBackup(JSON.stringify(makeBackup([p], { ...DEFAULT_SETTINGS, haptics: false }, p.id)));
		expect(r.ok && r.backup.settings.haptics).toBe(false);
	});
});

describe('backup leaving the device', () => {
	it('says when the last backup was, by calendar day', () => {
		const now = new Date(2026, 11, 18, 9, 0).getTime();
		expect(lastBackupLabel(null, now)).toBe('No backup from this device yet');
		expect(lastBackupLabel(new Date(2026, 11, 18, 0, 5).getTime(), now)).toBe('Last backup today');
		expect(lastBackupLabel(new Date(2026, 11, 17, 23, 55).getTime(), now)).toBe('Last backup yesterday');
		expect(lastBackupLabel(new Date(2026, 11, 15, 12, 0).getTime(), now)).toBe('Last backup 3 days ago');
		expect(lastBackupLabel(new Date(2026, 10, 2, 12, 0).getTime(), now)).toBe('Last backup 2 Nov 2026');
		// A clock that moved backwards still reads as today, never "-1 days ago".
		expect(lastBackupLabel(now + 60_000, now)).toBe('Last backup today');
	});

	it('remembers the last backup on this device, outside the backup itself', async () => {
		await app.init(await openStore());
		expect(app.lastBackup).toBeNull();
		app.backedUp(1_700_000_000_000);
		await app.flush();
		expect((await (await openStore()).load()).lastBackup).toBe(1_700_000_000_000);
		await app.init(await openStore());
		expect(app.lastBackup).toBe(1_700_000_000_000);
		expect(app.exportBackup()).not.toHaveProperty('lastBackup');
		expect(JSON.stringify(app.exportBackup().settings)).not.toContain('lastBackup');

		const mem = memoryStore();
		expect((await mem.load()).lastBackup).toBeNull();
		await mem.putMeta('lastBackup', 5);
		expect((await mem.load()).lastBackup).toBe(5);
		await mem.putMeta('lastBackup', 'garbage');
		expect((await mem.load()).lastBackup).toBeNull();
	});

	it('keeps Last backup when a backup is imported', async () => {
		await app.init(await openStore());
		app.backedUp(1_700_000_000_000);
		const r = parseBackup(JSON.stringify(app.exportBackup()));
		expect(r.ok).toBe(true);
		if (r.ok) await app.importBackup(r.backup, 'replace');
		expect(app.lastBackup).toBe(1_700_000_000_000);
	});

	it('shares the same JSON as a .txt file, which Chrome allows and Import takes', () => {
		const d = new Date('2026-12-18T10:00:00Z');
		expect(backupFileName(d)).toBe('pale-ledger-backup-2026-12-18.json');
		expect(shareFileName(d)).toBe('pale-ledger-backup-2026-12-18.txt');
		for (const t of ['.json', 'application/json', '.txt', 'text/plain']) expect(BACKUP_ACCEPT.split(',')).toContain(t);
	});
});

/** Width and height of a PNG, from its IHDR chunk. */
async function pngSize(file: string): Promise<[number, number]> {
	const b = await readFile(file);
	expect(b.subarray(1, 4).toString('latin1')).toBe('PNG');
	return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

describe('app shortcuts', () => {
	it('offers Search and Tracker from the launcher, inside the app scope, with icons of the sizes they claim', async () => {
		const m = JSON.parse(await readFile(root('static/manifest.webmanifest'), 'utf8'));
		expect(m.shortcuts.map((s: { name: string }) => s.name)).toEqual(['Search', 'Tracker']);
		for (const s of m.shortcuts) {
			// Relative, so it follows BASE_PATH like start_url and scope.
			expect(s.url).toMatch(/^\.\/[a-z]+$/);
			await access(root(`src/routes/${s.url.slice(2)}/+page.svelte`));
			expect(s.short_name.length).toBeLessThanOrEqual(12);
			expect(s.icons.some((i: { sizes: string; purpose?: string }) => i.sizes === '96x96' && !i.purpose)).toBe(true);
			expect(s.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
			for (const i of s.icons) {
				const [w, h] = await pngSize(root(`static/${i.src}`));
				expect(`${w}x${h}`).toBe(i.sizes);
				expect(i.type).toBe('image/png');
			}
		}
	});
});
