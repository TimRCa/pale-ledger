/**
 * IndexedDB persistence. The database name and stores never change between app versions,
 * so progress survives updates; schema changes go through migrate.ts.
 * Falls back to memory when IndexedDB is unavailable (e.g. some private modes).
 */
import { openDB, type IDBPDatabase } from 'idb';
import type { Profile, Settings } from '#lib/logic/progress.ts';
import { migrateProfile, migrateSettings } from './migrate';

export const DB_NAME = 'pale-ledger';
const DB_VERSION = 1;

export interface Persisted {
	profiles: Profile[];
	activeId: string | null;
	settings: Settings;
	/** When a backup was last exported from this device (ms), or null. Not part of a backup. */
	lastBackup: number | null;
}

export interface Store {
	readonly durable: boolean;
	load(): Promise<Persisted>;
	putProfile(p: Profile): Promise<void>;
	deleteProfile(id: string): Promise<void>;
	replaceAll(profiles: Profile[]): Promise<void>;
	putMeta(key: 'activeId' | 'settings' | 'lastBackup', value: unknown): Promise<void>;
}

export async function openStore(): Promise<Store> {
	if (typeof indexedDB === 'undefined') return memoryStore();
	let db: IDBPDatabase;
	try {
		db = await openDB(DB_NAME, DB_VERSION, {
			upgrade(d) {
				if (!d.objectStoreNames.contains('profiles')) d.createObjectStore('profiles', { keyPath: 'id' });
				if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
			}
		});
	} catch {
		return memoryStore();
	}
	return {
		durable: true,
		async load() {
			const [rawProfiles, activeId, settings, lastBackup] = await Promise.all([db.getAll('profiles'), db.get('meta', 'activeId'), db.get('meta', 'settings'), db.get('meta', 'lastBackup')]);
			const profiles: Profile[] = [];
			for (const r of rawProfiles) {
				try {
					profiles.push(migrateProfile(r));
				} catch {
					/* skip unreadable record */
				}
			}
			profiles.sort((a, b) => a.createdAt - b.createdAt);
			return { profiles, activeId: typeof activeId === 'string' ? activeId : null, settings: migrateSettings(settings), lastBackup: time(lastBackup) };
		},
		async putProfile(p) {
			await db.put('profiles', p);
		},
		async deleteProfile(id) {
			await db.delete('profiles', id);
		},
		async replaceAll(profiles) {
			const tx = db.transaction('profiles', 'readwrite');
			await tx.store.clear();
			for (const p of profiles) await tx.store.put(p);
			await tx.done;
		},
		async putMeta(key, value) {
			await db.put('meta', value, key);
		}
	};
}

const time = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);

export function memoryStore(): Store {
	let profiles: Profile[] = [];
	const meta: Record<string, unknown> = {};
	return {
		durable: false,
		async load() {
			return { profiles: structuredClone(profiles), activeId: (meta.activeId as string) ?? null, settings: migrateSettings(meta.settings), lastBackup: time(meta.lastBackup) };
		},
		async putProfile(p) {
			profiles = [...profiles.filter((x) => x.id !== p.id), structuredClone(p)];
		},
		async deleteProfile(id) {
			profiles = profiles.filter((x) => x.id !== id);
		},
		async replaceAll(ps) {
			profiles = structuredClone(ps);
		},
		async putMeta(key, value) {
			meta[key] = structuredClone(value);
		}
	};
}

/** Ask the browser not to evict our data under storage pressure. */
export async function requestPersistence(): Promise<boolean> {
	try {
		if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
			if (await navigator.storage.persisted()) return true;
			return await navigator.storage.persist();
		}
	} catch {
		/* ignore */
	}
	return false;
}
