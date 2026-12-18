# Redesign plan: from restyled screens to a designed Android app

Status: **Phases 0 and 1 done.** Phase 2 onward not started.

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

- The By category / By area segments are 38px tall, under the 48px target. Pre-existing; fixed with the list header in Phase 2 (R9).
- The in-app history lives in memory: after a reload Back goes to the parent, not the previous screen. Acceptable (the browser history still works with the system Back), but noted.
- A category page opened while the saved view is By area still groups its rows by area (the old setting's meaning). Reachable only from deep links; R9's tune sheet decides whether layout and view stay one setting.
- The search-scope decision (tracked first, then dimmed) is still to do, in Phase 4 (R41).
- The design sidecar (`.impeccable/design.json`) still shows an ungated `:hover` in its demo CSS. Documentation only; refresh it with the Phase 2 components.

### Phase 2: shared components and interaction patterns (not started)

R11 marking control · R10 ladder on detail pages · R9 list header and tune sheet · R12 one toggle style · R13 Journal pips · R15 press feedback · R17 sheet exit and R19 toast transitions. Gate: the spoiler e2e tests pass unchanged.

### Phase 3: Android platform (not started)

R20 haptics with a Display setting · R44 Web Share backup and Last backup · R23 manifest shortcuts (Search, Tracker).

### Phase 4: screens, most used first (not started)

Item page (R40, R49) · category lists (R32, R38, sticky labels) · area page (R34) · Achievements (R36, R38, R39) · Tracker (R29, R28) · Quick setup (R42) · Spoiler protection page (R7) · Search (R41) · Choices (R43) · Profiles and Saved copy (R45).

### Phase 5: Dream Nail layer (not started)

R46 hold to charge · R47 the Seer's path. Then decide on R48, R51 and R54.

### Deferred backlog

R14, R18, R22, R26, R30 (grouping), R33, R35, R48, R51, R54, Choices "dim once handled", the "Where are you?" shortcut.
