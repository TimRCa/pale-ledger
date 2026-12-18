# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Installable PWA, Android first (Chrome), also used on desktop; iPhone via Safari's Add to Home Screen. Fully offline after the first visit. Web technology only, not a native Android app: platform features (haptics, share sheet, app shortcuts, wake lock) are used where the browser offers them, and the app works the same without them.

## Users

Primary: the author, playing Hollow Knight on a console with a phone propped up beside it, often over several saves (Main, Steel Soul, Speedrun, an Alternate achievements save). The job is to mark what was just done, see what is still missing in the area being played, and get a hint for how to reach it, without leaving the game for long.

Secondary: other Hollow Knight players, from first-timers to returning completionists, who find the app shared publicly as a free extra. Their needs follow the author's; they are not a separate audience with separate features.

## Product Purpose

An unofficial, offline companion and progress tracker for the original Hollow Knight with all four free content packs (Hidden Dreams, The Grimm Troupe, Lifeblood, Godmaster). The player marks progress; the app shows what is missing, where it is and how to get it, across three separate goals: Pure Completion (112%), all 63 achievements, and Everything (all real, permanent progress, 731 elements).

Success: the player can keep playing with the phone beside them, mark things in seconds, and never get spoiled by the app before the game shows them something.

## Positioning

- Spoiler protection based on what this player knows: unfound things stay unnamed, secret categories stay unnamed until the game reveals them, and help is always one tap away on a per-thing ladder (spoiler-free → whisper → hint → full guide) remembered per save. A whisper is a few fragments that point the way without naming the thing.
- A companion that doesn't take over the game: it offers one thing at a time, keeps the screen dark and quiet, and answers only when asked, so the exploring stays the player's.
- Built around the moment of play: **Here** follows the area being played, and companion prompts ("Did you also get…?" after a fight, "New paths" after an ability) react to what was just marked.
- Honest about uncertainty: requirements and routes that are not certain are marked approximate and shown as guidance; achievements are only ever suggested, never claimed, because the app cannot read the save.
- No account, server, ads, tracking or payments. Progress stays on the device.

## Operating Context

- Playing on a console (or PC) with the phone beside it, often in a dim room, one hand on a controller.
- Sessions: marks less than 90 minutes apart form a session; companion prompts only appear while one is going.
- Several save profiles per player, JSON backup and restore (shared through the phone's share sheet, or downloaded), moving to a new phone via backup.
- Reference sources the player may also open: hollowknightinteractivemap.com (deep links to exact markers), hollowknight.wiki, the Fandom wiki.

## Capabilities and Constraints

- Screens: **Here** (start screen: one thing in reach at a time, the rest waiting as silhouettes and under Further), **Tracker** (chosen subset as a picture grid), **Checklist** (by category, or by area: the places, area pages and world map), **Achievements**, item and achievement detail pages, **More** (profiles, spoiler protection, choices & warnings, completion, everything, backup, about).
- Stack: SvelteKit 3 + Svelte 5 + TypeScript, static output (`adapter-static`, SPA fallback), IndexedDB via `idb`, service worker precaches everything (map and pictures included, about 1.5 MB). Hosted on GitHub Pages under a `BASE_PATH`.
- Data, logic and store are strictly separate layers; every element is defined once and referenced by stable id. Ids are stored in users' progress and backups and must not change without an alias.
- Terminology to keep: Here, Tracker, Checklist, Got it, Not now, Whisper, Hint, Full guide, Hide, Spoiler-free, Locked, In reach, Maybe reachable, Come back later, Heads-up, Further, Got something?, Where are you?, New paths, Did you also get…?, Looks earned, Confirm, Follow me, Screen on, World map, Tracked · Everything.
- Spoiler levels and protections (Secret categories, Area names, Things not found yet, Achievements not earned yet) are product behavior, not presentation; design work must not expose a name the logic hides.
- Tests: unit (data integrity, rules, storage) and e2e on Pixel 7, a 360 px wide phone and desktop; every screen must render without errors or sideways scrolling.
- English only; no translation planned.

## Brand Commitments

- Name: Pale Ledger. Unofficial; must say it is not affiliated with or endorsed by Team Cherry.
- Voice: calm and plain. Short sentences, nothing hyped; the start screen stays quiet.
- Feel: a quiet dream you visit between moments of play ("Dream Nail", recorded in DESIGN.md). Dark, calm and sparing with light, so it sits beside the game without competing with it; never bright, crowded, too quick to answer, or like homework.
- Free and non-commercial, per Team Cherry's fan content FAQ.
- Interface icons are original. No sprites, music or game files. Game art appears only as small identifying pictures (item icons, boss pictures, the world map) with attribution.
- Existing assets: app icons in `static/icons/`, world map and item/boss pictures in `static/art/`.

## Evidence on Hand

- The full dataset: 731 elements, 20 areas, 32 categories, the 112% table, 63 achievements, choices and points of no return (`src/lib/data/`).
- Licensed art: world map (CC BY-SA 3.0) and 129 icons (`static/art/`), 189 Fandom wiki pictures (`static/art/wiki/`, credits in `ART_CREDITS`).
- Sources and licences table (README and More → About).
- No testimonials, user counts, reviews or press. Do not invent any.

## Product Principles

1. **Never spoil.** Nothing is named before the player knows it; a whisper or hint is always one tap away, and what the player opened is remembered.
2. **Leave the exploring to the player.** One thing at a time, nothing bright, answers only when asked. The app helps in small ways and never pulls attention from the game.
3. **Glance and mark.** Marking something just done takes seconds, one-handed, without leaving the game for long.
4. **Accuracy over guessing.** Uncertain requirements are shown as approximate guidance; no invented coordinates, facts or claims about the player's save.
5. **Calm, plain voice.** Short, plain copy; the start screen shows only what helps right now.
6. **Progress is the player's.** Offline, on-device, no account, and updates never lose progress.

## Accessibility & Inclusion

No formal standard set yet (undecided). English only.
