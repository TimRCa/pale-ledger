import 'fake-indexeddb/auto';
import { describe, expect, it, beforeEach } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { createProfile, DEFAULT_SETTINGS } from '#lib/logic/progress.ts';
import { makeBackup, parseBackup, combine } from '#lib/store/backup.ts';
import { migrateProfile } from '#lib/store/migrate.ts';
import { openStore } from '#lib/store/db.ts';
import { SCHEMA_VERSION } from '#lib/data/meta.ts';
import { app } from '#lib/store/app.svelte.ts';

beforeEach(() => {
	globalThis.indexedDB = new IDBFactory();
});

describe('backup', () => {
	it('round-trips every field without loss', () => {
		const p = createProfile('Main', 'main');
		p.items = { 'boss-false-knight': 1, 'hog-gruz-mother': 3, 'unknown-future-id': 1 };
		p.achievements = { fk_defeat: 1700000000000 };
		p.notes = { 'boss-false-knight': 'Easy with Vengeful Spirit' };
		p.favorites = ['charm-grubsong'];
		p.later = ['grub-crossroads-acid'];
		p.lastCategory = 'charm';
		p.lastArea = 'greenpath';
		p.reveal = { 'dreamer-herrah': 1, 'ach:teacher': 2, 'name:ability-mantis-claw': 1 };
		p.lift = { categories: false, areas: true, names: 1, achievements: 0 };
		p.setupDone = true;
		const s = createProfile('Steel', 'steel-soul');
		const settings = { ...DEFAULT_SETTINGS, spoiler: 2 as const, view: 'grid' as const, lift: { categories: true, areas: false, names: 1 as const, achievements: 0 as const } };
		const text = JSON.stringify(makeBackup([p, s], settings, s.id));
		const r = parseBackup(text);
		expect(r.ok).toBe(true);
		if (!r.ok) return;
		expect(r.backup.profiles).toEqual([p, s]);
		expect(r.backup.settings).toEqual(settings);
		expect(r.backup.activeProfileId).toBe(s.id);
	});
	it('rejects foreign or broken files with a message', () => {
		expect(parseBackup('nope').ok).toBe(false);
		expect(parseBackup('{"format":"other"}').ok).toBe(false);
		expect(parseBackup('{"format":"pale-ledger-backup","schema":999,"profiles":[{}]}').ok).toBe(false);
	});
	it('merges by id, keeping the newer copy', () => {
		const a = { ...createProfile('A', 'main'), updatedAt: 10 };
		const b = { ...a, name: 'A newer', updatedAt: 20 };
		const c = createProfile('C', 'custom');
		expect(combine([a], [b, c], 'merge').map((x) => x.name)).toEqual(['A newer', 'C']);
		expect(combine([a], [c], 'replace')).toEqual([c]);
	});
	it('migrates odd input safely', () => {
		const m = migrateProfile({ name: '  X ', kind: 'weird', items: { a: true, b: 0, c: '2' }, favorites: ['x', 'x', 3] });
		expect(m.kind).toBe('custom');
		expect(m.name).toBe('X');
		expect(m.items).toEqual({ a: 1, c: 2 });
		expect(m.favorites).toEqual(['x']);
	});
});

describe('IndexedDB persistence', () => {
	it('stores and reloads profiles and settings', async () => {
		const s1 = await openStore();
		expect(s1.durable).toBe(true);
		const p = createProfile('Main', 'main');
		p.items['boss-gruz-mother'] = 1;
		await s1.putProfile(p);
		await s1.putMeta('activeId', p.id);
		await s1.putMeta('settings', { ...DEFAULT_SETTINGS, spoiler: 0 });
		const s2 = await openStore(); // simulates a reload / app update
		const data = await s2.load();
		expect(data.profiles).toEqual([p]);
		expect(data.activeId).toBe(p.id);
		expect(data.settings.spoiler).toBe(0);
	});
	it('keeps progress saved by an older app version', async () => {
		// Write a profile the way an older build might have stored it: old schema, an id the
		// current dataset does not know, and a field that no longer exists.
		const raw = await new Promise<IDBDatabase>((res, rej) => {
			const r = indexedDB.open('pale-ledger', 1);
			r.onupgradeneeded = () => {
				r.result.createObjectStore('profiles', { keyPath: 'id' });
				r.result.createObjectStore('meta');
			};
			r.onsuccess = () => res(r.result);
			r.onerror = () => rej(r.error);
		});
		await new Promise<void>((res, rej) => {
			const tx = raw.transaction('profiles', 'readwrite');
			tx.objectStore('profiles').put({ id: 'old', name: 'Old save', kind: 'main', createdAt: 1, updatedAt: 2, items: { 'charm-grubsong': 1, 'future-item': 3 }, achievements: { grubsong: 5 }, schema: 0, legacyField: true });
			tx.oncomplete = () => res();
			tx.onerror = () => rej(tx.error);
		});
		raw.close();
		const data = await (await openStore()).load();
		const p = data.profiles.find((x) => x.id === 'old')!;
		expect(p.items).toEqual({ 'charm-grubsong': 1, 'future-item': 3 });
		expect(p.achievements).toEqual({ grubsong: 5 });
		expect(p.schema).toBe(SCHEMA_VERSION);
	});
});

describe('app state', () => {
	it('toggles, implies, undoes and persists across reload', async () => {
		await app.init(await openStore());
		expect(app.profiles).toHaveLength(1);
		app.toggle('ability-mothwing-cloak');
		expect(app.level('ability-mothwing-cloak')).toBe(1);
		expect(app.level('boss-hornet-protector')).toBe(1); // implied
		app.undo();
		expect(app.level('ability-mothwing-cloak')).toBe(0);
		expect(app.level('boss-hornet-protector')).toBe(0);
		app.toggle('hog-gruz-mother');
		app.toggle('hog-gruz-mother');
		expect(app.level('hog-gruz-mother')).toBe(2);
		app.setAchievement('fk_defeat', true, 'Falsehood');
		const second = app.createProfile('Steel', 'steel-soul');
		app.toggle('boss-false-knight');
		await app.flush();

		const reloaded = await (await openStore()).load();
		expect(reloaded.profiles).toHaveLength(2);
		const main = reloaded.profiles.find((p) => p.name === 'Main playthrough')!;
		expect(main.items['hog-gruz-mother']).toBe(2);
		expect(main.achievements.fk_defeat).toBeGreaterThan(0);
		expect(reloaded.profiles.find((p) => p.id === second.id)!.items['boss-false-knight']).toBe(1);
		expect(reloaded.activeId).toBe(second.id);
	});
	it('takes back what an unmarked item had implied, but not what the player marked or something else implies', async () => {
		await app.init(await openStore());
		const flip = (id: string) => app.setLevel(id, app.level(id) ? 0 : 1, { silent: true });
		// A slip in Quick setup: King's Brand on and off again leaves Hornet in Kingdom's Edge unmarked.
		flip('ability-kings-brand');
		expect(app.level('boss-hornet-sentinel')).toBe(1);
		flip('ability-kings-brand');
		expect(app.level('ability-kings-brand')).toBe(0);
		expect(app.level('boss-hornet-sentinel')).toBe(0);
		expect(app.profile.implied).toBeUndefined();
		// Marked by the player first: stays when King's Brand is taken back.
		flip('boss-hornet-sentinel');
		flip('ability-kings-brand');
		flip('ability-kings-brand');
		expect(app.level('boss-hornet-sentinel')).toBe(1);
		flip('boss-hornet-sentinel');
		// Two endings imply the Hollow Knight fight: it stays until both are gone.
		flip('ending-hollow-knight');
		app.setMany(['ending-dream-no-more'], true);
		const both = [...app.profile.implied!];
		expect(both).toEqual(expect.arrayContaining(['boss-hollow-knight', 'boss-radiance']));
		flip('ending-hollow-knight');
		expect(app.level('boss-hollow-knight')).toBe(1);
		// Undo brings back the exact state, implied marks included.
		app.undo();
		expect(app.level('ending-hollow-knight')).toBe(1);
		expect([...app.profile.implied!]).toEqual(both);
		app.setMany(['ending-dream-no-more'], false);
		expect(app.level('boss-radiance')).toBe(0);
		expect(app.level('boss-hollow-knight')).toBe(1); // the other ending still implies it
		flip('ending-hollow-knight');
		expect(app.level('boss-hollow-knight')).toBe(0);
		await app.flush();
	});
	it('remembers opened hints per profile, hides them again, and resets them with the progress', async () => {
		await app.init(await openStore());
		app.setReveal('dreamer-herrah', 1);
		app.setReveal('ach:teacher', 2);
		expect(app.reveal('dreamer-herrah')).toBe(1);
		app.setReveal('dreamer-herrah', 0);
		expect(app.reveal('dreamer-herrah')).toBe(0);
		await app.flush();
		const reloaded = await (await openStore()).load();
		expect(reloaded.profiles[0].reveal).toEqual({ 'ach:teacher': 2 });
		app.resetProgress(app.profile.id);
		expect(app.reveal('ach:teacher')).toBe(0);
		app.undo();
		expect(app.reveal('ach:teacher')).toBe(2);
	});
	it('takes back a name asked for alone when the thing is hidden again', async () => {
		await app.init(await openStore());
		app.setReveal('name:ability-mantis-claw', 1);
		app.setReveal('ability-mantis-claw', 0);
		expect(app.reveal('name:ability-mantis-claw')).toBe(0);
		app.setReveal('name:ability-mantis-claw', 1);
		app.setReveal('ability-mantis-claw', 1);
		app.setReveal('ability-mantis-claw', 0);
		expect(app.profile.reveal).toBeUndefined();
	});
	it('keeps spoiler protection per save, and saves from before take over the old app-wide one', async () => {
		const store = await openStore();
		const old = createProfile('Old', 'main');
		await store.putProfile(old);
		await store.putMeta('settings', { ...DEFAULT_SETTINGS, lift: { categories: true, areas: false, names: 1, achievements: 0 } });
		await app.init(await openStore());
		expect(app.profile.lift).toEqual({ categories: true, areas: false, names: 1, achievements: 0 });
		const fresh = app.createProfile('New', 'main', { categories: false, areas: false, names: 0, achievements: 0 });
		expect(app.profile.id).toBe(fresh.id);
		app.setLift({ names: 2 });
		expect(app.profile.lift?.names).toBe(2);
		app.switchProfile(old.id);
		expect(app.profile.lift?.names).toBe(1);
		await app.flush();
		const reloaded = await (await openStore()).load();
		expect(reloaded.profiles.find((x) => x.id === fresh.id)!.lift?.names).toBe(2);
	});
	it('leaves a save without protection when nothing was changed app-wide, so it gets asked', async () => {
		await app.init(await openStore());
		expect(app.profile.lift).toBeUndefined();
	});
	it('drops reveal levels it does not understand', () => {
		const p = migrateProfile({ ...createProfile('x', 'main'), reveal: { a: 1, b: 3, c: 'x', 'area:greenpath': 2 } });
		expect(p.reveal).toEqual({ a: 1, 'area:greenpath': 2 });
	});
	it('imports a backup in replace mode', async () => {
		await app.init(await openStore());
		const p = createProfile('Imported', 'alternate');
		p.items['charm-grubsong'] = 1;
		const r = parseBackup(JSON.stringify(makeBackup([p], DEFAULT_SETTINGS, p.id)));
		if (!r.ok) throw new Error(r.error);
		await app.importBackup(r.backup, 'replace');
		expect(app.profile.name).toBe('Imported');
		const reloaded = await (await openStore()).load();
		expect(reloaded.profiles.map((x) => x.name)).toEqual(['Imported']);
	});
});
