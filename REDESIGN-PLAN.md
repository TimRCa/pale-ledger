# Redesign plan: from restyled screens to a designed Android app

Status: **Phases 0, 1, 2 and 3 done; Phase 4 started.** Phase 2 was reviewed and approved once the wrapped chip rows were fixed. Phase 3 is done in code and in emulated browsers and waits for review and a check on a real Android phone (see its verification table). In Phase 4 the item page (R40, R49) is done, its review's usability fixes are in, and it waits for a check on a real Android phone (see its review fixes). The category lists (R32, R38, sticky section headings) are done in code and in emulated browsers and wait for review and a real-phone check; they also fix a spoiler leak shared by every list. The other screens are not started.

This plan comes from two reviews of the whole app as an Android-first PWA (Pixel 7 and a 360px phone): a design-engineering review (Emil Kowalski's approach) and an Impeccable critique of that review against [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md) and the code. It records what was agreed, what was turned down and why, and the order of the work.

Ground rules for every phase:

- **Here is approved.** It changes only where a specific usability problem justifies it; shared press feedback and haptics reach it like every other screen.
- **The Dream Nail identity stays.** Essence is the only light, gold is only for what was earned, orange only warns, Alegreya only speaks the dream.
- **Spoiler protection and tracking behave exactly as before** unless a decision below says otherwise. Every spoiler e2e test must stay green.
- **DESIGN.md is updated in the same phase as the change it describes.**

## Resolved decisions

| Question | Decision |
| --- | --- |
| Typed searches and the tracked subset | Tracked matches first, then the rest in a dimmed "Not tracked" section. Lists keep following the tracked subset. (Phase 4, R41.) |
| Haptics | On by default, an 8–10ms tick when marking, with an off switch in More → Display. (Phase 3, R20.) |
| Hold to charge | Only for Reset profile and Delete profile, with a confirm dialog for screen-reader users and a plain fill under reduced motion. (Phase 5, R46.) |
| Where to start | Phases 0 and 1, then a review before Phase 2. |

## Corrections to the first review

The first review got these wrong; the classifications below already take them into account.

| Claim | What the code says |
| --- | --- |
| The spoiler switch on the Checklist index controls nothing visible | It decides whether secret category names and undiscovered area names show. |
| The Tracker goal rows are stat tiles | They are the documented quiet count: a count line over a 4px bar, each linking to its page. |
| Typed searches should ignore the tracked subset | The tracked subset is tested product behaviour; resolved above. |
| Restore filters on Back | The spoiler level must reset when you leave a page. Scroll and status chips may be restored, the spoiler level never. |
| Use the ladder on every detail page | Every item has a whisper (unit-tested); achievements have none. |

It also missed one gap: the item page's switch has no Whisper step, so the product's signature step exists only on Here and in the tracker sheet.

## Classifications

**Accept** = do as proposed. **Modify** = do, changed as noted. **Reject** = don't. **Defer** = not now; revisit later.

### Shared navigation

| ID | Recommendation | Verdict | Reason |
| --- | --- | --- | --- |
| R1 | Back uses history, with a fallback to the parent page | Accept | Android's back gesture and the on-screen Back disagreed; long lists lost their place. |
| R2 | Restore scroll and filters on return | Modify | Scroll and status chips only; the spoiler level always resets. |
| R3 | Keep the tab you came from lit on detail pages | Accept | Cheap, native, and Back needs the same knowledge. |
| R4 | Fold Areas into Checklist | Modify | Checklist *owns* `/areas` (its tab lights, Back returns there) and More loses its Areas row. Every `/areas/*` route stays. |
| R5 | Merge Completion and Everything into a Checklist goal switch | Reject | Completion counts percent sources, not items; R1 fixes the real problem (Back). |
| R6 | The save pill opens a quick-switch sheet | Accept | The author plays four saves; switching took a page visit. |
| R7 | Split More into Spoiler protection and Settings pages | Modify | Spoiler protection gets its own page; Companion and Display stay on More. |
| R8 | Change Here's top bar (drop the title, merge Search) | Reject | Here is approved; no usability problem; Got something? and Search do different jobs. |

### Shared components and patterns

| ID | Recommendation | Verdict | Reason |
| --- | --- | --- | --- |
| R9 | One list header with a tune sheet | Modify | Keep a compact spoiler segment visible ("help is always one tap away"); only 112% only, layout and scope move into the sheet, with an essence dot when not at default. |
| R10 | The ladder on detail pages instead of the segmented switch | Modify | Items get the full ladder, Whisper included. Achievements get Hint → Full guide until they have whispers. |
| R11 | One marking control: checkbox in lists, Got it → Done for a single subject | Accept | The item page filled lavender when *not* done, the reverse of the light rules. Keep its 48px full-width size. |
| R12 | Material switches for on/off | Modify | A solid track breaks the Hairline Not Fill rule; use one pressed-pill toggle everywhere instead. |
| R13 | Pips instead of "0/2" in multi-level checkboxes | Accept | Less noise; the aria-label already carries the level. |
| R14 | At max level, offer a choice instead of resetting | Defer | The cycle is documented and undo covers mistakes. |

### Motion and Android platform

| ID | Recommendation | Verdict | Reason |
| --- | --- | --- | --- |
| R15 | `scale(0.97)` on press for pills, chips, tiles and tabs | Accept | Real feedback; off under reduced motion. |
| R16 | Hover styles only on devices that hover | Accept | Hover borders stuck after a tap on Android. |
| R17 | Sheet: exit animation, `dvh`, palette backdrop | Accept | `dvh` and backdrop in Phase 0; exit animation in Phase 2. |
| R18 | Sheet drag-to-dismiss | Defer | Conflicts with scrolling inside the dialog; back and backdrop already close it. |
| R19 | Toast transitions and swipe | Modify | Transitions yes; swipe deferred. |
| R20 | Haptics on marking | Accept | On by default, with an off switch. |
| R21 | `user-select: none` on controls | Accept | Only controls, never guide text. |
| R22 | View-transition plate morph | Defer | Frequent, costly on mid-range phones, no usability gain. |
| R23 | Manifest shortcuts and screenshots | Accept, partly | Search and Tracker shortcuts now; "Where are you?" and screenshots later. |
| R24 | Raise 0.6rem and 0.62rem labels to the type ramp | Accept | Readable at arm's length in a dim room. |

### Screens

| ID | Recommendation | Verdict | Reason |
| --- | --- | --- | --- |
| R25 | Collapse the Tracker goals to one line | Reject | Documented pattern, and they are navigation. |
| R26 | Tracker set picker in a sheet | Defer | Shows only until a set is chosen. |
| R27 | Tracker: 5 columns without labels | Reject | Hurts recognition and accessibility. |
| R28 | Tracker: category chips jump to sections; collapse finished categories | Modify | Use the existing chip row; pinning can wait. |
| R29 | Tracker sheet titled with the thing's name | Modify | Only through the spoiler-aware display name. |
| R30 | Checklist: drop each row's bar, group the categories | Reject bars, Defer groups | Bars are the documented count; grouping needs new data. |
| R31 | Remove the spoiler switch from the Checklist index | Reject | It reveals secret category and area names. |
| R32 | Say "1%" once per category | Modify | In uniform categories drop it on undone rows; keep the gold badge on done rows. |
| R33 | Mark "in reach" instead of a lock on every row | Defer | Changes status meaning; the Reachable filter covers it. |
| R34 | Area page: items first, map behind a row, links in a menu, big groups collapsed | Accept | Serves "what's missing where I play". Inline map row, no new route. |
| R35 | Full-screen map with pinch-zoom | Defer | High regression risk; zoom buttons work. |
| R36 | Achievements: confirm only from Looks earned rows | Modify | Keep a direct control on every row as the shared checkbox; delete the instruction paragraph. |
| R37 | Regroup "Needs another save" at the end | Reject | Breaks the game's own order. |
| R38 | Fade the edge of chip rows that scroll | Accept | Signals the row scrolls. |
| R39 | Hide the Steam key and single-profile "Across profiles" | Modify | Hide "Across profiles" with one profile; keep the Steam key in fine print. |
| R40 | Item page as a Hunter's Journal page | Accept | After R10 and R11. |
| R41 | Search as an overlay with recent items | Modify | Keep the route; autofocus, Recent marks when empty, and the resolved search-scope decision. |
| R42 | Quick setup: hide the nav, drop the %, Skip in the sticky bar | Accept | Real friction. |
| R43 | Choices: the sentence becomes the heading | Accept | Kind label only where it varies; "dim once handled" deferred. |
| R44 | Backup through Web Share, plus "Last backup" | Accept | Android-native; download stays as fallback. |
| R45 | Profile row and Saved copy | Accept | Copy only. |

### Dream Nail layer

| ID | Recommendation | Verdict | Reason |
| --- | --- | --- | --- |
| R46 | Hold to charge for destructive actions | Modify | Reset and Delete profile only, with the accessible fallback. |
| R47 | The Seer's path (ten Essence stops) in the Dream Nail category | Accept | Presents existing items, no new claims. |
| R48 | An Essence tally | Defer | Unclear whether the Seer counts Essence held or ever collected; warps spend it. |
| R49 | Whisper in Alegreya on detail pages | Accept | Part of R10. |
| R50 | Essence motes on Got it | Reject | Delight on approved Here, not usability. |
| R51 | Essence release when a category completes | Defer | The plate already lights. |
| R52 | A stronger "awoken" hairline on Full guide | Reject | Taste; adds a state the light rules don't need. |
| R53 | A Dreamgate glyph in Where are you? | Reject | Changes a Here sheet for flavour. |
| R54 | Crossfade the area name when Follow me moves it | Defer | Real signal, but touches approved Here. |

### Bugs

| ID | Bug | Fix |
| --- | --- | --- |
| B1 | "Probably needs" can list the same thing twice (Mothwing Cloak: Vengeful Spirit) | Remove duplicates when requirements are flattened. |
| B2 | Completion and Everything go back to Here | R1. |
| B3 | No tab is lit on item pages, Search and Areas | R3, R4. |

## Dependencies

```
R1 history-aware Back ──► R2 scroll restore ──► every list screen in Phase 4
        └──► R3 origin tab ──► R4 Areas owned by Checklist
R10 ladder on detail pages ◄── whisper coverage (items yes, achievements no)
        └──► R40 item page as Journal page ◄── R11 marking control
R9 list header ──► R32, R38, R28, R34, R36
R15 press tokens + R17 sheet transitions ──► R46 hold to charge ──► R18 drag (deferred)
R12 one toggle style ──► R7 Spoiler protection page
R6 quick switch ◄── Sheet
```

## Phases

### Phase 0: correctness and hygiene — done

- [x] B1 remove duplicate requirements: `mergeMissing()` in `src/lib/logic/evaluate.ts`, used by `HintCard`; unit test "lists a requirement shared by a thing and its area once"
- [x] R16 hover styles only where hover exists: every `:hover` rule is inside `@media (hover: hover) and (pointer: fine)`
- [x] R17 (part) sheet height `88dvh` (with a `vh` fallback), boot screen `100dvh`, backdrop Shade Black at 62%; new `--shade` variable
- [x] R24 sub-ramp sizes raised to the badge size (0.72rem): image-card level box (`ItemCard`) and tracker level pill; the image-card box widens to fit "0/2" and takes the documented 8px checkbox radius
- [x] R21 `user-select: none` on buttons, `.btn`, `.chip`, `.link-row` and nav links
- [x] Detector drift fixed or recorded: thin bars and the grab bar use the pill radius; the "Undiscovered area" heading uses the Headline size (1.35rem); documented values (`#000` map strokes, the 1.9rem area name) and the `app.html` false positive are recorded as narrow, file-scoped exceptions in `.impeccable/config.json`. `impeccable detect src`: 0 findings.
- [x] Gate: `npm run check` 0 errors; 185 unit tests; 69 e2e tests (Pixel 7, 360px, desktop); visual check at 360px and Pixel 7

### Phase 1: navigation shell — done

- [x] R1 Back follows history, with a parent fallback after a deep link or cold start. `src/lib/ui/tabs.ts` (pure) keeps an in-app history of tab entries; `src/lib/ui/history.svelte.ts` feeds it from `afterNavigate` and exposes `back(parent)`. The top bar's Back calls `history.back()` when there is an in-app entry, otherwise it *replaces* the current entry with the parent, so the history never grows a loop. Completion and Everything now fall back to More (B2).
- [x] R2 restore scroll and filters on return, never the spoiler level. SvelteKit restores scroll on Back; filters that were page state are kept with `snapshot` on Tracker (filter, Only here), Achievements (status filter) and Areas (categories, Hide done). The list status filter and Search's query were already kept. The spoiler level still resets on every navigation, Back included.
- [x] R3 the tab you came from stays lit. A pushed screen inherits the tab of the screen it was opened from unless it is a tab root; a deep link falls back to the route's home tab (`/item/*`, `/areas/*` → Checklist). `aria-current="page"` only on the tab root itself, `aria-current="true"` when the tab is the current section.
- [x] R4 Checklist owns `/areas`. Shared `ChecklistView` switch (By category / By area, plus 112% only) on `/checklist` and `/areas`; switching saves the choice and *replaces* the entry. The Checklist tab opens the last view. The inline by-area list on `/checklist` is gone (one by-area screen). The Areas page applies 112% only and the category filter to its list and map. More loses its Areas row; every `/areas/*` route stays.
- [x] R6 save quick-switch sheet. The save pill is a 48px button that opens `ProfileSheet` ("Switch save"): one option card per save with kind, percent and items, the active save lit with the essence hairline, and Manage profiles. Picking switches, closes and confirms with a toast.
- [x] Tests. Unit: `tests/unit/tabs.test.ts` (6 tests: roots, origin tab, deep-link home tab, back and forward, replace, popping before the first known entry). E2E "navigation shell" (5 tests × 3 devices): Back from an item opened in Tracker returns to Tracker at the same scroll with Tracker lit; a list filter survives Back while the spoiler level resets (Back link and the system Back); a direct visit goes up to its parent without growing history, and a deep-linked item lights Checklist; Areas lights Checklist, has the switch and no More row; the save pill switches saves in one tap.
- [x] Gate: `npm run check` 0 errors; 191 unit tests; 84 e2e tests (Pixel 7, 360px, desktop); `impeccable detect src` 0 findings; visual check at Pixel 7 and 360px (Switch save with four saves and a long name, the truncated pill, Checklist by area, an area page and a deep-linked item lighting Checklist, More without Areas, Here unchanged).

### Outstanding after Phase 1

- ~~The By category / By area segments are 38px tall, under the 48px target.~~ Fixed in Phase 2: the shared Segmented control is 48px, each segment a 48px target.
- The in-app history lives in memory: after a reload Back goes to the parent, not the previous screen. Acceptable (the browser history still works with the system Back), but noted.
- ~~A category page opened while the saved view is By area still groups its rows by area.~~ Fixed in Phase 2: grouping a category by area is its own list option (`areaGroups`, Group by area in List options), set from the old view for existing saves; the view only picks the Checklist screen.
- The search-scope decision (tracked first, then dimmed) is still to do, in Phase 4 (R41).
- ~~The design sidecar still shows an ungated `:hover` in its demo CSS.~~ Fixed in Phase 2: every demo hover is gated, and the sidecar has the Phase 2 components.

### Phase 2: shared components and interaction patterns — done

R11 marking control · R10 ladder on detail pages · R9 list header and tune sheet · R12 one toggle style · R13 Journal pips · R15 press feedback · R17 sheet exit and R19 toast transitions. Gate: the spoiler e2e tests keep every assertion; only selectors for controls this phase replaces may change.

**Brief (shape).** The player is mid-game with the phone propped up (Operate mode): every control must read the same way on every screen and take a thumb without aiming. Outcome: a handful of shared controls replace the one-off versions, and nothing below 48px is tappable.

- **Shared controls, one meaning each.** *Got it* (`GotIt`) marks one subject, everywhere: an essence-outlined pill that fills solid as Done, gold for achievements. Lists keep a checkbox (`Check`), which shows Journal pips for levels. *Segmented* chooses one of two or three (spoiler level, view, Full/Light/Off, list style). *Toggle* is an on/off row for a setting, the whole row is the target. The spoiler *ladder* is the only per-thing spoiler control, on Here, item pages and achievement pages.
- **List header.** Every list screen in scope (category, area, Checklist by category and by area, Achievements) opens on one row: the spoiler segment and a Tune button. Tune opens a sheet with what to show (tracked or everything), 112% only, layout, and on category lists Group by area. An essence dot on Tune says the list is narrowed. The status chips and count stay visible.
- **Touch and motion.** Every control has a 48px target, drawn or not (a hit area extends a small pill). Pills, chips, steps and segments press to 97% where motion is allowed. Sheets leave as they came. Toasts rise and fade. Reduced motion turns all of it off.
- **Untouched.** Here's layout and copy (it only gains press feedback and 48px targets), the Tracker and Search screens (Phase 4), spoiler logic and stored progress. The Settings `groupBy` keeps naming the Checklist view; a new `areaGroups` setting takes over grouping category lists by area, set from the old value so nobody's lists change.
- **Not invented here.** Haptics (Phase 3), the item page as a Journal page (Phase 4), whisper coverage for achievements.

- [x] R11 one marking control. `GotIt.svelte`: Got it → Done (essence), Confirm unlocked → Unlocked (gold, a gold hairline while it looks earned); 40px in a card with a 48px target, full width 48px on a thing's own page. It replaces the lavender "Mark as done" and "Confirm unlocked" buttons on item and achievement pages and the one-offs in `HintCard` and `AchievementCard`. Lists keep a checkbox, now one component (`Check.svelte`) for item rows and achievement rows (gold circle).
- [x] R10 the ladder on detail pages. The item page's guide card carries the same `Ladder` as Here (Whisper → Hint → Full guide, Hide), with the heard whisper under Where in the whisper voice (R49); the achievement page's How card has Hint → Full guide. The "Spoilers for this" switch and the "Switch the spoilers above" copy are gone. The level is still remembered per thing on the save.
- [x] R9 list header and List options. `ListHeader.svelte`: the spoiler segment and a 48px Tune button on the category, area, Checklist by category and by area, and Achievements lists. List options (a sheet) holds what to show (what you track or everything), 112% only, Group by area (category lists) and layout. An essence dot on Tune and the button's name say the list is narrowed; the count line says 112% only; "N more not tracked" stays under the row. The status chips and count stay visible. Here and Search keep their own `TrackScope` (Here is approved; Search is Phase 4).
- [x] R12 one toggle style. `Segmented.svelte` (radio or tabs, arrow keys) for the spoiler level, the Checklist view, Full · Light · Off, list style and layout; `Toggle.svelte` (a whole-row switch with an On/Off state pill) for Follow me, Keep screen on, Secret categories, Area names, Show excluded and missed, 112% only and Group by area. `SpoilerToggle` is now a thin wrapper over Segmented.
- [x] R13 Journal pips. `Pips.svelte` in the list checkbox, the image card's box and the Tracker tile instead of "1/2"; the accessible names already said the level.
- [x] R15 press feedback. Pills, chips, ladder steps, Got it, segments and the Tune button press to 97% (60ms in, 160ms out); a checkbox's box to 90%; rows answer with a background. Off under reduced motion.
- [x] R17 sheet exit and R19 toast transitions. The sheet rises over 220ms and sinks back over 160ms however it was closed (CSS `@starting-style` and `allow-discrete`; browsers without them close instantly), keeping its content until it has gone; a closing sheet no longer catches taps. Toasts rise 12px in and fade out, one replacing the last in place. Both off under reduced motion.
- [x] The touch-target issue. A shared hit area (`.chip`, `.hit` in `app.css`) grows any smaller pill to a 48px target without changing how it looks; chip rows keep room so the scroller doesn't clip it. Fixed with it, or by height: segments, ladder steps, Got it, the hidden-name button and name links on Here's cards, Quick setup's ×, the banner link, map zoom buttons (44 → 48px), the category description button, an item page's area link and achievement links, More's What you track row, the toast's Undo.
- [x] Distilled. Removed the item page's spoiler switch and its explanations, the list's tools row (112% only and the view icon moved into List options), the Checklist view's 112% chip, a one-off hit area in `HintCard`, and two-chip On/Off pairs on More. The count now follows 112% only like the rows do.
- [x] Tests. Unit: the `areaGroups` migration. E2E (6 tests × 3 devices, two of them added in review, below): every control is a 48px target on eleven screens and in List options and Switch save; Got it fills as Done and Confirm unlocked turns gold, with the ladder on the achievement page; List options narrows a list and says so, and the Checklist view no longer regroups a category; Journal pips instead of a fraction. Updated selectors only where Phase 2 replaced the control (the item page's ladder, More's switches and segments, the scope in List options, Got it); every spoiler assertion is unchanged. The first screen test now opens a real achievement page (`/achievements/fk_defeat`; `grubsong` was never an achievement id).
- [x] Wrapped chip rows (raised in the Phase 2 review). Hit areas in a row that wraps reached 4px into the line below, so a tap at the bottom edge of a chip in Helps unlock or Played before? could land on the chip under it. Now hit areas meet but never overlap: `.row` keeps 12px between wrapped lines (`gap: 12px 10px`), so two lines of 36px chips sit 48px apart, and every other row that wraps does the same (Here's New paths areas and While you play toggles, the Tracker's categories and names, an item page's actions and Helps unlock, follow-ups, warning cards' first steps, a loadout's missing names, an achievement card's related links, which become 36px chips with a hit area). An item page's area link is drawn 36px tall, so its target stays inside the 12px gap above Got it when a long category line pushes it down. Checked by probing every control at its centre and 1.5px inside each edge of its hit area on every item, area, category and achievement page (846 pages) at 360px, 412px and 1280px with spoilers at Full guide: no tap lands on another control. Two e2e tests keep it so: no hit area overlaps another (eight screens, a Pantheon whose category line wraps, List options), and a tap at the edge of a hit area, outside the drawn control, does what the control does (a filter chip, a segment, a list checkbox, Tune, a toggle in its sheet, a ladder step, Got it, the area link, both edges of each Helps unlock chip and of each Played before? answer).
- [x] Gate: `npm run check` 0 errors; 192 unit tests; 102 e2e tests (Pixel 7, 360px, desktop), the two hit-area tests failing with the old row spacing and passing with the new; `impeccable detect src` 0 findings; visual check at 360px and Pixel 7 (Here unchanged in layout and copy, gaining only press feedback and 48px targets, Checklist both views, a category list with and without List options narrowing it, List options, Journal pips, an item page with its whisper and Done, an achievement page, the Achievements list, More, the Tracker); sheet and press motion measured with and without reduced motion.

### Outstanding after Phase 2

- Requirement names in bulleted lists (`Missing.svelte`: Probably needs on cards, Requirements on item pages) are links about 20px tall. Making them 48px rows would loosen Here's cards; they belong to the item and area page work in Phase 4 (R34, R40), and the target test exempts them until then.
- The Tracker keeps its own filter chips and spoiler segment, and Search its own scope switch: they move to the list header with their screens in Phase 4 (R28, R41).
- Achievements still explain the circle in a paragraph; R36 (Phase 4) removes it.
- In-app history still lives in memory (from Phase 1).

### Phase 3: Android platform — done (awaiting review and a real-device check)

R20 haptics with a Display setting · R44 Web Share backup and Last backup · R23 manifest shortcuts (Search, Tracker). Gate: the spoiler e2e tests keep every assertion; nothing on Here changes but the tick a mark already makes.

**Brief.** Pale Ledger is an installed PWA built on web technology, not a native Android app: every platform feature here is a browser API that Android Chrome offers and other browsers may not. Each one is used only where the browser has it, is checked for at the moment of use, and leaves the app working exactly as before where it is missing or refused. Nothing is detected by user agent.

- [x] R20 haptics. `src/lib/ui/haptics.ts`: `tick()` vibrates 10ms (`TICK_MS`) through `navigator.vibrate`, only where `canVibrate()` (the Vibration API and `(any-pointer: coarse)`, a touch screen); a throwing or blocked call is swallowed. The store calls it from the one place every mark passes through (`setLevel`, `setMany`, `setAchievement`), after the change and only when something changed, so every marking control ticks (list checkbox, Got it on Here, in the Tracker sheet and on a page, an image card, the map card, a level button, a follow-up's Got it, Confirm unlocked, Quick setup) and nothing else does: undo, reset, import, a no-op, and the items a mark implies (one tap, one tick). The tick comes with the state change on the tap (click), never on touch-down, so a scroll that starts on a checkbox is not felt. New setting `settings.haptics`, on by default and for saves from before (`migrateSettings`: on unless `false`), kept in backups. **Vibrate when marking** in More → Display, a Toggle row shown only where `canVibrate()`; turning it on gives one tick as a preview. Reduced motion does not turn it off (it is not motion).
- [x] R44 backup through Web Share, plus Last backup. Found while doing it: Chrome (Android and desktop) shares only a fixed list of file types and JSON is not on it (`share_service_impl.cc`, `ShareServiceImpl.java`, Blink's `FILE_TYPES.md`), while `canShare()` does not check the type; so the old Share button showed on Android and then failed in silence (the error was caught as "cancelled"). The shared file is now the same JSON as `pale-ledger-backup-<date>.txt`, `text/plain` (`shareFileName`); Import accepts `.json` and `.txt` (`BACKUP_ACCEPT`). Share backup… is the primary button where `navigator.share` exists and `canShare` accepts a text file; it starts straight from the tap (no `await` first, so the tap's user activation still holds), is disabled while the sheet is open (no second share in flight), and records Last backup and says "Backup shared." when the sheet hands it over. Closing the sheet (`AbortError`) does nothing. Any other refusal downloads the `.json` instead and says so. Where sharing files is not possible, Download is the primary button and Share is absent. **Last backup** (`lastBackupLabel`: today, yesterday, N days ago, then a date; "No backup from this device yet") is kept per device in the `meta` store (`lastBackup`), not in the backup, survives an import, and shows under Export and as the Backup row's sub-line in More. The share icon is a new original line icon.
- [x] R23 manifest shortcuts. `shortcuts` in `static/manifest.webmanifest`: Search (`./search`) and Tracker (`./tracker`), relative like `start_url` so they follow `BASE_PATH`. Each has 96px and 192px icons (the bottom nav's glyph in Lavender Bright on a silhouette plate, transparent around it) and a 192px maskable one (the plate on Dream Ground inside the safe zone), drawn by `scripts/make-shortcut-icons.mjs` (`npm run icons`). The service worker precaches them with the other static files, and both routes open offline from the cached shell. "Where are you?" stays deferred.
- [x] Mobile-native pass (the platform layer, beyond the three items). Already in place and kept: the viewport with `viewport-fit=cover` and safe-area insets on the bars, `theme-color` and the manifest colours matching the top bar (one dark scheme, no light theme), no tap highlight, `-webkit-text-size-adjust`, `overscroll-behavior-y: none` on the page and `contain` in the sheet, 16px inputs (no zoom on focus), `dvh` for the sheet and boot screen, gated hover, `user-select: none` on controls only. Added: `touch-action: manipulation` on buttons, links, `label.btn`, `[role=button]` and `[role=switch]`, so a tap never waits on a double-tap zoom (pinch zoom still works; the map keeps `touch-action: none`, which wins inside it). Deliberately not changed: `interactive-widget=resizes-content`. Chrome's default (the keyboard overlays the page) keeps the bottom nav under the keyboard while typing in Got something? or Search; resizing would lift the nav above the keyboard on every screen and move approved Here. Revisit only if a field ends up hidden by the keyboard on a real phone.
- [x] Tests. Unit (`tests/unit/platform.test.ts`, 10 tests): haptics default and migration, kept in a backup; a tick only with the Vibration API and a touch screen, never throwing; one tick per mark, none for undo, a no-op, reset or when turned off, one for a mark that implies others; Last backup by calendar day, persisted outside the backup and through an import, bad stored values ignored; the share file name and what Import accepts; the shortcuts point at real routes inside the scope, with PNG icons of the sizes they claim. E2E (5 tests × 3 devices): a tick on marking and the Display switch (off is kept, on ticks once; on desktop no tick and no switch); no Vibration API: no switch, no errors; a backup through a stubbed share sheet (closed: nothing recorded, nothing downloaded; shared: a `.txt` of the JSON, Last backup in the page and in More; refused: downloads instead) and the shared `.txt` restoring on a fresh device; without file sharing, Download is primary and records Last backup across a reload; both shortcuts open offline with their icons served. No existing assertion changed.
- [x] Gate: `npm run check` 0 errors; 202 unit tests; 117 e2e tests (Pixel 7, 360px, desktop); `impeccable detect src` 0 findings; visual check at 360px and Pixel 7 (More with Last backup on the Backup row and Vibrate when marking under Display, Backup with and without file sharing, the six shortcut icons).

**Verification: emulated browser and real device.** The e2e tests run in Playwright's Chromium with a Pixel 7 profile and a 360px touch profile. Emulation gives a touch screen and a phone-sized viewport; it does not give a vibration motor, a system share sheet, a launcher or a WebAPK, so those APIs are stubbed and the tests check what the app asks the browser for and what it does when the browser says no.

| Feature | Verified in emulated Chromium | Needs a real Android phone (not yet done) |
| --- | --- | --- |
| R20 tick | `navigator.vibrate(10)` is called once per mark from each kind of control; never for undo or when off; no setting without the API or a touch screen | That 10ms is felt and not too strong on the phone's motor; Chrome vibrating in the installed app; what happens with the phone's own vibration or touch-feedback settings off, or in battery saver |
| R20 setting | The switch, its persistence, the preview tick, the fallback without the API | Nothing beyond the tick itself |
| R44 share | The `.txt` file and its contents, the primary/secondary buttons, `AbortError` doing nothing, a refusal falling back to download, Last backup | That Chrome on Android opens the share sheet for the `.txt` from the installed app; that Drive, Gmail and a messaging app accept and keep it; that the user activation survives the tap; that a file saved by them can be picked by Import |
| R44 download | The download event and file name in Chromium | Where Android puts the file from the installed app, and the download notification |
| R23 shortcuts | The manifest entries, the icons' sizes and that they are served, both routes opening offline | That a long press on the icon shows Search and Tracker with these icons (an installed app gets them only after Chrome refreshes its WebAPK); how the launcher masks the icons |
| Mobile-native baseline | Nothing measurable: emulation reproduces no tap delay, tap highlight or double-tap zoom | Taps answering at once; no zoom or highlight; the bottom nav under the keyboard |

To check on a phone: build and serve on the LAN over HTTPS (or `localhost` through `chrome://inspect` port forwarding) and install from Chrome. Each task stays open until it has been done on a real Android phone; emulation does not count.

- [ ] R20: marking and unmarking a thing gives one tick each that can be felt, and Undo gives none (installed app).
- [ ] R20: Vibrate when marking off stops the tick; turning it on gives one tick. Note what the phone's own vibration and touch-feedback settings, and battery saver, do.
- [ ] R44: Share backup… opens the Android share sheet from the installed app; Drive and Gmail accept and keep the `.txt`.
- [ ] R44: a backup saved through Drive (and one downloaded) can be picked by Choose backup file and restores.
- [ ] R44: Download from the installed app lands in Downloads with a notification; Last backup updates after a share and a download.
- [ ] R23: a long press on the app icon shows Search and Tracker with their icons (after Chrome refreshes the installed app), and each opens its screen, offline too.
- [ ] Baseline: taps answer at once with no highlight or double-tap zoom; the bottom nav stays under the keyboard in Got something? and Search.

### Outstanding after Phase 3

- The real-device tasks above (all open): Phase 3 has not been run on a real Android phone.
- Apps installed before this version show the shortcuts only once Chrome refreshes the installed app; nothing in the app can speed that up.
- A share that the receiving app later fails to save still counts as Last backup: the Web Share API only says the sheet handed the file over.
- iPhone (Safari) has no Vibration API: no tick and no setting there, by design. Share works there; the `.txt` name is used on every platform for one rule.
- Carried over: requirement-name links in bulleted lists under 48px (Phase 4, R34/R40; the item page's half is done); the Tracker's own filter chips and Search's scope switch (Phase 4, R28/R41); the Achievements paragraph (Phase 4, R36); in-app history in memory (Phase 1).

### Phase 4: screens, most used first (in progress)

Item page (R40, R49) — done, awaiting review · category lists (R32, R38, sticky labels) — done, awaiting review · area page (R34) · Achievements (R36, R38, R39) · Tracker (R29, R28) · Quick setup (R42) · Spoiler protection page (R7) · Search (R41) · Choices (R43) · Profiles and Saved copy (R45).

#### Item page as a Hunter's Journal entry (R40, R49) — done, awaiting review

**Brief (shape, approved).** Operate mode: the player opens a thing from a list, Here or the Tracker to mark it, see where it is and ask for help, then goes back to the game. The page was ten cards of equal weight, said the area twice, kept a placeholder card ("Full guide below says how the fight starts"), gave Favourite and Later the weight of the mark, and listed requirements as 20px links. It is now one entry on the dream ground, no cards: head, mark, the Descent, the ledger, and Turn the page. Approved with three changes from the proposal: no entry numbers for now, Favourite and Later stay by the mark as quiet secondary actions (not moved into Notes), and the shade lifting and Turn the page are in.

- [x] **Head.** The 104px plate (was 76px) centred over the name, which is now the page's `<h1>`; the top bar repeats the name (`aria-hidden`) only once the heading scrolls under it (`TopBar` `reveal`, unchanged on every other screen). Kind, status and 112% badges, then the description. A hidden name is the dotted "show the name" button, as on Here's cards, in place of the old Show only the name chip; Hide on the ladder takes the name back as before. A description behind Show description when only the name was asked for, as before.
- [x] **The mark.** Can be missed as a ruled orange line with Show how, then Got it (or one 48px pill per level), then Favourite and Later as quiet chips (no fill or border until pressed). Did you also get…? follows a mark, right under it.
- [x] **The Descent (R10, R49).** Where → Whisper → Hint → How to get it as one root; a knot lights only for what was opened. A heard whisper stays (it used to vanish at Hint); earlier steps stay as smaller, muted lines. How the fight starts and the map hang from How to get it; the ladder sits at the tip. The region keeps its name (Guide) and its headings.
- [x] **The shade lifts.** `Silhouette` `lift` (only here): marking a thing lifts the shade from its plate over 700ms, unmarking fades it back over 420ms. A page turn never plays it (`{#key}`); reduced motion makes it instant (the transitions check `prefers-reduced-motion`, since Svelte's transitions are Web Animations, which the global CSS rule cannot stop).
- [x] **The ledger.** Details as a ruled list of facts; Requirements as 56px rows with plates (`Missing` `rows`), which closes the requirement-name target gap on this page; Tied to this (completion, achievements on trophy plates that turn gold once earned, choices and points of no return); Helps unlock; Links as 48px rows; Notes.
- [x] **Turn the page.** The entries either side in the Checklist's own order (`inGameOrder`), each drawn and named by its own spoiler state. A turn replaces the page (Back returns to the list). Absent in a category the player has not discovered.
- [x] **Spoiler protection, tightened.** The old page printed the area's name even where the save hides it ("Somewhere in The Abyss" on a first playthrough). Where, Usual way into and the interactive-map link now name the area only when `areaKnown` says so (counting this thing's own opened hint), otherwise "Undiscovered area". Pictures are drawn only when the plate may show them; neighbours never inherit this page's asked name or description.
- [x] **Contrast.** The quiet chips and the guidance notes use Ink Muted, not Ink Faint, so they read at 4.5:1 near the top of the page, where the Dream Glow is brightest.
- [x] Tests. E2E (5 tests × 3 devices): one heading and the bar's echo on scroll, the Descent keeping what was opened and Hide taking it back, Favourite kept after a reload; Turn the page in the game's order, replacing the page so Back returns to the list; on a first playthrough an unnamed thing has no picture, its neighbours are unnamed and unpictured, an asked name shows its shape but not its description, a page turn does not carry the asked name, a big story spoiler in an undiscovered area names neither, and a secret category has no neighbours; the shade lifting (an animation on marking, the shade back on unmarking) and nothing moving under reduced motion; levels marked one by one. The target and hit-area tests no longer exempt requirement rows (`ul.missing:not(.rows)`) and now cover Lifeblood Core and Vengefly. No existing assertion changed.
- [x] Gate: `npm run check` 0 errors; 202 unit tests; 132 e2e tests (Pixel 7, 360px, desktop; 135 with the Here area regression test below); `impeccable detect` on changed files 0 findings. Rendered checks at Pixel 7 and 360px: a named charm spoiler-free, whispered, at Full guide and Done; a big story spoiler that can be missed with many requirements; a journal entry with levels; a fight after the mark (Did you also get…?, Charm loadout, Helps unlock); a long quest; a first playthrough; a Pantheon with a 369-character guide at 360px.

Outstanding after the item page:

- **Detector exception (intentional).** On the rendered item page the detector reports `icon-tile-stack` for the 104px plate above the name. It is the signature Journal plate (DESIGN.md, Journal entry), the same as Here's featured card, so it stays, and only there. It is recorded in DESIGN.md rather than in `.impeccable/config.json`: the rule cannot be narrowed to one element, and ignoring it everywhere would hide real icon-over-heading stacks on other screens.
- **Bottom navigation typography (outstanding).** The detector reports `undersized-ui-text` for the bottom nav's labels on every screen: Nav Label is 0.68rem, about 10.9px, under the 11px floor. It is the shared nav, outside the item page, so it is not changed here; the fix (at least 0.6875rem, likely 0.72rem to match the Badge, with the five labels checked at 360px) belongs to a review of the shared navigation, not to one screen.
- ~~Here's cards still print an area's name without asking `areaKnown`.~~ Fixed without changing Here's layout or design: `HintCard` names the area (sub-line and the "Somewhere in …" guide line) only when `areaKnown` says so, counting the card's own opened hint, the same rule as the item page; otherwise "Undiscovered area" and "Somewhere in an undiscovered area." Found on a first playthrough after Mothwing Cloak, Mantis Claw, Crystal Heart and Desolate Dive: Belfly's and Husk Hornhead's cards said Kingdom's Edge and Deepnest. Regression test: `a card on Here never names an area the save has not found` (fails on the old card, passes now).
- ~~The Descent adds a little length at Full guide (the hint stays, muted). If that reads as too much on a phone, the hint could fold at Full guide.~~ Kept: the review found the muted hint (about 80px) useful context for the full guide; not folded.

#### Item page review: usability fixes — done, awaiting a real-device check

Committed and pushed to `claude/epic-lovelace-4sj6js` (not merged). The next screen is not started.

A design-engineering review of the item page (rendered at 412×915 and 360×640: a named charm at each step and Done, a first playthrough, a missable story charm with many requirements, a journal entry with levels, False Knight after a mark and at Full guide, Delicate Flower and P5 at 360px) found the direction sound and a handful of genuine usability problems. These are fixed without changing the approved layout, copy or spoiler rules. Map framing and zoom (a map of two far-apart spots shows the whole kingdom) is deferred to the Areas and map review; the optional cosmetic notes (the status badge beside Done, a kind line that repeats the name, Hide for an asked name living in the Descent, the lit knot's unused transition, Got it's height on the screen) were not taken.

- [x] **The page follows the ladder.** Each step opens above the ladder, which pushed the next one 75–430px down; at 360px it went under the bottom nav after Whisper. After a step opens (never on arrival or on Hide) the page scrolls just far enough for the ladder's 48px targets to clear the nav by 12px, but never so far that the step just opened starts under the top bar. Smooth, instant under reduced motion. Measured on Delicate Flower: at 360px the page follows 132px after Whisper and 96px after Hint, the steps ending at 560 with the nav at 576; after Full guide it stops with How to get it under the bar. At 412px nothing moves for Whisper or Hint (the next step was already in view), and Full guide follows until Hide shows.
- [x] **The map shares the page's scroll (gestures).** The map in How to get it took every touch (`touch-action: none`), so a flick across it panned the map instead of scrolling a long page. It is now **cooperative** (`WorldMap` / `ItemMap` `cooperative`, item page only): one finger scrolls the page (`pan-y`), two fingers move (by their midpoint) and pinch it, a tap still picks a pin, and the zoom buttons are unchanged. A sideways one-finger drag, or a plain wheel, says how to move it for a moment; a mouse still drags, Ctrl + wheel (a trackpad pinch) zooms. Also fixed for every map: a touch the browser takes for a scroll (`pointercancel`) no longer counts as a tap that clears the selected pin, and pointer capture is best-effort. The area pages' maps and the map in Here's Full guide cards keep the whole gesture (Here is approved; the area maps belong to the map review).
- [x] **Notes are kept as typed.** They were saved only when the field lost focus, which Android does not reliably do when the player switches back to the game. Now 600ms after the last key, and at once on blur, `visibilitychange` to hidden, `pagehide` and a page turn; an unchanged note is not written again.
- [x] **Helps unlock says undiscovered twins once.** Delicate Flower showed "Undiscovered quest step" as five identical chips. Undiscovered things that read the same are now one quiet chip with their count ("5 undiscovered quest steps", no fill or border, a chevron, `aria-expanded`); named things and a lone undiscovered one keep their chips. No name is shown that was hidden before, and the count was already visible as chips.
- [x] **No item lost its way in (checked after the first version).** The first version said the twins as a plain line, which removed the links to their pages (Delicate Flower's five quest steps could no longer be opened from Helps unlock). The quiet chip now opens in place into the same chips as before, each a link to its own page under the same name ("Undiscovered quest step", told apart for screen readers as "1 of 5"), so opening it shows nothing the page did not show before the grouping, and each page keeps its own spoiler protection. Opened groups close on a new page, like the page's other peeks. Rendered at 360px and 412px closed and open; hit areas checked opened.
- [x] **A name that reads as another gets its kind.** On False Knight's page the Helps unlock chip "False Knight" (its Hunter's Journal entry) read as the page itself. A known name in Helps unlock or Marking this also marks that equals the page's name or another name in the list now ends in its category ("False Knight · Hunter's Journal").
- [x] **Turn the page never breaks a word.** At 360px a name had about 80px beside its plate and broke mid-word ("Undiscover / ed quest…"). Under a 380px row (a container query) the name goes under the chevron and plate across the half; wider phones keep the side-by-side halves. `overflow-wrap: break-word` instead of `anywhere`.
- [x] Tests. E2E (5 new tests × 3 devices, each failing on the old code at 360px): the page follows the ladder so each next step stays above the nav, and stops with How to get it in view; the item page's map lets one finger scroll the page and only two fingers move it (real touches through CDP on the phone profiles), a cancelled touch is no tap, a plain wheel scrolls and Ctrl zooms, and the area map is unchanged; a note is kept while typing and on going to the background, without leaving the field, and survives a reload; Helps unlock has no two chips that read the same and says the undiscovered twins once, opening into one link per page with the same names and no overlapping hit areas, a link that opens its unnamed page, closed again on Back, and False Knight's journal entry carries its kind; no word in Turn the page is broken across lines. No existing assertion changed.
- [x] Gate: `npm run check` 0 errors; 202 unit tests; 150 e2e tests (Pixel 7, 360px, desktop); `impeccable detect` on the changed files 0 findings, and on the rendered item pages only the two recorded findings (the intentional plate-over-heading stack and the shared bottom nav's label size). Rendered checks at 360px and 412px: Delicate Flower after each step, its Helps unlock and Turn the page, the map's hint, False Knight's Helps unlock after a mark, a first playthrough's Turn the page.

**Needs a real Android phone** (emulation gives touch events and a viewport, not the phone's own scrolling, momentum or app switching):

- [ ] The ladder: following a step feels like the page making room, not jumping; smooth scrolling is not cut short by the whisper surfacing; nothing moves with reduced motion on.
- [ ] The map: a vertical flick that starts on the map scrolls the page with momentum, as one that starts beside it; two fingers move and pinch the map without zooming the page; a diagonal drag does not catch on the map; the hint does not flash during an ordinary scroll; a tap still picks a pin.
- [ ] Notes: type a note, switch to another app (and back) without leaving the field, then close the app from the recents screen; the note is there on reopening. Also with the keyboard open when switching.
- [ ] Turn the page and Helps unlock at the phone's own width and font size (Android's font scale above 100% too).

Outstanding after the review fixes:

- **Map framing and zoom** (deferred to the Areas and map review): a map of two far-apart spots (Delicate Flower) opens on the whole kingdom, too small to read in the Descent's column; whether the map should break out of the Descent's indent.
- **The first step on arrival:** on the tallest heads at 360px (Delicate Flower) the Whisper step sits half under the bottom nav when the page opens. The page does not scroll on arrival (it would move the head and the approved first screen); the follow only answers a tap. Revisit with the shared navigation if it shows on a phone.
- **Other maps** keep the whole gesture: the area pages (map review) and Here's Full guide cards (Here is approved; same fix, `cooperative`, if wanted).

#### Category lists (R32, R38, sticky section headings) — done, awaiting review

**Brief (shape, approved).** Operate mode: the player opens a category to see what is missing and mark what they just got, one-handed, glancing between phone and TV. The list spent 130px of a 360px phone on a header that never left, said "1%" on all 47 charm rows, cut off names whose distinguishing part came last ("Grub (Near the Crossroa…") and then said the place again under them, lost its section headings as soon as they scrolled away, and told a part-done Journal entry to "Got it". The proposal board (`.impeccable/category-lists-proposal.png`) was approved with all three recommendations: the shared spoiler fix everywhere rows are used, every other change on category lists only; the checkbox stays on the left; Jump to is in. Everything below is `ItemList` / `ItemRow` with `category`, set only by `/checklist/<category>`; the area pages and Saved keep the plain list until R34.

- [x] **Spoiler leak (shared, every screen).** On a first playthrough each row's sub-line named its area even where the save hides it (Charms showed The Abyss, White Palace and Kingdom's Edge; Grubs Deepnest and Queen's Gardens), while the Areas list hid them. And with names shown but areas protected, a name itself could place a thing ("Map: Deepnest", "Stag Station: Distant Village", "Grub (Below Oro's hut)", "Tram: Kingdom's Edge side"). Now `itemKnown` keeps such a name hidden (the category's "Undiscovered …" name, the shadow plate) until its own area, and any other area it names, is known, counting what was asked for that one thing; a name asked for, a mark or the game showing it still names it. A place-named kind (bench, stag station, tram or lift, map), a name holding its own place, or a name holding an area's name counts as placing. `areaShown` says whether a thing's area may be said beside it: the row's sub-line ("Undiscovered area"), the map card's sub-line, and the spot after it in rows, Here's cards (`HintCard`), map cards and the item page's Where. The accessible names of checkboxes, links and map pins use the same names, so nothing is said aloud that is not shown. Here's layout and copy are unchanged.
- [x] **The header steps aside.** Reading down 24px past its place moves the list header, chips and count up out of view; scrolling up 24px brings them back over the list, the held heading under them. It never moves before its place has gone under the top bar (so it never uncovers a gap), it moves only by a transform (no row moves: tested), focus into it brings it back, a tap on a row where it was, in the 350ms after it steps aside, does nothing (tested: no mark), and a tap on it as it comes back is taken at once (tested), so the filters are never held back.
- [x] **Sticky section headings and Jump to.** Headings are held under the header (or the top bar), each pushed on by the next, with the count, Essence once complete, and a hairline only while held. With three or more sections a heading opens Jump to (52px rows with counts, the current one as the essence hairline); a jump is instant, leaves the header away and focuses the heading it lands on.
- [x] **R32.** In a category where everything counts the same toward 112% the count line says it once ("· each counts 1% toward 112%"); undone rows carry no percent, done rows keep the gold badge. Mixed categories (Bosses, Pantheons, Grimm, Keys) keep every badge.
- [x] **R38.** The filter chips fade at the edge they can scroll towards, only while they overflow (a 360px phone; at 412px they fit).
- [x] **Rows.** A kind every name shares is said once ("Grub (…)", "Statue: …", "Bench: …", "Stag Station: …", "Wanderer's Journal (…)"; brackets only when they hold the place, so "Mask Shard (Brooding Mawlek)" stays whole); names wrap to two lines; a place already in the name is not repeated; unnamed things are quieter; locked plates dim to 72% and the lock is read as Locked (it had no text).
- [x] **Levels say the next tap.** A part-done row leads its sub-line with "Next: Notes complete" (or Ascended, Radiant). The checkbox and image card say which level a tap marks ("Mark Vengefly: Encountered, level 1 of 2"; "Unmark Vengefly, all 2 levels"); the card reads Got it, Level 1, Level 2 or Done, never Got it while levels remain (it read "Next level", wrapping at 360px). These names are shared by every list of items.
- [x] Tests. Unit: a name that places a thing waits for the place (own area, another area it names, a page hint, an asked name, a mark, protection off). E2E (6 new × 3 devices): no row, heading or label names an area the save hides, on a first playthrough and with names shown but areas protected, in category lists and Search; the shared percent and shared kind said once, with the full name still read and marked; levels say the next tap in rows and image cards; the header steps aside and comes back without moving a row, a tap on it while it moves marks nothing, focus brings it back; Jump to lists every section, marks the current one, lands the chosen heading under the top bar and focuses it. Changed: one selector in "a thing with levels shows Journal pips" for the new checkbox name; its assertions are unchanged.
- [x] Gate: `npm run check` 0 errors; 203 unit tests; 165 e2e tests on Pixel 7, 360px and desktop, all passing in three full runs in a row (see Follow-up fixes for the two flaky tests). `impeccable detect` on the changed files: 0 findings. Rendered at 360×640 and Pixel 7, before and after (`.impeccable/category-lists-before-after.png`): Charms at the top and reading down, Relics held and returned, Jump to and after a jump, Grubs named and on a first playthrough, the Journal and Hall of Gods with levels as rows and images, Search with names shown and areas protected. No page errors.

**Follow-up fixes (after review):**

- [x] **Bosses copy.** The description read "Every boss and dream boss outside Godhome." on every save, naming a place a first playthrough has not found. Now "Every boss and dream boss in Hallownest." The spoiler test reads each category's description too, so it would catch this again (checked: it fails on the old copy).
- [x] **The flaky haptics test, and the Quick setup banner test.** Not an app bug. Both failed when a test reloaded the page in the few milliseconds between a control showing its new state and IndexedDB committing its save: the reload aborts the write, the next load reads the old value (haptics on, so a tick; Quick setup not put away, so the banner). Reproduced with diagnostics: 2 of 50 haptics runs had no saved setting at all, 1 of 180 banner runs lost the hide. In the app, moving between screens never reloads the page, so nothing is lost; a person cannot tear the page down that fast. The tests now wait for the save before reloading, as `played()` already did: `saved()`, a read-write transaction over both stores that IndexedDB runs only after earlier writes commit, plus exact checks of the saved value for haptics, Quick setup and the marked charm. Five other reloads right after a change had the same latent race and wait too. No assertion changed or was loosened. With the wait: 300 of 300 banner runs, 120 of 120 haptics runs under load.
- [x] **Two header faults the re-runs turned up.** (1) The tap guard also held back taps on the header's own controls as it came back, so a quick tap on a filter could do nothing; it now guards only rows the header uncovers as it steps aside (marking is the risk), and a test taps a filter as the header returns. (2) The header stayed put while anything in it had focus, and a tapped chip keeps focus, so after one filter tap it never stepped aside again; only keyboard focus (`:focus-visible`) holds it now. The edge-tap test's helper now lets motion settle before measuring (a person taps what has stopped moving); without that it tapped a header still sliding in.
- [x] Gate after these: `npm run check` 0 errors; 203 unit tests; 165 e2e tests passed in three full runs in a row; the touched tests 180 of 180 under four workers.

**Usability review fixes (after the Phase 4 review, rendered at 360×640):**

- [x] **The header comes back only when wanted.** A 24px nudge up, to see a row cut off at the top, brought back 132px of header right over that row (8 rows in view became 6). Stepping aside is unchanged (24px down); coming back now takes 72px of slow scrolling up, or a quick flick up (faster than 1px/ms, past 24px), and the top of the page is always the top of the page. Tested: a slow 60px nudge leaves it away, 30px more brings it, a flick brings it.
- [x] **The tap guard gives no false press.** Kept the guard, re-timed to the finger: a tap whose finger comes down within 300ms of the header stepping aside, where it was, is not taken (the old 350ms counted at the lift, about the same). Measured before the change: intentional taps on a newly uncovered row land after about 450ms, so nothing deliberate is held back. Such a row now shows no press (no background, the box does not give), since a press that animates and does nothing reads as broken. Keyboard activation is never guarded. Tested: the held row carries no press and nothing is marked; the same spot a moment later marks.
- [x] **One "Undiscovered areas" section.** Grouped by area on a first playthrough, Grubs had five headings and five Jump to rows reading "Undiscovered area", each with its own count in the game's order. They are one section at the end with one count and one Jump to row. Tested: one such heading, last, its count the sum, no two Jump to rows alike.
- [x] **Jump to has a picker glyph.** The heading's down chevron read as "collapse this section"; it is now an up-and-down glyph (`updown`). Same 48px band, same name.
- [x] **Image cards say the action.** "Level 2" after the first tap read as a finished 2-level entry. The mark reads "+ Level 2" (a 10px plus; the pips keep the state); Got it and Done unchanged. The mark row is snugger (4px gap, 6px inset) so a three-level Hall of Gods mark fits a 360px card (checked: it was clipped by 0.4px before the snug row). Tested.
- [x] **The toast lets taps through.** Superseded below: taps passing through could act on something the toast hides; the toast now keeps clear of the checkbox column instead.
- [x] **Rows say what tells them apart.** In a category's own list a thing not named yet whose area is known says the area instead of the placeholder every row shares ("Forgotten Crossroads" rather than "Undiscovered grub"; screen readers hear "Undiscovered grub, Forgotten Crossroads"; the checkbox name is unchanged), and a row whose name holds its area does not say the area again ("Queen's Gardens", "Resting Grounds crypts"). No name or area is shown that was hidden before. Tested.
- [x] Gate: `npm run check` 0 errors; 203 unit tests; 177 e2e tests on Pixel 7, 360px and desktop (4 new tests × 3 devices; the header and levels tests extended, no assertion loosened). The header test was made robust to a busy machine (it waits in the page for the header to step aside, then presses at once): 60 of 60 under six workers. Rendered at 360×640: Charms after a slow nudge and a flick, Relics held, the Journal with the toast and as images, Hall of Gods images, Grubs on a first playthrough flat and by area, Jump to.

**Spoiler copy and the undo toast (second follow-up):**

- [x] **Scope notes name nothing the save hides.** Rewritten: Abilities ("All 7 equipment abilities, 2% each."), Charms ("Alternative and upgraded forms are tracked separately…", no Kingsoul, Void Heart or Carefree Melody), Benches ("Every bench marked on the map, in every area."), Stag Stations ("…including the one in Dirtmouth.", no Stag Nest), Endings ("Five endings."). Also found and fixed in the other categories: Quests (no Delicate Flower), Grimm Troupe (no Troupe Master Grimm or "the final choice"), Hunter's Journal (no Hunter's Mark). Counts and percentages are unchanged. The category **Colosseum of Fools** is named after a place, so like White Palace and Godhome it now waits for that place (`secret.area`); until then it is an Undiscovered category.
- [x] Tests. Unit: every visible category's description and Scope note, its own name aside, names no area the save hides and, with names shown ("Yes, a little"), no thing the save still hides (checked: fails on the old copy, first on Benches). E2E: the spoiler test opens Scope on eleven categories on a first playthrough and reads it with the rows, for hidden areas and for the hidden names; Colosseum reads Undiscovered category.
- [x] **The undo toast keeps clear of marking.** Before: a card across the whole width above the nav, over the checkbox column, for 6s after every mark, entering again on each mark. Considered: at the top (out of a thumb's reach, over the held header), in or over the bottom nav (hides navigation), a docked bar that pushes the page (moves content), Undo only on the row (a filtered list drops the row; other screens have no row), and taps passing through (a tap would act on something hidden). Chosen: a compact toast in the bottom right, its words and a 48px Undo at the right edge in the thumb's reach, its left edge 78px in so it never covers a list's checkbox; fixed over the page, so nothing moves; marks in a row change only its words; a tap on it puts it away and does nothing else; a swipe down puts it away, a short drag springs back. Rendered at 320, 360 and desktop: Here, an item page, the Journal after five marks in a row low in a long list, Charms with a three-line message, images. Test: marks down to the last row above the nav are all taken, never under the toast, one toast throughout, no row moves, Undo 48px in the right third undoes, a tap puts it away without marking or navigating, a short drag keeps it and a swipe puts it away.
- [x] Gate: `npm run check` 0 errors; 204 unit tests; 177 e2e tests on Pixel 7, 360px and desktop.

**The two issues left open (third follow-up):**

- [x] **The toast over a card's mark strip.** In Images layout a card's mark strip spans the card, so the toast in the bottom right lay over the strips of up to 2 cards (320px) or 3 (360 and 412px). Every marking control now carries `data-mark` (a list's checkbox, a card's strip, Got it, a follow-up's Got it, the map's mark button). Where the full toast would lie over one, it is only Undo: a 48px round button in the same corner, its words still said to screen readers. This is measured before the toast is first drawn, so the full toast never shows over a mark, and again on scroll and resize while it shows. Once small it stays small until it goes, so it never changes shape under a thumb marking one thing after another. With nothing to undo it is only heard. In a list the full toast is unchanged, as the checkbox column keeps clear of it. Measured while scrolling a whole Charms grid: the round Undo lies over no tick at 320, 360 or 412px, and every strip it touches keeps at least 55px to tap. At 360px it can cover the last 10px of a third-column card's word for as long as it passes; a 48px target over a three-column grid with no gutter cannot avoid that.
- [x] **Questline headings on a first playthrough.** A section heading that is the name of things the save hides (Quests: Delicate Flower, Zote, Nailsmith, Millibelle) said those names on every save. Such a group is now folded into one section at the end, "Undiscovered quest steps" (the category's noun), the way unfound areas make "Undiscovered areas". A group is hidden when the things named after it ("Zote" or "Zote: …") are all hidden; it comes back as soon as one is known. Tested both ways: no questline heading and one Undiscovered section last on a first playthrough; Zote and Delicate Flower back with "Yes, a little".
- [x] Tests. New e2e: at 320, 360 and 412px, in the list and in Images, marks in a row down to the bottom nav are all taken; no mark's box or tick lies under the toast, during the marks or while scrolling on, and none is left less than 48px to tap; Undo is 48px in the right quarter and undoes. The questline-heading test, both ways. The spoiler test now reads the whole Quests page for Delicate Flower. The spoiler test and the new toast test are marked slow (they walk many screens), and the spoiler test's search step types again if the page took the text before it was ready: under six workers they had run past the 30s limit. 24 of 24 under four repeats.
- [x] Rendered at 320, 360 and 412px: Charms listed after three marks in a row (full toast, clear of the checkboxes), Charms as images after three marks (round Undo in the corner, over a card's picture, no tick), Quests on a first playthrough (Undiscovered quest steps last, no questline name).
- [x] Gate: `npm run check` 0 errors; 204 unit tests; 183 e2e tests on Pixel 7, 360px and desktop.

**Needs a real Android phone:**

- [ ] The toast: a swipe down feels like it follows the finger and goes; a tap puts it away; Undo is reachable one-handed with either hand.
- [ ] In Images, the round Undo reads as Undo at a glance and is not mistaken for a card's control.
- [ ] The header stepping aside and back feels calm during a fast fling and at the end of momentum; it does not flicker on small jitters; a slow nudge up leaves it away and a flick up brings it at once (the 72px and 1px/ms thresholds).
- [ ] A tap during or right after a fling never marks a row it was not aimed at.
- [ ] Sticky headings and the frosted header stay smooth on a mid-range phone in a 170-entry Journal.
- [ ] Two-line names, Jump to and the chip fade at the phone's own width and font size (font scale above 100% too).

Outstanding after the category lists:

- **The Benches scope note names White Palace and Godhome** ("All benches marked on the map, including White Palace and Godhome benches."), shown when Scope is opened on Benches, on every save. Same kind of leak as the Bosses copy; left for a copy decision.
- **Area pages and Saved** still use the plain list (no stepping header, sticky headings, R32 or shared kinds); they get them with R34. They already have the spoiler fix and the new mark names.
- **Impeccable doctor** reports DESIGN.md sprawl (still the separate compaction task above), no design hook installed (the detector was run by hand on the changed files instead), and no `buildPath` (only relevant with image generation, which this setup does not have). None was changed here.

### Phase 5: Dream Nail layer (not started)

R46 hold to charge · R47 the Seer's path. Then decide on R48, R51 and R54.

### Deferred backlog

R14, R18, R22, R26, R30 (grouping), R33, R35, R48, R51, R54, Choices "dim once handled", the "Where are you?" shortcut.

- **DESIGN.md compaction (separate task).** `impeccable doctor` reports `design-md-sprawl`: DESIGN.md has grown with every phase. Compacting it is its own task, not part of a screen: tighten the prose and remove repetition, but keep every design decision it records now (tokens, components, rules, exceptions, the item page's journal entry, the outstanding notes). Check the result against the current file decision by decision, and keep `.impeccable/design.json` in step.
