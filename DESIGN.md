---
name: Pale Ledger
description: A dim, quiet record kept beside the console, where light is spent only on what is reachable or earned.
colors:
  night-ground: "#0b0f17"
  ground-glow: "#17213a"
  surface: "#121925"
  surface-raised: "#1a2231"
  surface-high: "#232d3f"
  hairline: "#263043"
  ink: "#e7eaf0"
  ink-muted: "#9aa5b8"
  ink-faint: "#6b7589"
  soul-white: "#c6d3f0"
  soul-white-bright: "#e9efff"
  relic-gold: "#e5c46b"
  moss-done: "#79c9a5"
  ember-warn: "#e9a35c"
  rose-danger: "#e77b7b"
  locked-slate: "#5e687c"
  on-soul: "#0b0f17"
  on-gold: "#1b1406"
  on-moss: "#06140e"
typography:
  display:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
    lineHeight: 1.4
  headline:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "1.35rem"
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: "0.01em"
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "1.05rem"
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: "0.01em"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.4
  body-small:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.4
  meta:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.78rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.8rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.08em"
  nav-label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.68rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  check: "8px"
  radius-sm: "10px"
  tile: "12px"
  radius: "14px"
  sheet: "20px"
  pill: "999px"
spacing:
  hair: "4px"
  tight: "8px"
  row: "10px"
  stack: "12px"
  inset: "14px"
  section: "18px"
  tap: "48px"
  top-bar: "56px"
  bottom-nav: "64px"
  page-max: "760px"
components:
  button:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius-sm}"
    padding: "0 16px"
    height: "48px"
  button-primary:
    backgroundColor: "{colors.soul-white}"
    textColor: "{colors.on-soul}"
    rounded: "{rounded.radius-sm}"
    padding: "0 16px"
    height: "48px"
  button-danger:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.rose-danger}"
    rounded: "{rounded.radius-sm}"
    padding: "0 16px"
    height: "48px"
  chip:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.body-small}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "36px"
  chip-on:
    backgroundColor: "{colors.soul-white}"
    textColor: "{colors.on-soul}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "36px"
  ladder-step:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  got-it-on:
    backgroundColor: "{colors.moss-done}"
    textColor: "{colors.on-moss}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  confirm-on:
    backgroundColor: "{colors.relic-gold}"
    textColor: "{colors.on-gold}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius}"
    padding: "14px"
  hint-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius}"
    padding: "12px"
  input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius-sm}"
    padding: "10px 12px"
    height: "48px"
  badge:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  tracker-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.tile}"
    padding: "8px 4px 6px"
    height: "92px"
  toast:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius}"
    padding: "6px 6px 6px 16px"
    height: "52px"
  bottom-nav:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-faint}"
    typography: "{typography.nav-label}"
    height: "64px"
---

# Design System: Pale Ledger

## Overview

**Creative North Star: "The Lamplit Ledger"**

A book kept open beside the console in a dark room. The page is deep blue-black and nearly silent; the ink is pale and plain; the rules are thin hairlines. Light is the only emphasis, and it is earned. Soul White falls on what you can reach now, what is selected, and how far you have come. Relic Gold is lamplight on achievements that look earned or are confirmed. Everything you have not found stays in shadow: greyed, dimmed, a ? where a name would be. The ledger fills in as you play.

The phone sits at arm's length while hands are on a controller, so every screen answers one glance: what state is this thing in? Done, reachable, locked, gone or earned is told first by light (lit, dim, darkened, struck through, gold), then by a mark (tick, lock, line-through), and only then by words. Nothing glows for decoration; a screen that lights up everything has said nothing.

The ledger is the player's own record, not a copy of the game. It rejects gamer RGB and neon (glowing gradients, saturated purples, esports chrome), the SaaS dashboard (stat tiles, bright white cards, KPI charts, growth-app polish), and wiki clutter (dense tables, link soup, banners, sidebars). Game art appears only as small identifying pictures inside the ledger's own frames.

**Key Characteristics:**
- One dark, cool ground with three tonal steps of surface; no light theme.
- Light as state: Soul White for reachable and selected, Moss for done, Relic Gold for earned, slate and grey for locked and unfound.
- System sans at modest sizes; hierarchy from weight and color, not scale.
- Hairline borders on every container; shadows only for what floats.
- Phone-first single column, 48px touch targets, fixed top bar and bottom nav.

## Colors

A near-black blue ground with cool pale ink, where each saturated hue is a state rather than a decoration.

### Primary
- **Soul White** (#c6d3f0): the path. Focus rings, selected chips, primary buttons, progress bars and rings, the active ladder dot, borders of tiles that are reachable now. Text on it is Night Ground (#0b0f17).
- **Soul White Bright** (#e9efff): the active bottom-nav tab and the toast's Undo; the brightest ink in the app, used only where the eye must land.

### Secondary
- **Relic Gold** (#e5c46b): achievements only. A gold ring and soft glow when an achievement looks earned, a gold fill once confirmed, gold pictures on the trophy wall, the favourite star. Text on it is #1b1406.

### Tertiary
- **Moss** (#79c9a5): done. The filled checkbox, the lit Got it pill, the tick on a finished Tracker tile, a faint moss bloom behind a complete tile. Text on it is #06140e.
- **Ember** (#e9a35c): heads-up. Points of no return, missable notes and warning text.
- **Rose** (#e77b7b): destructive actions and danger badges only (reset, replace all).

### Neutral
- **Night Ground** (#0b0f17): the page, the top bar (88% with blur) and ink on light fills; lifted at the top by a faint radial Ground Glow (#17213a).
- **Surface** (#121925), **Surface Raised** (#1a2231), **Surface High** (#232d3f): cards and lists; buttons, chips and inputs; badges, toasts, empty tracks and unlit dots.
- **Hairline** (#263043): every border and list divider.
- **Ink** (#e7eaf0), **Ink Muted** (#9aa5b8), **Ink Faint** (#6b7589): primary text; secondary text, sub-lines and section labels; inactive nav, placeholders and fine print.
- **Locked Slate** (#5e687c): the empty checkbox outline and locked states.

### Named Rules
**The Earned Light Rule.** Light goes only to state. Soul White means reachable or selected, Moss means done, Relic Gold means earned; never use them as decoration, background washes or brand flourishes.
**The Gold Is Kept Rule.** Relic Gold belongs to achievements (and the favourite star). If gold appears on anything else, it is wrong.
**The Tint, Don't Paint Rule.** Tinted states mix the hue into a surface with `color-mix` (12 to 18% fill, 35 to 55% border), so a lit item glows from within its frame rather than becoming a solid block. Solid fills are for the final state: confirmed, done, selected.

## Typography

**Body Font:** the platform system sans (system-ui, -apple-system, Segoe UI, Roboto, Noto Sans), so text looks native on Android and costs nothing offline.

One family carries everything. Hierarchy comes from weight (400 body, 550 to 650 names and headings, 700 numbers) and from the three ink tones, not from large jumps in size.

### Hierarchy
- **Display** (700, 1.6rem): big totals on the completion, everything and achievement overviews.
- **Headline** (650, 1.35rem, 0.01em): screen headings; the area name on Here is a touch larger and tighter (1.45rem, line-height 1.15). Everything else inherits the root line-height of 1.4.
- **Title** (650, 1.05rem, 0.01em): card and sheet headings; the top bar title is 1.1rem.
- **Body** (400, 1rem, 1.4): guide text and paragraphs; item names in rows use 550.
- **Body Small** (0.85rem): explanations, chips, secondary paragraphs.
- **Meta** (0.78rem, Ink Muted): sub-lines under names (area, category, count).
- **Label** (600, 0.8rem, uppercase, 0.08em, Ink Muted): section titles, the only uppercase text.
- **Nav Label** (600, 0.68rem): bottom navigation.

**The One Voice Rule.** One family, no display face, no imitation of the game's lettering. Emphasis is weight and ink, never a new font.

## Layout

A single phone column. Pages are centered at a 760px maximum, padded 14px at the sides, and clear the fixed top bar (56px plus safe area) and bottom nav (64px plus safe area) with 12px and 24px of air. There are no breakpoints: wider screens get the same column, centered, with the Tracker grid adding columns on its own (tiles `minmax(76px, 1fr)`, 8px gap).

Spacing runs on a small, tight scale: 4px inside clusters, 8px between chips and tiles, 10px between an icon and its text, 12px between stacked cards, 14px card insets, 18px above section labels. Rows are 56 to 58px tall; every tappable thing is at least 48px (pills 40px inside a 48px row).

**The Arm's Length Rule.** Every screen must render at 360px wide without sideways scrolling, with one-thumb reach to Got it and the bottom nav.

## Elevation & Depth

Flat by default, layered by tone. Cards are separated from the ground by a step of surface and a hairline, not by shadow. Depth appears only where something floats above the page.

**Shadow Vocabulary**
- **Toast lift** (`0 8px 24px #0008`): the undo toast above the bottom nav.
- **Earned glow** (`0 0 0 1px color-mix(in srgb, var(--gold) 30%, transparent), 0 0 14px color-mix(in srgb, var(--gold) 20%, transparent)`): a Tracker tile whose achievement looks earned.
- **Gold inset** (`inset 0 0 0 1px color-mix(in srgb, var(--gold) 50%, transparent)`): an achievement picture once earned.
- **Nav glow** (`drop-shadow(0 0 6px color-mix(in srgb, var(--accent) 60%, transparent))`): the active bottom-nav icon.
- **Frosted bars**: the top bar and bottom nav are 88 to 94% opaque with a 10px backdrop blur; the sheet backdrop is `rgb(4 6 10 / 0.6)` with 2px blur.

**The Only What Floats Rule.** Shadows belong to toasts, sheets and the fixed bars. A card on the page never gets a drop shadow; glow is reserved for earned gold and the active tab.

## Shapes

Soft, consistent rounding with one pill language. Containers use 14px (cards, lists, hint cards, toasts), controls 10px (buttons, inputs), pictures and tiles 12px, the bottom sheet 20px at the top corners, checkboxes 8px. Everything a thumb toggles in place (chips, ladder steps, Got it, Confirm, badges) is a full pill. Pictures sit in 52px rounded wells with a soft radial from Surface High to Surface Raised. Borders are always 1px Hairline; the empty checkbox is 2px Locked Slate. Icons are original 24×24 line drawings at a 1.8 stroke with round caps.

## Components

### Buttons
Plain and sturdy. 48px tall, 16px horizontal padding, 10px radius, 600 weight, Surface Raised with a Hairline border. **Primary** fills with Soul White and Night Ground ink. **Danger** keeps the plain fill with Rose text. Disabled drops to 50% opacity. Focus is a 2px Soul White outline offset 2px.

### Chips
Pills for filters and scopes. 36px tall, 12px padding, Body Small, Ink Muted on Surface Raised. Pressed (`aria-pressed`) fills with Soul White and Night Ground ink at 600. Rows of chips scroll sideways with the scrollbar hidden.

### Spoiler ladder and Got it
The signature controls. 40px pills (14px padding, 0.88rem, 600) on Surface Raised: **Hint**, **Full guide**, **Hide**. Beside the guide text, a column of 6px dots shows the level (Surface High, lit in Soul White). **Got it** is tinted Moss (16% fill, 45% border, Moss text) and fills solid Moss once marked. **Confirm** on an achievement goes from muted, to tinted gold when it looks earned, to solid Relic Gold once confirmed.

### Cards and hint cards
Surface, Hairline border, 14px radius. Cards inset 14px; hint and achievement cards inset 12px with 8px gaps: a 52px picture well, the name (600, one line, ellipsis), a meta sub-line, small reason pills (0.7rem, Ink Faint, Hairline), then guide and actions. A hidden name is a dotted-underlined button. Done items turn the name Ink Muted.

### Lists and rows
A list is one Surface card with Hairline dividers. Link rows are 56px, icon plus text plus chevron; item rows are 58px with a 56px check column (a 28px rounded square, Locked Slate outline, solid Moss with a dark tick when done, a Soul White tint when partial). Rows that are not reachable dim to 55%. Pressed rows flash Surface Raised.

### Tracker tiles
The ledger's picture wall. 92px tall, 12px radius, 48px picture, label below. Light tells state: **done** is lit with a Moss bloom and border and a Moss tick; **reachable** keeps the picture slightly grey with a Soul White border; **missing** is grey and dim; **locked** is darker still with a lock; **excluded or missed** fades to 35% and strikes through; **hidden** shows only the category picture and a ?. Achievement tiles stay dark until confirmed, glow gold when they look earned, and turn gold when confirmed.

### Inputs
48px, Surface Raised, Hairline border, 10px radius, 10px by 12px padding. Textareas start at 96px and resize vertically.

### Navigation
A frosted top bar (56px, Night Ground at 88%, blur, Hairline under it) with 48px icon buttons, a one-line title and the active save as a small Hairline pill. A frosted bottom nav (64px, five equal tabs) with icon over Nav Label in Ink Faint; the active tab is Soul White Bright with a soft glow.

### Sheets and toasts
The bottom sheet is a native `dialog`: Surface, 20px top corners, a 40 by 4px grab bar, max 88% of the viewport, rising 30px with a fade over 0.18s ease-out. The toast sits 10px above the bottom nav, Surface High with the toast lift, message at 0.9rem and a Soul White Bright Undo.

### Progress
A 6px pill bar (Surface High track, Soul White fill) and a ring (8px stroke, round cap, 700 value at 22px, Meta label).

## Do's and Don'ts

### Do:
- **Do** tell state with light first: Moss tick and bloom for done, Soul White border for reachable, grey and dim for missing, darker with a lock for locked, 35% and struck through for gone.
- **Do** keep Relic Gold (#e5c46b) for achievements and the favourite star.
- **Do** tint states with `color-mix` into a surface (12 to 18% fill, 35 to 55% border) and keep solid fills for the final state.
- **Do** put a 1px Hairline (#263043) on every card, list, input and control.
- **Do** keep every tappable target at least 48px and every screen free of sideways scrolling at 360px.
- **Do** use the original 24×24 line icons (1.8 stroke, round caps) for interface actions.
- **Do** honor `prefers-reduced-motion`; the app already turns off all transitions and animations under it.

### Don't:
- **Don't** add neon, glowing gradients, saturated purples or esports chrome (gamer RGB).
- **Don't** build stat tiles, bright white cards, KPI charts or growth-app polish (SaaS dashboard).
- **Don't** pack screens with dense tables, link lists, banners or sidebars (wiki clutter).
- **Don't** use Soul White, Moss or Relic Gold as decoration, washes or brand accents.
- **Don't** drop shadows on cards that sit on the page; only toasts, sheets and the fixed bars float.
- **Don't** add a second typeface or use large type jumps for emphasis; use weight and ink tone.
- **Don't** show a picture or name for something the spoiler logic hides; hidden things get the category picture or a ?.
