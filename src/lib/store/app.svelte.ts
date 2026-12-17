/**
 * Reactive application state (Svelte 5 runes). Holds profiles and settings, writes every change
 * to IndexedDB right away and keeps an undo stack for progress changes.
 */
import { ITEM_BY_ID } from '#lib/data/index.ts';
import { impliedBy } from '#lib/logic/evaluate.ts';
import { followArea, opensUp } from '#lib/logic/companion.ts';
import { useLift } from '#lib/logic/guide.ts';
import { createProfile, DEFAULT_SETTINGS, LOG_MAX, maxLevel, NO_LIFT, protectionOf, type Lift, type Profile, type ProfileKind, type Settings, type SpoilerLevel } from '#lib/logic/progress.ts';
import { combine, makeBackup, type Backup } from './backup';
import { memoryStore, openStore, requestPersistence, type Store } from './db';

interface Change {
	id: string;
	before: number;
	after: number;
}
interface UndoEntry {
	profileId: string;
	label: string;
	changes: Change[];
	achievements?: { id: string; before: number | undefined }[];
	/** The whole progress before the step (reset), restored as is on undo. */
	restore?: ProgressPart;
}

/** The parts of a profile that "Reset progress" clears. */
type ProgressPart = Pick<Profile, 'items' | 'achievements' | 'notes' | 'favorites' | 'later' | 'log' | 'lastArea' | 'lastCategory' | 'dismissed' | 'reveal'>;

export interface ResetOptions {
	/** Also clear notes, favourites and the Later list. */
	notes?: boolean;
}

export interface Toast {
	id: number;
	text: string;
	undo: boolean;
	/** Profile the Undo button acts on. */
	profileId?: string;
}

class AppState {
	ready = $state(false);
	durable = $state(true);
	profiles = $state<Profile[]>([]);
	activeId = $state<string>('');
	settings = $state<Settings>({ ...DEFAULT_SETTINGS });
	toast = $state<Toast | null>(null);
	private undoStack: UndoEntry[] = [];
	private store: Store = memoryStore();
	private queue: Promise<unknown> = Promise.resolve();
	private toastTimer: ReturnType<typeof setTimeout> | undefined;

	constructor() {
		// What is known depends on the active save's spoiler protection (reactive: read inside $derived).
		useLift(() => this.profile?.lift);
	}

	get profile(): Profile {
		return this.profiles.find((p) => p.id === this.activeId) ?? this.profiles[0];
	}

	get canUndo(): boolean {
		return this.undoStack.some((u) => u.profileId === this.activeId);
	}

	/** Whether there is something to undo on a profile (the active one by default). */
	canUndoFor(profileId = this.activeId): boolean {
		return this.undoStack.some((u) => u.profileId === profileId);
	}

	async init(store?: Store) {
		this.store = store ?? (await openStore());
		this.durable = this.store.durable;
		const data = await this.store.load();
		this.settings = data.settings;
		if (data.profiles.length === 0) {
			const p = createProfile('Main playthrough', 'main');
			data.profiles.push(p);
			await this.store.putProfile(p);
		}
		this.profiles = data.profiles;
		this.adoptLift();
		this.activeId = data.profiles.some((p) => p.id === data.activeId) ? data.activeId! : data.profiles[0].id;
		this.ready = true;
		if (!store) void requestPersistence();
	}

	/**
	 * Spoiler protection used to be one setting for the whole app. Saves that have none of their
	 * own take over a protection that was changed there, so nothing opens up or closes by itself.
	 */
	private adoptLift() {
		const old = this.settings.lift;
		if (!old || protectionOf(old) === 'full') return;
		for (const p of this.profiles)
			if (!p.lift) {
				p.lift = { ...old };
				this.persist(p);
			}
	}

	/** Wait for pending writes (used by tests and before export). */
	flush(): Promise<unknown> {
		return this.queue;
	}

	private write(fn: () => Promise<unknown>) {
		this.queue = this.queue.then(fn).catch((e) => {
			console.error('Saving failed', e);
			this.notify('Saving failed. Export a backup to be safe.');
		});
	}

	private persist(p: Profile) {
		p.updatedAt = Date.now();
		const snap = $state.snapshot(p) as Profile;
		this.write(() => this.store.putProfile(snap));
	}

	notify(text: string, undo = false) {
		clearTimeout(this.toastTimer);
		this.toast = { id: Date.now(), text, undo, profileId: this.undoStack.at(-1)?.profileId ?? this.activeId };
		this.toastTimer = setTimeout(() => (this.toast = null), undo ? 6000 : 3500);
	}

	/* ---------------------------------------------------------------- progress */

	level(id: string): number {
		return this.profile?.items[id] ?? 0;
	}

	private apply(p: Profile, changes: Change[]) {
		for (const c of changes) {
			if (c.after > 0) p.items[c.id] = c.after;
			else delete p.items[c.id];
		}
		// A mark that is taken back (unmark, undo) leaves the log too.
		if (p.log?.length) {
			const lower = new Map(changes.filter((c) => c.after < c.before).map((c) => [c.id, c.after]));
			if (lower.size) p.log = p.log.filter((e) => !lower.has(e.id) || e.level <= lower.get(e.id)!);
		}
	}

	/** Stop suggesting `item` as a follow-up of `source` on this profile. */
	dismissFollowUp(source: string, item: string) {
		const p = this.profile;
		const key = `${source}>${item}`;
		if (p.dismissed?.includes(key)) return;
		p.dismissed = [...(p.dismissed ?? []), key];
		this.persist(p);
	}

	/** How much the player chose to see of one thing (item id or a `revealKey`): 0, 1 = hint, 2 = full guide. */
	reveal(key: string): SpoilerLevel {
		return (this.profile?.reveal?.[key] ?? 0) as SpoilerLevel;
	}

	/**
	 * Remember how much to show of one thing on this profile, everywhere in the app. 0 hides it
	 * again, and for an item also takes back its name if only that was asked for.
	 */
	setReveal(key: string, level: SpoilerLevel) {
		const p = this.profile;
		if (!p) return;
		const name = !key.includes(':') && level === 0 ? `name:${key}` : undefined;
		if ((p.reveal?.[key] ?? 0) === level && !(name && p.reveal?.[name])) return;
		const next = { ...(p.reveal ?? {}) };
		if (level > 0) next[key] = level as 1 | 2;
		else delete next[key];
		if (name) delete next[name];
		p.reveal = Object.keys(next).length ? next : undefined;
		this.persist(p);
	}

	/** Hide every hint and guide opened on this profile again. */
	clearReveals() {
		const p = this.profile;
		if (!p?.reveal) return;
		p.reveal = undefined;
		this.persist(p);
		this.notify('Everything is spoiler-free again');
	}

	/** Change the spoiler protection of the active save: one switch, or all of it (an answer to "played before?"). */
	setLift(patch: Partial<Lift>) {
		const p = this.profile;
		if (!p) return;
		p.lift = { ...(p.lift ?? NO_LIFT), ...patch };
		this.persist(p);
	}

	/** Set where the player is now (Here screen). */
	setHere(area: string) {
		this.remember('lastArea', area);
	}

	/** Set an item's level. Finishing an item also finishes everything it implies. */
	setLevel(id: string, level: number, opts: { silent?: boolean } = {}) {
		const p = this.profile;
		const item = ITEM_BY_ID.get(id);
		if (!p || !item) return;
		const target = Math.max(0, Math.min(level, maxLevel(item)));
		const changes: Change[] = [{ id, before: p.items[id] ?? 0, after: target }];
		if (target >= maxLevel(item)) {
			for (const x of impliedBy(id)) {
				const xi = ITEM_BY_ID.get(x)!;
				const before = p.items[x] ?? 0;
				if (before < maxLevel(xi)) changes.push({ id: x, before, after: maxLevel(xi) });
			}
		}
		if (changes.every((c) => c.before === c.after)) return;
		this.apply(p, changes);
		const up = target > changes[0].before;
		if (up && !opts.silent) {
			p.log = [...(p.log ?? []), { id, level: target, at: Date.now() }].slice(-LOG_MAX);
			if (this.settings.follow) p.lastArea = followArea(item, p.lastArea);
		}
		this.undoStack.push({ profileId: p.id, label: item.name, changes });
		if (this.undoStack.length > 100) this.undoStack.shift();
		this.persist(p);
		if (!opts.silent) {
			const extra = changes.length - 1;
			const verb = target === 0 ? 'Unmarked' : target >= maxLevel(item) ? 'Marked' : `Level ${target}:`;
			const opened = up && target >= maxLevel(item) ? opensUp(p, id).length : 0;
			this.notify(`${verb} ${item.name}${extra ? ` (+${extra} implied)` : ''}${opened ? `. ${opened} new thing${opened > 1 ? 's' : ''} in reach` : ''}`, true);
		}
	}

	/** One tap: done <-> not done; multi-level items step up and wrap to 0. */
	toggle(id: string) {
		const item = ITEM_BY_ID.get(id);
		if (!item) return;
		const cur = this.level(id);
		const max = maxLevel(item);
		this.setLevel(id, max === 1 ? (cur ? 0 : 1) : cur >= max ? 0 : cur + 1);
	}

	/** Mark many items at once (Quick setup). One undo step. */
	setMany(ids: string[], done: boolean, label = 'Quick setup') {
		const p = this.profile;
		const changes: Change[] = [];
		const seen = new Set<string>();
		const add = (id: string, after: number) => {
			if (seen.has(id)) return;
			seen.add(id);
			const before = p.items[id] ?? 0;
			if (before !== after) changes.push({ id, before, after });
		};
		for (const id of ids) {
			const item = ITEM_BY_ID.get(id);
			if (!item) continue;
			add(id, done ? maxLevel(item) : 0);
			if (done) for (const x of impliedBy(id)) add(x, maxLevel(ITEM_BY_ID.get(x)!));
		}
		if (!changes.length) return 0;
		this.apply(p, changes);
		this.undoStack.push({ profileId: p.id, label, changes });
		this.persist(p);
		return changes.length;
	}

	undo(profileId = this.activeId) {
		const idx = this.undoStack.findLastIndex((u) => u.profileId === profileId);
		const p = this.profiles.find((x) => x.id === profileId);
		if (idx < 0 || !p) return;
		const [u] = this.undoStack.splice(idx, 1);
		if (u.restore) {
			Object.assign(p, structuredClone(u.restore));
			this.persist(p);
			this.notify(`Undone: ${u.label}`);
			return;
		}
		this.apply(
			p,
			u.changes.map((c) => ({ id: c.id, before: c.after, after: c.before }))
		);
		for (const a of u.achievements ?? []) {
			if (a.before) p.achievements[a.id] = a.before;
			else delete p.achievements[a.id];
		}
		this.persist(p);
		this.notify(`Undone: ${u.label}`);
	}

	setAchievement(id: string, unlocked: boolean, label: string) {
		const p = this.profile;
		const before = p.achievements[id];
		if (!!before === unlocked) return;
		if (unlocked) p.achievements[id] = Date.now();
		else delete p.achievements[id];
		this.undoStack.push({ profileId: p.id, label, changes: [], achievements: [{ id, before }] });
		this.persist(p);
		this.notify(`${unlocked ? 'Confirmed' : 'Unconfirmed'} ${label}`, true);
	}

	setNote(id: string, text: string) {
		const p = this.profile;
		if (text.trim()) p.notes[id] = text;
		else delete p.notes[id];
		this.persist(p);
	}

	toggleList(list: 'favorites' | 'later', id: string) {
		const p = this.profile;
		p[list] = p[list].includes(id) ? p[list].filter((x) => x !== id) : [...p[list], id];
		this.persist(p);
	}

	remember(key: 'lastCategory' | 'lastArea', value: string) {
		const p = this.profile;
		if (!p || p[key] === value) return;
		p[key] = value;
		this.persist(p);
	}

	/* ---------------------------------------------------------------- profiles */

	createProfile(name: string, kind: ProfileKind, lift?: Lift): Profile {
		const p = createProfile(name.trim() || 'New save', kind);
		if (lift) p.lift = { ...lift };
		this.profiles.push(p);
		this.write(() => this.store.putProfile($state.snapshot(p) as Profile));
		this.switchProfile(p.id);
		return p;
	}

	switchProfile(id: string) {
		if (!this.profiles.some((p) => p.id === id)) return;
		this.activeId = id;
		this.write(() => this.store.putMeta('activeId', id));
	}

	updateProfile(id: string, patch: Partial<Pick<Profile, 'name' | 'kind' | 'setupDone'>>) {
		const p = this.profiles.find((x) => x.id === id);
		if (!p) return;
		Object.assign(p, patch);
		this.persist(p);
	}

	duplicateProfile(id: string) {
		const src = this.profiles.find((x) => x.id === id);
		if (!src) return;
		const p = { ...structuredClone($state.snapshot(src) as Profile), ...createProfile(`${src.name} (copy)`, src.kind) };
		p.items = structuredClone($state.snapshot(src.items));
		p.achievements = structuredClone($state.snapshot(src.achievements));
		p.notes = structuredClone($state.snapshot(src.notes));
		p.favorites = [...src.favorites];
		p.later = [...src.later];
		if (src.reveal) p.reveal = { ...src.reveal };
		p.setupDone = true;
		this.profiles.push(p);
		this.write(() => this.store.putProfile($state.snapshot(p) as Profile));
	}

	/**
	 * Start a profile over: clears marked items, confirmed achievements, the session log, where
	 * you are and the hints you opened; notes, favourites and Later too when asked. Name, type and the profile itself stay.
	 * One undo step.
	 */
	resetProgress(id: string, opts: ResetOptions = {}) {
		const p = this.profiles.find((x) => x.id === id);
		if (!p) return;
		const snap = $state.snapshot(p) as Profile;
		const restore: ProgressPart = {
			items: snap.items,
			achievements: snap.achievements,
			notes: snap.notes,
			favorites: snap.favorites,
			later: snap.later,
			log: snap.log,
			lastArea: snap.lastArea,
			lastCategory: snap.lastCategory,
			dismissed: snap.dismissed,
			reveal: snap.reveal
		};
		p.items = {};
		p.achievements = {};
		p.log = undefined;
		p.lastArea = undefined;
		p.lastCategory = undefined;
		p.dismissed = undefined;
		p.reveal = undefined;
		if (opts.notes) {
			p.notes = {};
			p.favorites = [];
			p.later = [];
		}
		this.undoStack.push({ profileId: id, label: `reset of ${p.name}`, changes: [], restore });
		this.persist(p);
		this.notify(`Progress of ${p.name} reset`, true);
	}

	deleteProfile(id: string) {
		if (this.profiles.length <= 1) return;
		this.profiles = this.profiles.filter((p) => p.id !== id);
		this.undoStack = this.undoStack.filter((u) => u.profileId !== id);
		this.write(() => this.store.deleteProfile(id));
		if (this.activeId === id) this.switchProfile(this.profiles[0].id);
	}

	/* ---------------------------------------------------------------- settings & backup */

	updateSettings(patch: Partial<Settings>) {
		Object.assign(this.settings, patch);
		const snap = $state.snapshot(this.settings);
		this.write(() => this.store.putMeta('settings', snap));
	}

	exportBackup(): Backup {
		return makeBackup($state.snapshot(this.profiles) as Profile[], $state.snapshot(this.settings) as Settings, this.activeId);
	}

	async importBackup(b: Backup, mode: 'replace' | 'merge') {
		const profiles = combine($state.snapshot(this.profiles) as Profile[], b.profiles, mode);
		this.profiles = profiles;
		this.undoStack = [];
		if (mode === 'replace') this.settings = { ...b.settings };
		this.adoptLift();
		const active = profiles.find((p) => p.id === (mode === 'replace' ? b.activeProfileId : this.activeId)) ?? profiles[0];
		this.activeId = active.id;
		const snapP = $state.snapshot(this.profiles) as Profile[];
		const snapS = $state.snapshot(this.settings);
		this.write(async () => {
			await this.store.replaceAll(snapP);
			await this.store.putMeta('settings', snapS);
			await this.store.putMeta('activeId', active.id);
		});
		await this.flush();
	}
}

export const app = new AppState();
export type { AppState };
