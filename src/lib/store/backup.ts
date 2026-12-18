/** JSON backup format: export everything, import without losing anything. */
import { DATA_VERSION, SCHEMA_VERSION } from '#lib/data/meta.ts';
import type { Profile, Settings } from '#lib/logic/progress.ts';
import { migrateProfile, migrateSettings } from './migrate';

export const BACKUP_FORMAT = 'pale-ledger-backup';

export interface Backup {
	format: typeof BACKUP_FORMAT;
	version: 1;
	exportedAt: string;
	dataVersion: string;
	schema: number;
	activeProfileId: string | null;
	settings: Settings;
	profiles: Profile[];
}

export function makeBackup(profiles: Profile[], settings: Settings, activeProfileId: string | null, now = new Date()): Backup {
	return {
		format: BACKUP_FORMAT,
		version: 1,
		exportedAt: now.toISOString(),
		dataVersion: DATA_VERSION,
		schema: SCHEMA_VERSION,
		activeProfileId,
		settings: structuredClone(settings),
		profiles: structuredClone(profiles)
	};
}

export function backupFileName(now = new Date()): string {
	return `pale-ledger-backup-${now.toISOString().slice(0, 10)}.json`;
}

/**
 * The name of a backup handed to another app through the share sheet. Chrome shares only a short
 * list of file types (on Android and desktop alike) and JSON is not on it, so the same JSON goes
 * out as plain text; Import takes `.txt` as well as `.json`.
 */
export function shareFileName(now = new Date()): string {
	return backupFileName(now).replace(/\.json$/, '.txt');
}

/** What the file picker on Import accepts: a downloaded backup (.json) and a shared one (.txt). */
export const BACKUP_ACCEPT = 'application/json,.json,text/plain,.txt';

const DAY = 24 * 60 * 60 * 1000;

/** "Last backup today", "… yesterday", "… 3 days ago", "… 2 Nov 2026"; or none yet. By calendar day, in local time. */
export function lastBackupLabel(at: number | null, now = Date.now()): string {
	if (!at) return 'No backup from this device yet';
	const day = (t: number) => {
		const d = new Date(t);
		return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
	};
	const days = day(now) - day(at);
	if (days <= 0) return 'Last backup today';
	if (days === 1) return 'Last backup yesterday';
	if (days < 30) return `Last backup ${days} days ago`;
	return `Last backup ${new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

export type ParseResult = { ok: true; backup: Backup } | { ok: false; error: string };

export function parseBackup(text: string): ParseResult {
	let raw: unknown;
	try {
		raw = JSON.parse(text);
	} catch {
		return { ok: false, error: 'This file is not valid JSON.' };
	}
	if (!raw || typeof raw !== 'object') return { ok: false, error: 'This file does not contain a backup.' };
	const r = raw as Record<string, unknown>;
	if (r.format !== BACKUP_FORMAT) return { ok: false, error: 'This is not a Pale Ledger backup file.' };
	if (typeof r.schema === 'number' && r.schema > SCHEMA_VERSION) return { ok: false, error: 'This backup was made by a newer version of the app. Update the app first.' };
	if (!Array.isArray(r.profiles) || r.profiles.length === 0) return { ok: false, error: 'The backup contains no profiles.' };
	try {
		const profiles = r.profiles.map(migrateProfile);
		return {
			ok: true,
			backup: {
				format: BACKUP_FORMAT,
				version: 1,
				exportedAt: typeof r.exportedAt === 'string' ? r.exportedAt : '',
				dataVersion: typeof r.dataVersion === 'string' ? r.dataVersion : '',
				schema: SCHEMA_VERSION,
				activeProfileId: typeof r.activeProfileId === 'string' ? r.activeProfileId : null,
				settings: migrateSettings(r.settings),
				profiles
			}
		};
	} catch (e) {
		return { ok: false, error: `The backup is damaged: ${(e as Error).message}` };
	}
}

/**
 * Combine imported profiles with existing ones.
 * - replace: the backup becomes the full state.
 * - merge: profiles with the same id are replaced by the newer one; others are added.
 */
export function combine(existing: Profile[], incoming: Profile[], mode: 'replace' | 'merge'): Profile[] {
	if (mode === 'replace') return incoming;
	const out = new Map(existing.map((p) => [p.id, p]));
	for (const p of incoming) {
		const cur = out.get(p.id);
		if (!cur || p.updatedAt >= cur.updatedAt) out.set(p.id, p);
	}
	return [...out.values()];
}
