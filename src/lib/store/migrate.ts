/**
 * Brings saved or imported profiles up to the current schema. Never drops data it does not
 * understand: unknown item ids are kept, so a later dataset version can pick them up again.
 */
import { ID_ALIASES, SCHEMA_VERSION } from '#lib/data/meta.ts';
import { CATEGORY_BY_ID } from '#lib/data/categories.ts';
import type { CategoryId } from '#lib/data/types.ts';
import { DEFAULT_SETTINGS, LOG_MAX, newId, type Lift, type LogEntry, type Profile, type ProfileKind, type Settings } from '#lib/logic/progress.ts';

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

function logList(v: unknown): LogEntry[] | undefined {
	if (!Array.isArray(v)) return undefined;
	const out: LogEntry[] = [];
	for (const e of v) {
		if (!e || typeof e !== 'object') continue;
		const r = e as Record<string, unknown>;
		const at = Number(r.at);
		const level = Math.floor(Number(r.level));
		if (typeof r.id === 'string' && Number.isFinite(at) && level > 0) out.push({ id: alias(r.id), level, at });
	}
	out.sort((a, b) => a.at - b.at);
	return out.length ? out.slice(-LOG_MAX) : undefined;
}

function revealRecord(v: unknown): Record<string, 1 | 2> | undefined {
	const out: Record<string, 1 | 2> = {};
	if (v && typeof v === 'object')
		for (const [k, n] of Object.entries(v as Record<string, unknown>)) if (n === 1 || n === 2) out[k.includes(':') ? k : alias(k)] = n;
	return Object.keys(out).length ? out : undefined;
}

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
		log: logList(r.log),
		dismissed: Array.isArray(r.dismissed) ? [...new Set(r.dismissed.filter((x): x is string => typeof x === 'string' && x.includes('>')))] : undefined,
		implied: Array.isArray(r.implied) && r.implied.length ? strList(r.implied) : undefined,
		reveal: revealRecord(r.reveal),
		lift: r.lift && typeof r.lift === 'object' ? migrateLift(r.lift) : undefined,
		setupDone: r.setupDone === true ? true : undefined,
		schema: SCHEMA_VERSION
	};
}

const level = (v: unknown): 0 | 1 | 2 => (v === 1 || v === 2 ? v : 0);

function migrateLift(raw: unknown): Lift {
	const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Lift>;
	return { categories: r.categories === true, areas: r.areas === true, names: level(r.names), achievements: level(r.achievements) };
}

export function migrateSettings(raw: unknown): Settings {
	const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Settings>;
	const focus: CategoryId[] = Array.isArray(r.focus) ? [...new Set(r.focus.filter((c): c is CategoryId => typeof c === 'string' && CATEGORY_BY_ID.has(c as CategoryId)))] : [];
	// Quests are tracked by default: add them once to a choice made before that.
	if (r.questsAdded !== true && focus.length && !focus.includes('quest')) focus.push('quest');
	return {
		spoiler: r.spoiler === 0 || r.spoiler === 1 || r.spoiler === 2 ? r.spoiler : DEFAULT_SETTINGS.spoiler,
		view: r.view === 'grid' ? 'grid' : 'list',
		onlyCompletion: r.onlyCompletion === true,
		groupBy: r.groupBy === 'area' ? 'area' : 'category',
		// Before it was its own option, choosing By area also sorted category lists into areas: keep that.
		areaGroups: r.areaGroups === true || (r.areaGroups === undefined && r.groupBy === 'area'),
		filter: ['all', 'missing', 'done', 'available', 'unavailable'].includes(r.filter as string) ? (r.filter as Settings['filter']) : 'all',
		showExcluded: r.showExcluded !== false,
		focus,
		trackAchievements: r.trackAchievements === true,
		questsAdded: r.questsAdded === true || focus.length > 0,
		follow: r.follow !== false,
		keepAwake: r.keepAwake === true,
		// On unless it was turned off: saves from before the setting existed get the tick too.
		haptics: r.haptics !== false,
		lift: migrateLift(r.lift)
	};
}
