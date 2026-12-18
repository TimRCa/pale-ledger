# Pale Ledger

An unofficial, offline companion app and progress tracker for **Hollow Knight** (the original game, with Hidden Dreams, The Grimm Troupe, Lifeblood and Godmaster). It is built for playing on a console with your phone beside you: you mark what you have done, and the app shows what is missing, where it is and how to get it.

- **Here** follows the area you are playing in: what is in reach there, one thing at a time as a silhouette, with hints you open step by step (closed → whisper → hint → full guide with the map, remembered per save), a quick field to mark anything you just got, heads-up warnings, and where to go next.
- **Tracker**: pick what you care about (e.g. only bosses and charms, achievements, or a preset) and see it together as a picture grid that lights up as you play.
- Companion touches: "new paths" after an ability, "did you also get…?" after a fight, and a keep-the-screen-on switch for playing with the phone beside the console.
- Installable PWA (Android first, works on desktop), fully offline after the first visit.
- No account, server, ads, tracking or payments. Progress stays in IndexedDB on the device.
- Three separate goals: **Pure Completion (112%)**, **all 63 achievements**, and **Everything**.
- Several save profiles (Main, Steel Soul, Speedrun, Alternate achievements), JSON backup and restore.

Not affiliated with or endorsed by Team Cherry. The world map (CC BY-SA 3.0) and small item icons come from the Hollow Knight Wiki via hollowknightinteractivemap.com, and boss pictures from the Hollow Knight Fandom wiki; they are bundled for offline use; see [Sources and licences](#sources-and-licences). No sprites, music or game files are included.

---

## Contents

1. [Development](#development)
2. [Build and hosting](#build-and-hosting)
3. [Installing on Android](#installing-on-android)
4. [Backup and moving to a new phone](#backup-and-moving-to-a-new-phone)
5. [Tests](#tests)
6. [How it is built](#how-it-is-built)
7. [Data, rules and scope](#data-rules-and-scope)
8. [Sources and licences](#sources-and-licences)
9. [Updating the dataset](#updating-the-dataset)

---

## Development

Requirements: Node.js 22 or newer.

```sh
npm install
npm run dev          # http://localhost:5173
npm run check        # svelte-check + TypeScript
npm test             # unit tests (Vitest)
```

The service worker is only active in the production build. To try offline mode, use `npm run build && npm run preview` (http://localhost:4173).

> SvelteKit 3 removed the `$lib` alias. This project uses Node subpath imports instead: `#lib/...` is declared in `package.json` → `imports`, and imports name the file with its extension, e.g. `import { app } from '#lib/store/app.svelte.ts'`.

## Build and hosting

```sh
npm run build        # static site in build/
```

`build/` is a plain static single-page app (SvelteKit `adapter-static` with an `index.html` fallback) and can be served by any static host. Requirements:

- **HTTPS** (needed for installation and the service worker; `localhost` is exempt).
- **SPA fallback**: unknown paths must serve `index.html`. Most hosts do this when configured as an SPA. Without it, deep links such as `/item/charm-grubsong` only work after the app is installed or has been opened once (the service worker then serves the shell).

### Hosting in a sub-folder (e.g. GitHub Pages)

Set `BASE_PATH` at build time to the folder the site lives in:

```sh
BASE_PATH=/pale-ledger npm run build
```

For GitHub Pages this repository includes `.github/workflows/pages.yml`. On every push to `main` it installs, runs the unit tests, builds with `BASE_PATH=/<repository name>`, copies `index.html` to `404.html` (so deep links fall back to the app) and publishes. One-time setup: repository **Settings → Pages → Source: GitHub Actions**. The site is then at `https://<owner>.github.io/<repository name>/`.

Netlify, Cloudflare Pages and Vercel work at the root with no `BASE_PATH`; configure them as an SPA (Netlify: `_redirects` with `/* /index.html 200`).

### Updates

Each build gets a new version. The service worker precaches the new files, takes over, and the app says "App updated. Your progress is untouched." Progress lives in IndexedDB, which the service worker never touches, and stored profiles are migrated on load (unknown ids are kept, renamed ids are mapped through `ID_ALIASES`), so updates never lose progress.

## Installing on Android

1. Open the site in **Chrome**.
2. Use **Install app** on the More screen when offered, or Chrome's menu **⋮ → Install app** (on some versions **Add to Home screen**).
3. Start it from the home screen. It opens full screen like a normal app and works without a connection.
4. Long-press the app's icon for two shortcuts: **Search** and **Tracker**. They open those screens directly, offline too. Android picks up shortcuts when Chrome refreshes the installed app (on launch, at most about once a day), so an app installed before they existed shows them only after that refresh.

Desktop Chrome and Edge show an install icon in the address bar. On iPhone, use Safari → Share → Add to Home Screen.

The app asks the browser for persistent storage so Android does not clear your progress when space runs low. The More → Backup screen shows whether that was granted; make regular backups anyway.

## Backup and moving to a new phone

More → **Backup**:

- **Share backup…** (where the browser can share files: Android Chrome, Safari, Chrome on Windows and macOS) hands every profile, note, favourite and setting to another app through the system share sheet: Drive, mail, a chat with yourself. Chrome shares only a short list of file types and JSON is not on it, so the shared file is the same JSON named `pale-ledger-backup-<date>.txt`. Closing the share sheet does nothing; if the browser refuses to share, the backup downloads instead.
- **Download backup (.json)** saves the same backup as a file. It is the main button where sharing files is not possible.
- **Last backup** (under Export, and on the Backup row in More) says when a backup last left this device, by share or download (kept on the device only, not in the backup).
- **Choose backup file** reads a backup (`.json` or a shared `.txt`) and shows what it contains, then:
  - **Merge** adds the backup's profiles and keeps the newer copy of any profile on both sides.
  - **Replace all** swaps every profile on this device for the backup.

Backups are plain JSON (`"format": "pale-ledger-backup"`, with a schema number). Older backups are migrated on import; a backup from a newer app version is refused instead of being half-read.

### Starting over

More → **Profiles** → the edit icon next to a profile → **Reset progress**. It clears everything marked on that profile (items, confirmed achievements, the session history and where you are) and keeps its name, type and every other profile; tick *Also clear notes, favourites and Later* to clear those too. It is one undo step (the Undo button in the message right after). Settings such as what you track stay, since they belong to the app, not to a profile.

## Tests

```sh
npm test                 # unit tests: data integrity, rules, logic, storage
npm run test:e2e         # end-to-end in Chromium (builds and serves the app)
npm run verify:links     # checks map deep links against the live site
```

**Unit tests** (`tests/unit`):

- Data: unique ids, no broken references, every requirement, choice, completion rule and achievement points at a real element.
- Rules: the completion table adds up to exactly 112; there are exactly 63 achievements; 46 grubs, 16 mask shards, 9 vessel fragments, 6 Pale Ore, 40 charm slots, 3 Dreamers, 7 Warrior Dreams.
- No double counting: charm variants share one slot; masks and vessels only count in full; only Pantheons 1–4 count; the Grimm outcome counts once.
- Multi-profile achievement totals; Steel Soul and speedrun achievements are kept to their own runs.
- Backup round-trip without data loss; persistence across reload; a profile stored by an older version (old schema, unknown ids) loads without losing anything (IndexedDB via `fake-indexeddb`).
- Every map marker id exists in the snapshot of the interactive map (`tests/fixtures/imap-marker-ids.json`).
- Bundled artwork: both map images and every icon a marker or category uses exist, every marker lies on the map, and every marker the dataset uses has a position; every boss and Warrior Dream has a picture file.
- Whispers: every hinted thing has its own whisper (never falling back to its place), one to three fragments of at most nine words, shorter than its hint, never containing its name or aliases.
- One list per item: the 112% splits over the checklist categories and adds up to 112 (the completion screen and Tracker link into those lists instead of keeping their own).
- Android platform (`platform.test.ts`): haptics on by default and kept in backups, a tick only with the Vibration API and a touch screen, one tick per mark (not for undo, a no-op, reset or when turned off), a blocked vibration never breaking a mark; Last backup by calendar day, kept on the device and outside the backup, kept through an import; the shared file name and what Import accepts; the manifest's Search and Tracker shortcuts pointing at real routes inside the scope, with icons of the sizes they claim.
- Navigation: which tab a screen lights (its own, or the one it was opened from), Back and Forward through in-app history, a change of view not counting as a step, and a reload starting again (`tabs.test.ts`); a requirement shared by a thing and its area listed once; category lists staying sorted into areas for whoever had chosen By area, as its own option.

**End-to-end tests** (`tests/e2e`) run against the production build on three devices: Pixel 7 (Android), a 360 px wide small phone, and desktop. They cover every screen rendering without errors or sideways scrolling, the bottom navigation, Here following the player with the hint ladder (whisper first, hint straight back to spoiler-free, remembered across reload) and area picker, a secret category staying unnamed until the game tells you while Here's quick field still marks it, the *played before?* question, a harmless name hidden with Full and shown alone with one tap, lifting protections in More, a thing's own spoiler level on its detail page surviving a reload, choosing a Tracker subset and marking from a tile, the subset applying in Checklist, area pages and Achievements with the Everything switch, one-tap toggle with undo, persistence across reload, live search, backup export and import into an empty browser, Back returning to the screen a thing was opened from at the same scroll with its tab lit, Back keeping a list filter but resetting the spoiler level (on-screen and system back), a screen opened directly going up to its parent in place of itself, Checklist by area (its tab, its switch, no Areas row in More), switching saves from the save pill, every control being a 48px target (drawn or by its hit area, also inside List options and Switch save), no hit area overlapping another (also where chip rows wrap), a tap at the edge of a hit area doing what its control does, Got it filling as Done on an item and Confirm unlocked turning gold on an achievement page, List options narrowing a list and saying so (the dot on Tune, the count, Group by area kept apart from the Checklist's view), Journal pips on a thing with levels, the Android platform layer (a tick on marking with its Display switch and no setting without the Vibration API; a backup shared as text, the share sheet closed or refused, Download as the fallback, Last backup, a shared `.txt` restoring on a fresh device; the Search and Tracker shortcuts opening offline), and **offline mode** (service worker installed, network cut, reload and navigate, open a page never visited online).

The platform tests run in emulated Chromium with the browser APIs stubbed: they check what the app asks for and what it does when the browser says no. Whether a phone actually vibrates, what the share sheet offers and what a long press on the icon shows can only be checked on a real Android phone (see Phase 3 in [REDESIGN-PLAN.md](REDESIGN-PLAN.md)).

The Playwright version is pinned to the one installed in the development container. Elsewhere run `npx playwright install chromium` once.

**Link check.** `npm run verify:links` downloads the interactive map's public marker list and compares it with the snapshot, and requests every area page. `-- --update` refreshes the snapshot; then run `npm test` to see if any dataset marker disappeared. `-- --wiki` also requests every wiki page, but hollowknight.wiki blocks automated requests (HTTP 403), so those results are informational only: **wiki links are built from page titles and have not been machine-verified.** Behind an HTTP proxy, run with `NODE_USE_ENV_PROXY=1`.

## How it is built

SvelteKit 3 + Svelte 5 + TypeScript, static output. Three strictly separate layers:

```
src/lib/data/      Game data: what exists. Versioned, stable ids, no logic.
  types.ts           Shapes of every record
  items/*.ts         731 elements (abilities, charms, bosses, journal, Godhome, …)
  areas.ts           20 areas with map slugs and access requirements
  categories.ts      32 categories
  completion.ts      The 112% table
  achievements.ts    63 achievements with machine-readable rules
  choices.ts         Exclusive choices and points of no return
  sources.ts         Source and licence for the data
  art.ts             Marker positions and icon names (generated by scripts/fetch-art.mjs)
  wiki-art.ts        Wiki picture per item and per category (generated by scripts/fetch-wiki-art.mjs)
  meta.ts            DATA_VERSION, SCHEMA_VERSION, ID_ALIASES
src/lib/logic/     Pure functions over (data, profile)
  progress.ts        Profile and settings shapes
  evaluate.ts        Status, requirements, completion %, achievements, Everything
  guide.ts           Spoiler handling, search, warnings, suggestions, links
  companion.ts       Here view, following, new paths, sessions, tracker presets
src/lib/store/     User progress
  db.ts              IndexedDB (idb), with an in-memory fallback
  app.svelte.ts      Reactive app state, write queue, undo
  backup.ts          Export / import / merge
  migrate.ts         Schema and id migrations
src/lib/ui/        Components (icons, item pictures, rows, cards, world map, nav)
  GotIt, Check, Pips   Marking: Got it for one thing, the list checkbox, Journal pips for levels
  Segmented, Toggle    One of a few (radio or tabs); an on/off setting as a row (switch)
  ListHeader           The top of every list: spoiler switch and List options (Tune)
  tabs.ts            Which tab a screen lights; the in-app history Back follows
  history.svelte.ts  Back like Android's back gesture, with an up-to-parent fallback
src/routes/        Screens
src/service-worker Offline cache
static/            Manifest, app icons, art/ (world map and item icons)
scripts/           App icon generator, artwork fetcher, link checker
tests/             Unit, e2e, fixtures
```

Each element is defined once. Everything else refers to it by id: completion rules, achievement rules, choices, requirements and implications (`implies`: e.g. marking Kingsoul also marks both White Fragments).

**Progression model.** `requires` is an and/or tree of ids. An element is *reachable now* when its requirements and its area's access requirements are met. Area routes and requirements marked `approx` are treated as guidance ("maybe reachable"), because skips and alternative routes exist. Choices (Grimm Troupe ending, Zote, the Nailsmith) exclude the other side once one is taken. Points of no return list what to finish first; Here warns about them without spoilers before they become reachable.

**Spoilers.** The app is as spoiler-free as it can be: whatever you have not come across in the game stays hidden, but a hint is always one tap away. Three levels (Spoiler-free, Hint, Full guide), with a whisper before the hint on cards. What is shown depends on what you know (`src/lib/logic/guide.ts`):

- **Things you marked** (and areas you have been to) are always named.
- **Secret categories.** Some categories are spoilers in themselves (`secret` in `categories.ts`): Dreamers, Warrior Dreams, Whispering Roots and the Seer's rewards until you have the Dream Nail, the Pantheons and Hall of Gods until you know Godhome, the White Palace until you know it. Until then their things show as "Something undiscovered" with a ? picture, the category name is hidden everywhere (Checklist, Tracker, achievement groups, requirement counts, presets), and achievements about them are hidden too. A category is also known as soon as you mark one of its things. When the game itself shows the things of a category, the app shows them too: the Dreamer Shrine, where the Dream Nail is found, tells where the Dreamers sleep, so their names and places open up with the Dream Nail (`revealWhen`).
- **Everything else not found yet** shows as "Undiscovered charm · King's Pass" with the category picture: category and area stay visible, name and picture do not. With protection *Full* (the default for a first playthrough) this includes harmless things such as Fury of the Fallen or False Knight. A hint names harmless and mild things; the big story spoilers (spoiler rank 2: Void Heart, the Radiance…) are named only by the full guide.
- **Only the name.** For anything but a big story spoiler, tapping the hidden name on a Here card (or *Show only the name* on its detail page) shows just the name, without the hint (`name:<id>` in `profile.reveal`). *Hide* takes it back. Hints never name the item, so name and hint answer different questions: what it is, and where.
- **What the game has shown you.** Once you have bought something in a shop (Sly, Iselda, Salubra, the Leg Eater), the rest of what it sells right now is named, because the game showed it to you there (`src/lib/data/shops.ts`). Stock that appears later (Sly after the Shopkeeper's Key) opens up when its requirement is met. Rewards handed out one at a time (Grubfather, Seer) and bosses whose name you have seen on screen are not guessed: the app cannot know you met them, so a tap on the name or marking it does it.
- **What you opened is remembered.** The ladder (on a card on Here, in the Tracker, on area pages, warnings and achievements, and on an item's or achievement's own page) sets one level per thing, kept on the profile (`profile.reveal`) and shared by every screen. For an item the first step is *Whisper* (kept as `whisper:<id>`), then Hint; Hint can go to Full guide or straight back to spoiler-free (*Hide*, which also takes the whisper and an opened name back). *More → Spoiler protection → Hide all again* clears them.
- **Peeks.** Lists (Tracker, Checklist by category and by area, Achievements, Search, Quick setup) have a Spoiler-free · Hint · Full guide switch for the whole page, at the top of the list; it is not remembered and resets on another page, including when you go Back to a list (`src/lib/ui/spoil.svelte.ts`, reset in `+layout.svelte`). On a detail page, the names of requirements and linked achievements have their own quick peek.
- **Protection per save.** *More → Spoiler protection* sets each protection for the active save: *Secret categories* and *Area names* (switches: On is protected), *Things not found yet* and *Achievements not earned yet* (Full / Light / Off; Full hides every name, Light keeps only the big story spoilers hidden). A new save asks *Have you played Hollow Knight before?*: *No, first time* sets everything to Full, *Yes, a little* sets Light with categories and areas shown, *Yes, I know it well* turns it off. Steel Soul, Speedrun and Alternate saves suggest *Yes, a little*. The first save asks on Here. The profile stores the opposite, what is lifted (`profile.lift`); the name settings never name a secret category, which has its own switch. Saves from before take over the app-wide protection (`settings.lift`) if it was changed. `settings.spoiler` is only kept so old backups load.
- **Quick setup** asks first whether to show names while this save hides them, since it is for saves already under way. Big story spoilers stay hidden either way.

Search only finds hidden things when you type the start of their real name (at least 4 letters) or an exact name or alias, never through their area or category, and they keep their placeholder unless you typed the name in full. Warnings about irreversible steps are always shown, worded without spoilers. A warning on Here opens Choices & warnings scrolled to that one warning (`?focus=<id>`).

## Getting around

Five tabs: Here, Tracker, Checklist, Achievements, More. **Checklist** has two views, *By category* and *By area* (every place with what is left there, and the world map); the tab opens on the one you used last. Every list starts the same way: the spoiler switch, and beside it **List options** for what the list shows (what you track or everything, 112% only, Group by area, layout). One thing is marked with **Got it** (Done once marked) or, in a list, its checkbox; levels show as pips. **Back** (the arrow, or Android's back gesture) returns to the screen you came from, where you were and with its filters, but spoiler-free again; a screen opened from a link goes up to its parent. The lit tab is the one you came from: an item opened from the Tracker keeps Tracker lit. Tap the **save** name in the top bar to switch saves in one tap; *Manage profiles* there opens More → Profiles.

## Companion: Here and Tracker

**Here** (the start screen) is built around one question: where are you? It shows the current area (`profile.lastArea`) and:

- **In reach here**: open, reachable items in the area, most useful first (completion, achievements, what they unlock, missable). Here offers one at a time on a large card: a round plate with the thing's picture once you know it, or a dark silhouette of its category while it is undiscovered. The card has its own spoiler ladder: closed (only the area) → **Whisper** (one to three short dream fragments, never the name or the answer; `src/lib/data/whispers.ts`) → **Hint** → **Full guide** (exact spot, how the fight starts, how it can be missed, and the map), and **Hide** back to closed from any step. The level is remembered for that thing on this save. Tap **Got it** to mark it and the next thing steps forward. The rest wait below as up to four small silhouettes (tap one to bring it forward) with *N more in reach*; *Show all* lists them as cards. Here ends after the heads-up: everything beyond this place waits folded under **Further** (see below).
- **Got something?** A search field right under the area: type a name and mark it in one tap, also for things the app still hides (they match once you type the first 4 letters of their real name, and keep their placeholder unless you typed it in full). `QuickFind.svelte`.
- **Follow me** (on by default; with *Screen on* and *Area* it sits near the end of Here, above Further): marking anything moves Here to that item's area, unless the item also belongs to where you are. **Change** opens an area picker (recent areas first, then reachable ones; undiscovered names stay hidden unless you ask).
- **Heads-up**: points of no return and exclusive choices in this area, and any that are reachable elsewhere, worded without spoilers. Each one opens in place with its own ladder (`WarningCard.svelte`, also on area pages): *Hint* names it and lists what to do first, *Full guide* says what happens and shows the options of a choice, *Hide* closes it again.
- **Session log**: every single mark is logged (`profile.log`, last 300), and marks less than 90 minutes apart form a session. Here does not show the session itself (to keep the start screen calm); the log only drives *Did you also get…?* and *New paths* below, which appear only while a session is going.
- **Did you also get…?** After you mark a fight (boss, Warrior Dream, Dreamer, Colosseum trial, Grimm), Here asks about what usually comes right after it: its reward (an item that marks the fight as done too, e.g. Mark of Pride after the Mantis Lords) and things in the same area that needed the fight and are reachable now (e.g. the treasury seal and chest). At most three per fight, never endings, journal entries, other fights or one side of a choice. Rewards stay unnamed ("A charm from this fight") until you tap *Show names*. When you track a subset, it only asks about tracked things (with *Everything* it asks about all). *Got it* marks it; *Not now* stops asking for that one (`profile.dismissed`). The same box shows on a fight's hint card in the Tracker and on its detail page once it is marked.
- **New paths**: after a mark that opens things up (Mantis Claw, a key…): "Mantis Claw opened new paths", how many tracked things came into reach and in which areas; tap an area to go there. It belongs to that moment: it goes away after three newer marks, 30 minutes, or when closed with × (remembered per mark in `profile.dismissed`).
- **Looks earned**: achievements whose conditions look met, with a Confirm button (the app cannot read your save).
- **Charm loadout** (on every boss, Warrior Dream and Grimm fight, here, in the Tracker and on the detail page): closed by default and marked as a spoiler, because it says what the fight is like. Opened, it builds a loadout from the charms marked on this save that fits your notches (3 + notches found), in the order that suits that fight, with a short reason per charm. Charms that need something you lack (Sharp Shadow without Shade Cloak, spell charms without a spell) are skipped; Fragile charms are flagged as breaking on death, except in dream fights. Charms you have not found yet that would help are only counted; their names need a second tap. Data in `src/lib/data/loadouts.ts`, logic in `src/lib/logic/loadout.ts`.
- **Further**: one quiet row at the end ("most in reach: Forgotten Crossroads · 39 maybe here · 14 for later") that unfolds *Maybe reachable here*, *Come back later* (with what is still needed), **Where next** (the areas with most in reach) and **Worth a trip** (the best single things elsewhere). It opens by itself when nothing is in reach here.
- **Screen on** keeps the phone awake while the app is open (Screen Wake Lock API, where supported).
- **Vibrate when marking** (More → Display, on by default): a 10ms tick when you mark or unmark something, by any control (list checkbox, Got it on a card, in the Tracker sheet or on a page, Confirm unlocked, Quick setup), so a mark made without looking is felt. Undo, reset, import and the marks a step makes by implication are not felt. Offered only where a tick can be felt: a touch screen with the Vibration API (Android Chrome; not Safari on iPhone, not desktop). Turning it on gives one tick (`src/lib/ui/haptics.ts`).

**Tracker** asks once what you want to follow: a preset (Bosses & charms, 112% essentials, Collector, Explorer, Hunter, Godhome) or your own mix of categories (`settings.focus`). It then shows the three goals as a ruled list (Completion with what is left to 112%, Achievements, Everything; each opens its page), a row of chips that jump to each tracked category with its count, and every tracked item as a tile with a round plate, like a page of the Hunter's Journal: its picture once found (lit), its own shape in shadow while unfound but named, the shadow of its kind with "?" while unnamed; a lavender edge when it is in reach, a fainter plate with a lock when it needs something first, crossed out when a choice or point of no return took it away. Tapping a tile opens the same hint card in a sheet. **Achievements** can be tracked too (the *Achievement hunter* preset, or the Achievements chip): all 63 as tiles grouped like the game's list, with the picture of the boss or item they are about, a small progress bar for counted ones (grubs, charms…), in shadow until the game gives them, shown with a gold edge and a trophy mark when they look earned, and lit in gold once you confirm them; a person icon marks those that need another save (Steel Soul, speedrun). Tapping one opens an achievement card with the same spoiler ladder (condition → hint → full guide with the items it needs) and a Confirm button. With achievements tracked, Here shows what still helps toward an open achievement. Filters: All, Missing, In reach, and only the area you are in. What you track applies in every list: Here, Checklist (overview and each category), Areas (overview, area pages and the map pins), Achievements (all when achievements are tracked, otherwise those about a tracked category, e.g. Falsehood when tracking bosses) and Search. Here and Search show a *Tracked: … · Everything* switch; every other list has it under **List options** (the round button beside the spoiler switch, with a dot while the list is narrowed) and says how many are left out. *Everything* is shared by all lists until you switch back or reload (`src/lib/ui/track.svelte.ts`, `TrackScope.svelte`, `ListHeader.svelte`). Warnings on an area page are still shown for every item there.

The logic lives in `src/lib/logic/companion.ts` (pure functions, unit tested in `tests/unit/companion.test.ts`).

## Data, rules and scope

### Pure Completion (112%)

The completion table (`completion.ts`) follows the game's own counter, 112% in total. Highlights:

- 40 charm slots: charms 1–36 plus Grimmchild / Carefree Melody and the Grimm Troupe charms. Variants (Unbreakable charms, Kingsoul vs Void Heart, Grimmchild levels) never count twice.
- Masks count per full mask (4 shards), vessels per full vessel (3 fragments). Grubs, Pale Ore and charm notches give nothing.
- Pantheons 1–4 count; the Pantheon of Hallownest does not.
- The Grimm Troupe outcome (Nightmare King or Banishment) counts once.
- **Reaching 112% is not the Pure Completion achievement.** The achievement also requires finishing the game with 112%; the app shows both separately.

### Achievements (63)

All 63, with conditions, groups, missable and mutually exclusive ones marked, and the run type they need (normal save, Steel Soul, speedrun). The app suggests when one looks earned, but **you always confirm achievements yourself**, since the app cannot read your save. Totals across profiles count an achievement once.

### Everything

Everything the app tracks that is real, permanent progress, including what counts toward neither 112% nor achievements: grubs, Whispering Roots and essence, relics and Rancid Eggs, Geo chests, benches, trams, lifts and Stag Stations, maps and pins, keys, all Hunter's Journal entries (encountered and notes complete), Hall of Gods statues at Attuned, Ascended and Radiant, Pantheon bindings, White Palace and Path of Pain, secret rooms, one-time world events, optional NPC quests, the Delicate Flower deliveries and every ending.

Not included: cut content, mods, repeatable actions (Geo rocks, farming, rematches), random events, the Steel Soul and speedrun goals (those are achievements) and Pantheon no-hit runs (listed for reference only). For an exclusive choice, both sides are listed until you choose; then only the side you took counts, so 100% is reachable on one save.

### Accuracy

Locations, requirements and conditions were cross-checked across the sources below. Where a requirement is not certain (alternative routes, skips, numbers that vary), it is flagged `approx` and shown as guidance with a note, rather than guessed. No coordinates are invented: exact positions are deep links to the interactive map, whose marker ids are verified by the link check.

## Sources and licences

Also listed in the app under More → About.

| Source | Used for | Licence / reuse |
| --- | --- | --- |
| Hollow Knight (Team Cherry) | Names of places, items, characters, achievements; the art shown in the icons and map | © Team Cherry. Names and small icons for identification only. No sprites, music or game files. |
| [hollowknight.wiki](https://hollowknight.wiki/) | Wiki links; reference for rules; origin of the world map (`File:Updated_Map.png`) and item icons | CC BY-SA 3.0. No text copied. Map used under CC BY-SA 3.0 with attribution. |
| [Hollow Knight Fandom wiki](https://hollowknight.fandom.com/) | Boss pictures (bosses, Warrior Dreams, Hall of Gods, Grimm) | CC BY-SA 3.0; the pictures show Team Cherry art. Used small, to identify bosses. |
| [Steam achievement list](https://steamcommunity.com/stats/367520/achievements) | Achievement names and conditions | © Team Cherry / Valve. Short conditions quoted for identification. |
| [Hollow Knight Interactive Map](https://hollowknightinteractivemap.com/) | Deep links; the tiled world map, marker positions and item icons shown in the app | Map and markers CC BY-SA 3.0 per its [attribution page](https://hollowknightinteractivemap.com/attribution). Icons are wiki files of Team Cherry art. |
| [ReznoRMichael completion check](https://github.com/ReznoRMichael/hollow-knight-completion-check) | Cross-checking completion, journal, Hall of Gods | GPL-3.0. Facts only, no code or text. |
| [hk-steel-heart-tracker](https://github.com/E-Otgonbayar/hk-steel-heart-tracker) | Journal kill counts, requirement hints | MIT. Cross-checked; texts rewritten. |
| [Achievement order randomizer](https://github.com/AlexKnauth/hollow_knight_achievement_order_randomizer) | Which achievements exclude each other | MIT. Facts only. |
| hallownestcalculator.com, gamecompletion.net, guideforhollowknight.com, hollowsilk.gg, pindrop.gg | Inspiration and spot checks of scope | Nothing reused; their interfaces were not copied. |
| Team Cherry FAQ on fan content | The app stays free, non-commercial and unofficial | — |

All guide texts in the app are written from scratch and kept short.

### Artwork

`npm run art` runs `scripts/fetch-art.mjs` (hollowknightinteractivemap.com) and `scripts/fetch-wiki-art.mjs` (hollowknight.fandom.com). Together they write:

- `static/art/map-full.webp` (4603×3085) and `map-half.webp`: the world map stitched from the site's tiles. The site states the map is derived from the wiki's `Updated_Map.png` and shares its tiled, marked version under **CC BY-SA 3.0**; the image files stay under that licence (the app's own code remains MIT). The attribution is shown under every map and on More → About.
- `static/art/icons/*.webp`: 129 small icons (charms, abilities, spells, keys, relics, NPCs, plus one per map category). They are wiki image files depicting Team Cherry's in-game art, used at small size to identify items, as the interactive map itself does. Kinds without an individual icon there show the category picture or the app's own line icon.
- `static/art/wiki/*.webp` and `src/lib/data/wiki-art.ts`: 189 pictures from the Fandom wiki (Hunter's Journal art and other wiki files) for every Hunter's Journal entry, boss, Warrior Dream, Hall of Gods statue, Grimm fight, Pantheon, Colosseum trial, White Palace step and Geo chest, plus a picture per category. The wiki file each came from is kept in `ART_CREDITS`; files that do not follow the wiki's `B_<name>` / `HJ_<name>` / `<name>` naming are picked by hand in the script's `OVERRIDE` table. About 1.1 MB.
- `src/lib/data/art.ts`: marker id → position and icon name.

Items get their wiki picture if they have one, else the icon of their first map marker, else the category's picture. Items not yet revealed only get the category picture (a ? while their category is secret), and only revealed items are plotted on the overview map. Everything in `static/` is precached by the service worker, so the map and pictures work offline (about 1.5 MB).

`scripts/ts-register.mjs` lets plain Node scripts import the TypeScript dataset (`node --import ./scripts/ts-register.mjs …`).

## Updating the dataset

1. Edit the relevant file in `src/lib/data/`. Keep ids stable: they are stored in users' progress and backups.
2. If an id has to change, add `old → new` to `ID_ALIASES` in `meta.ts`; profiles and backups are migrated on load.
3. Bump `DATA_VERSION` in `meta.ts`. Bump `SCHEMA_VERSION` only when the stored profile format changes, and add a step to `store/migrate.ts`.
4. If markers were added or renamed, run `npm run art` to refresh positions and icons.
5. Run `npm test` (integrity and rule checks) and `npm run verify:links`.
