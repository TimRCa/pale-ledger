/**
 * Brings saved or imported profiles up to the current schema. Never drops data it does not
 * understand: unknown item ids are kept, so a later dataset version can pick them up again.
 */
import { ID_ALIASES, SCHEMA_VERSION } from '#lib/data/meta.ts';
import { DEFAULT_SETTINGS, newId, type Profile, type ProfileKind, type Settings } from '#lib/logic/progress.ts';

const KINDS: ProfileKind[] = ['main', 'steel-soul', 'speedrun', 'alternate', 'custom'];
const alias = (id: string) => ID_ALIASES[id] ?? id;

function numRecord(v: unknown): Record<string, number> {
	const out: Record<string, number> = {};
	if (v && typeof v === 'object')
		for (const [k, n] of Object.entries(v as Record<string, unknown>)) {
			const x = typeof n === 'boolean' ? (n ? 1 : 0) : Number(n);
			if (Number.isFinite(x) && x > 0) out[alias(k)] = Math.max(out[alias(k)] ?? 0, Math.floor(x));
		}
	return out;
}

function strRecord(v: unknown): Record<string, string> {
	const out: Record<string, string> = {};
	if (v && typeof v === 'object') for (const [k, s] of Object.entries(v as Record<string, unknown>)) if (typeof s === 'string' && s) out[alias(k)] = s;
	return out;
}

const strList = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string').map(alias))] : []);

export function migrateProfile(raw: unknown): Profile {
	const p = buildProfile(raw);
	for (const k of Object.keys(p) as (keyof Profile)[]) if (p[k] === undefined) delete p[k];
	return p;
}

function buildProfile(raw: unknown): Profile {
	if (!raw || typeof raw !== 'object') throw new Error('Profile is not an object');
	const r = raw as Record<string, unknown>;
	const now = Date.now();
	return {
		id: typeof r.id === 'string' && r.id ? r.id : newId(),
		name: typeof r.name === 'string' && r.name.trim() ? r.name.trim().slice(0, 60) : 'Imported save',
		kind: KINDS.includes(r.kind as ProfileKind) ? (r.kind as ProfileKind) : 'custom',
		createdAt: Number(r.createdAt) || now,
		updatedAt: Number(r.updatedAt) || now,
		items: numRecord(r.items),
		achievements: numRecord(r.achievements),
		notes: strRecord(r.notes),
		favorites: strList(r.favorites),
		later: strList(r.later),
		lastCategory: typeof r.lastCategory === 'string' ? r.lastCategory : undefined,
		lastArea: typeof r.lastArea === 'string' ? r.lastArea : undefined,
		setupDone: r.setupDone === true ? true : undefined,
		schema: SCHEMA_VERSION
	};
}

export function migrateSettings(raw: unknown): Settings {
	const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Settings>;
	return {
		spoiler: r.spoiler === 0 || r.spoiler === 1 || r.spoiler === 2 ? r.spoiler : DEFAULT_SETTINGS.spoiler,
		view: r.view === 'grid' ? 'grid' : 'list',
		onlyCompletion: r.onlyCompletion === true,
		groupBy: r.groupBy === 'area' ? 'area' : 'category',
		filter: ['all', 'missing', 'done', 'available', 'unavailable'].includes(r.filter as string) ? (r.filter as Settings['filter']) : 'all',
		showExcluded: r.showExcluded !== false
	};
}
