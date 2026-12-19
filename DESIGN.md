---
name: Pale Ledger
description: A violet-black dream you visit between moments of play, where light goes only to what you opened, found or earned.
colors:
  dream-ground: "#0d0a13"
  dream-glow: "#1d1530"
  surface: "#141019"
  surface-raised: "#1b1524"
  surface-high: "#262033"
  hairline: "#261f31"
  hairline-strong: "#352b45"
  ink: "#e2dcef"
  ink-muted: "#9d93b4"
  ink-faint: "#857b9e"
  lavender: "#bfaef5"
  lavender-bright: "#e9e2ff"
  essence: "#ece6fa"
  essence-glow: "rgb(228 217 255 / 0.35)"
  pale-gold: "#e6c987"
  infection-orange: "#e0833a"
  rose-danger: "#ef8a8a"
  locked-violet: "#6b6182"
  shade-black: "#050308"
  on-light: "#120d1a"
  on-gold: "#1b1406"
  on-orange: "#1c1006"
typography:
  area-name:
    fontFamily: "Alegreya, Georgia, 'Times New Roman', serif"
    fontSize: "2.1rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0em"
  whisper-feature:
    fontFamily: "Alegreya, Georgia, 'Times New Roman', serif"
    fontSize: "1.3rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.01em"
  whisper:
    fontFamily: "Alegreya, Georgia, 'Times New Roman', serif"
    fontSize: "1.12rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.01em"
  further-label:
    fontFamily: "Alegreya, Georgia, 'Times New Roman', serif"
    fontSize: "1.15rem"
    fontWeight: 400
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
  feature-name:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "1.08rem"
    fontWeight: 600
    lineHeight: 1.4
  subtitle:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.95rem"
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: "0.01em"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.4
  control:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.88rem"
    fontWeight: 600
    lineHeight: 1.4
  body-small:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.8rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.08em"
  meta:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.78rem"
    fontWeight: 400
    lineHeight: 1.4
  tiny:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
  badge:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.72rem"
    fontWeight: 600
    lineHeight: 1.4
  nav-label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif"
    fontSize: "0.68rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  check: "8px"
  radius-sm: "12px"
  radius: "16px"
  sheet: "20px"
  feature: "22px"
  pill: "999px"
  plate: "50%"
spacing:
  hair: "4px"
  tight: "8px"
  row: "10px"
  stack: "12px"
  inset: "14px"
  feature-inset: "16px"
  section: "18px"
  tap: "48px"
  top-bar: "56px"
  bottom-nav: "64px"
  page-max: "760px"
components:
  button:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "48px"
  button-primary:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.on-light}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "48px"
  button-danger:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.rose-danger}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "48px"
  chip:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.body-small}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "36px"
  chip-pressed:
    textColor: "{colors.essence}"
    typography: "{typography.body-small}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "36px"
  ladder-step:
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  ladder-hide-feature:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "40px"
  got-it:
    textColor: "{colors.essence}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  got-it-done:
    backgroundColor: "{colors.essence}"
    textColor: "{colors.on-light}"
    typography: "{typography.control}"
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
  hint-card-feature:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.feature}"
    padding: "20px 16px 16px"
  silhouette-plate:
    backgroundColor: "{colors.surface-high}"
    rounded: "{rounded.plate}"
    size: "104px"
  silhouette-plate-small:
    backgroundColor: "{colors.surface-high}"
    rounded: "{rounded.plate}"
    size: "48px"
  silhouette-plate-row:
    backgroundColor: "{colors.surface-high}"
    rounded: "{rounded.plate}"
    size: "40px"
  option-card:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius-sm}"
    padding: "10px 12px"
  option-card-chosen:
    textColor: "{colors.ink}"
    rounded: "{rounded.radius-sm}"
    padding: "10px 12px"
  quick-find:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius}"
    padding: "0 6px 0 12px"
    height: "48px"
  input:
    backgroundColor: "{colors.dream-ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius-sm}"
    padding: "10px 14px"
    height: "48px"
  badge:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  badge-earned:
    backgroundColor: "{colors.pale-gold}"
    textColor: "{colors.on-gold}"
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  badge-ready:
    backgroundColor: "transparent"
    textColor: "{colors.pale-gold}"
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  badge-warn:
    backgroundColor: "{colors.infection-orange}"
    textColor: "{colors.on-orange}"
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  further-fold:
    textColor: "{colors.ink}"
    typography: "{typography.further-label}"
    padding: "8px 4px"
    height: "52px"
  got-it-block:
    textColor: "{colors.essence}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "48px"
  segmented:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    padding: "4px"
    height: "48px"
  segmented-chosen:
    textColor: "{colors.essence}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "38px"
  toggle-state:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.body-small}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "36px"
  list-check:
    rounded: "{rounded.check}"
    size: "28px"
  tune-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.plate}"
    size: "48px"
  top-bar:
    backgroundColor: "{colors.dream-ground}"
    textColor: "{colors.ink}"
    height: "56px"
  bottom-nav:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-faint}"
    typography: "{typography.nav-label}"
    height: "64px"
---

# Design System: Pale Ledger

## Overview

**Creative North Star: "Dream Nail"**

The app is a dream you visit between moments of play, drawn from the Whispering Roots dream world, the Hunter's Journal and the Lumafly lantern's restraint. The ground is violet-black with a faint glow overhead; the ink is muted lavender; containers are drawn with hairlines. One thing in reach is offered at a time, as a silhouette on a round plate that you may ask to whisper. Then the screen lets you go back to the game.

Light is spent sparingly. Essence white is the only light in the dream: it falls on what you opened (a whisper you heard, a hint you asked for) and what you found. Pale gold is kept for what you earned. Infection orange is the one warm warning. Everything else stays in shadow: an unfound thing is its own black shape or the heavy shadow of its kind, never its picture or its name. A screen that is bright, crowded, answers too soon or reads as homework has failed the dream.

Two voices carry the type. Alegreya, a literary italic and roman, speaks the dream's words: the place you are, the whisper, the Further fold. The platform system sans carries everything you operate. Game art appears only as small identifying pictures inside the app's own plates; the game's fonts, menus and frames are never imitated.

**Key Characteristics:**
- One violet-black ground (#0d0a13) lifted by a radial Dream Glow, with three tonal steps of surface; no light theme.
- Essence white as the only light, on opened and found things; pale gold only on earned things; Infection orange only for warnings.
- Alegreya for the area name, whispers and the Further label; system sans for every control.
- Unfound things as silhouettes on round dim plates, lit with essence when found, heard or opened.
- Progress as a quiet count line over a thin bar; never a big number, a ring or a stat tile.
- Pills for everything a thumb presses; hairline borders on every container; shadows only as glow or for what floats.
- Phone-first single column at 760px max, 48px targets, fixed top bar and bottom nav.

## Colors

A violet-black dream with muted lavender ink, where the only bright values are essence (opened or found), pale gold (earned) and Infection orange (warning).

### Primary
- **Essence** (#ece6fa): the dream's only light. Whisper text (with a soft Essence Glow, `rgb(228 217 255 / 0.35)`), the rim and glow of a lit silhouette plate, the Got it outline and text, the solid Done pill and done badge, a pressed chip's hairline and text, the lit ladder dots and Journal pips, a toggle's On dot, and the dot on Tune while a list is narrowed. Also what a mark opened (the New paths card's border, wash and sparkle), anything chosen (a level, a profile type, a Played before? answer, a Quick setup tile, an exclusive choice taken), where you are in Where are you?, a finished count and a selected map pin's outline. It is the `--done` color too: found is lit.
- **Lavender** (#bfaef5): wayfinding, not light. Focus rings, links, the caret, primary buttons, progress fills, the active-tab glow.
- **Lavender Bright** (#e9e2ff): the area name, the Further label and the active bottom-nav tab; the brightest ink, kept for where the eye should land.

### Secondary
- **Pale Gold** (#e6c987): earned things only. The 112% badge once that thing or category is complete, the Looks earned card's border and trophy, the hairline of an achievement that looks earned, and an unlocked achievement's plate, circle, button and badge. Text on it is #1b1406.

### Tertiary
- **Infection Orange** (#e0833a): warnings. Heads-up icons, the missable badge, "Can be missed" text, the not-saving notice. Text on it is #1c1006.
- **Rose** (#ef8a8a): destructive actions and danger badges only.

### Neutral
- **Dream Ground** (#0d0a13): the page, the top bar (88% with a 10px blur), inputs, and the color of an unlit silhouette. The body carries a radial **Dream Glow** (#1d1530) at the top: `radial-gradient(120% 55% at 50% -12%, #1d1530 0%, #0d0a13 62%)`, fixed.
- **Surface** (#141019), **Surface Raised** (#1b1524), **Surface High** (#262033): cards, lists and the bottom nav; buttons, chips and the Got something? field; badges, empty dots and the bright centre of a plate.
- **Hairline** (#261f31) and **Hairline Strong** (#352b45): every container border; controls, the featured card and plates take the stronger line.
- **Ink** (#e2dcef), **Ink Muted** (#9d93b4), **Ink Faint** (#857b9e): text; sub-lines, chips and section labels; inactive tabs, reason pills and placeholders.
- **Locked Violet** (#6b6182): locked states and the hover border of controls and plates.
- **Shade Black** (#050308, `--shade`): the silhouette glyph on a lit plate, darker than the ground so the essence glow can outline it, and the veil behind a sheet (62%).
- **On Light** (#120d1a): text on Essence and Lavender fills.

### Named Rules
**The Essence-Only Light Rule.** Essence is the only light, and it goes only to what the player opened or found: a heard whisper, an asked hint, a found thing, a pressed toggle. Pale gold goes only to what was earned: the completion badge once done, and Looks earned. Nothing glows for decoration.
**The Hairline Not Fill Rule.** Anything pressed or chosen is an essence hairline (55% essence border, 9% essence tint, essence text at 600), never a solid fill: a chip, a segment, a toggle that is On, a level button, an option card, a Quick setup tile, the current area. The only solid essence fill is Done.
**The Orange Is A Warning Rule.** Infection orange means something can be missed or lost. It is never an accent, a highlight or a brand color.

## Typography

**Dream Font:** Alegreya (SIL OFL), self-hosted from `src/lib/fonts` as four woff2 files (roman and italic, latin and latin-ext, weights 400 to 800) and precached for offline use, with Georgia and Times New Roman as fallbacks. It is the dream speaking: places, whispers, what lies further.

**Body Font:** the platform system sans (system-ui, -apple-system, Segoe UI, Roboto, Noto Sans) for everything you operate: names, buttons, chips, fields, badges, navigation.

### Hierarchy
- **Area Name** (Alegreya 600, 2.1rem, line-height 1.05, Lavender Bright, balanced wrap): the place you are, on Here. An area's own page uses it at 1.9rem; the Areas list sets each place in Alegreya 600 at 1.14rem in Ink (Ink Muted while probably locked). Where are you? and Search set known area names in Alegreya 600 at 1.1rem. An area the player has not discovered stays in system sans as "Undiscovered area": the dream voice is only for places you know.
- **Whisper Feature** (Alegreya italic 400, 1.3rem, 1.45, 0.01em, Essence with a 14px Essence Glow text-shadow): a whisper on the featured card. Elsewhere a whisper is 1.12rem (**Whisper**). Fragments sit between ellipses.
- **Further Label** (Alegreya italic, 1.15rem, Lavender Bright): the fold that holds everything beyond this place.
- **Headline** (650, 1.35rem, 0.01em): screen headings. The top bar title is 1.1rem.
- **Title** (650, 1.05rem, 0.01em) and **Subtitle** (650, 0.95rem): card and sheet headings.
- **Feature Name** (600, 1.08rem): the name under the featured plate; card names elsewhere are 600 at body size, one line with ellipsis.
- **Body** (400, 1rem, 1.4): guide text. **Body Small** (0.85rem): explanations and chips.
- **Control** (600, 0.88rem): ladder steps and Got it.
- **Label** (600, 0.8rem, uppercase, 0.08em, Ink Muted): headings of lists (Heads-up, Where next), the only uppercase text.
- **Meta** (0.78rem, Ink Muted): sub-lines under names. **Tiny** (0.75rem): fine print. **Badge** (600, 0.72rem). **Nav Label** (600, 0.68rem). *Outstanding:* Nav Label is about 10.9px, under the 11px floor for interface text, and the detector flags it (`undersized-ui-text`) on every screen. It stays as it is until the bottom navigation is reviewed as one shared piece; the fix (at least 0.6875rem, or 0.72rem with the Badge) changes every screen, so it is not made screen by screen.

**The Two Voices Rule.** Alegreya is the dream's voice and never operates anything; system sans operates everything and never whispers. A button, chip, badge or field in Alegreya is wrong, and so is a whisper in sans.

**The Whisper Voice Rule.** A whisper is one to three fragments of at most nine words each. It never names the thing, never says more than its hint, and never gives a number the hint lacks (enforced in `tests/unit/data.test.ts`).

## Layout

A single phone column, centered at a 760px maximum, padded 14px at the sides, clearing the fixed top bar (56px plus safe area) by 12px and the bottom nav (64px plus safe area) by 24px. There are no breakpoints; on wide screens the bars' contents keep to the same column.

Spacing runs on a small scale: 4px inside clusters, 8px between chips, pills and waiting plates, 10px between an icon and its text, 12px between stacked blocks, 14px card insets, 16px to 20px inside the featured card, 18px above list labels. Every tappable thing is at least 48px. A smaller pill (a 36px chip, a 40px ladder step or Got it, a segment) carries an invisible hit area that grows it to 48px (`.hit` in `app.css`; chips have it built in), and a chip row keeps 6px above and below so its scroller doesn't clip it. Hit areas meet but never overlap: a row that wraps keeps 12px between its lines of 36px chips (8px between 40px pills), so two lines sit 48px apart, and a small link right above a 48px control is drawn 36px tall so its target stays in the 12px gap. The only exception left is a requirement name in a card's bulleted list (Probably needs on Here's cards); a thing's own page lists its requirements as 56px rows.

Here reads top to bottom: the area name in Alegreya with Change beside it; the Got something? field; one featured card, centred on a 104px plate; up to four waiting silhouettes (48px plates) with "N more in reach" and Show all; Heads-up; the While-you-play toggles (Follow me, Screen on, Area); then the Further fold (52px, a hairline above it), closed unless nothing is in reach here.

Every list opens on the same **list header**: the spoiler segment (Spoiler-free · Hint · Full guide) beside a round 48px **Tune** button, which opens **List options** (what to show, 112% only, Group by area on a category, layout). An essence dot on Tune says the list is narrowed (only what you track, or 112% only), and "N more not tracked" sits under the row; the status chips and the count follow. A category's own list goes further (see **Category list**). The other screens share one pattern: a quiet count line ("**12** of 63 on Main playthrough", the number in Ink at 600 with tabular figures, the rest Ink Muted) over a 4px bar, then the list. **Tracker** opens on a Goals list and category chips, then a grid of 52px plates. **Checklist** and the **More** menu lead each row with a 40px icon plate. **Achievements** and achievement pages put a plate beside every name; an item page is a **Journal entry** (below). **Checklist** has two views, switched in place by a By category · By area segment: by category (`/checklist`), and by area (`/areas`), which lists the places first, in Alegreya, with the world map below them under its own heading. **More** lists its pages first, then Companion, Spoiler protection, Display and How spoilers work. Every progress bar is 4px, with a Lavender fill on Surface High.

**The One Whisper Rule.** Here offers one thing at a time. Everything else in reach waits as small silhouettes, and everything beyond this place waits under Further.
**The Quiet Count Rule.** Progress is said, not shown off: a count line and a thin bar. No big numbers, progress rings or stat tiles, on any screen.
**The No Eyebrow Rule.** No kicker or eyebrow labels above headings. The area name stands alone; uppercase labels only head lists.
**The Arm's Length Rule.** Every screen renders at 360px without sideways scrolling, with Got it and the bottom nav in one-thumb reach.

## Elevation & Depth

Flat by tone, with light as glow. Cards separate from the ground by a surface step and a hairline. Depth appears as essence glow on lit things, gold glow on earned things, and shadow only under what floats.

**Shadow Vocabulary**
- **Plate glow** (`0 6px 26px -6px rgb(228 217 255 / 0.35)`): a lit silhouette plate, with its border at 30% essence and an essence-tinted radial centre.
- **Whisper glow** (`text-shadow: 0 0 14px rgb(228 217 255 / 0.35)`): whisper text.
- **Shade rim** (`drop-shadow(0 0 1px color-mix(in srgb, var(--essence) 22%, transparent))`, 40% on a named shape, 70% plus an 8px Essence Glow when lit): the outline of a thing in shadow.
- **Toast lift** (`0 8px 24px #0008`): the undo toast above the bottom nav.
- **Earned glow** (`0 6px 24px -8px color-mix(in srgb, var(--gold) 40%, transparent)`): an earned plate, with its border at 45% gold and a gold-tinted centre.
- **Nav glow** (`drop-shadow(0 0 6px color-mix(in srgb, var(--accent) 60%, transparent))`): the active bottom-nav icon.
- **Frosted bars**: top bar at 88% Dream Ground and bottom nav at 94% Surface, both with a 10px backdrop blur.

**The Glow Is Earned Rule.** Glow belongs to lit plates, whispers, earned gold and the active tab. A card on the page never gets a drop shadow; only toasts, sheets and the fixed bars float.

## Shapes

Round and soft. Containers use 16px (cards, lists, hint cards, the Got something? field), small containers and inputs 12px, the featured card 22px, the bottom sheet 20px at the top corners, checkboxes 8px. Everything a thumb presses is a full pill (999px): buttons, chips, ladder steps, Got it, badges, the save pill. Silhouette plates are circles with a radial from Surface High at 50% 42% to Surface at 72%, a 1px Hairline Strong border. Borders are 1px throughout. Icons are original 24×24 line drawings (1.8 stroke, round caps and joins); on plates a category glyph is drawn heavy (3.2 stroke above 60px, 2.8 below) at half the plate's size.

## Components

### Silhouette plate (signature)
The Hunter's Journal page, in shadow. **Found** shows the thing's full picture. **Named but unfound** shows its own picture flattened to black (`brightness(0)`) with an essence rim. **Unnamed** shows the heavy category glyph in Dream Ground. **Secret category** shows a question mark. A plate is **lit** when the thing is found, its whisper heard or its hint opened: essence border, tinted centre, Plate glow, and Shade Black for the glyph. A plate is **earned** (an achievement you have) in Pale Gold instead: 45% gold border, gold-tinted centre and the Earned glow. Achievements use the same plate with their own picture, or a trophy shape until they are named. The glow and border ease in over 700ms. Sizes: 104px featured and in an item page's head, 72px in an achievement page's header, 64px in Checklist image cards, 52px on cards and Tracker tiles, 48px waiting, 44px in the map's card, 40px in list rows, follow-ups and achievement rows. A waiting plate is a button that brings its thing forward; it presses to 96%. A locked tile's plate sits at 72% opacity.

**The shade lifts.** On a thing's own page (`lift`), marking it found lifts the shade from its plate: the picture rises out of black into its own colours over 700ms (ease-out), the essence glow that rimmed it fading as the colours come, while the plate lights. Taking the mark back fades the picture into the shade under it over 420ms. The picture is drawn only once the thing is known and found, so the lift never shows more than the plate may. A page turn never plays it. Under reduced motion the picture simply appears.

**Icon plates** carry a line icon instead of a thing: 40px for Checklist categories, the More menu and charm loadout picks, 36px for Quick setup pictures. A Checklist category's plate is lit in essence once its group is complete.

### Spoiler ladder and Got it
Whisper → Hint → Full guide, with Hide back to spoiler-free from any step. It is the only control for a single thing's spoilers: on Here's cards, in the Tracker sheet, and on item and achievement pages (achievements start at Hint until they have whispers). Steps are 40px transparent pills with a 48px target (14px padding, Control type, Hairline Strong border, Ink text, Ink Muted icon), hover border Locked Violet, pressed Surface Raised. Only the next step shows. On the featured card **Hide** is icon-only: a 40px circle whose target is 48px. Beside guide text on standard cards, a column of 6px dots shows the level (Surface High, lit in Essence); the featured card hides them. On an item page the same steps sit at the tip of the **Descent** (below), where the dots become knots on a root.

**Got it** (`GotIt`) is the one way to mark a single thing: a transparent pill with an essence border (34%) and essence text; marked, it fills solid Essence with On Light text and reads Done. In a card it is a 40px pill with a 48px target; on a thing's own page it is full width and 48px tall. Achievements use the gold tone: Confirm unlocked, a gold hairline while it only looks earned, solid Pale Gold with On Gold text once Unlocked. A thing with levels marks each level on its page instead (level buttons, chosen as the essence hairline).

### List checkbox and Journal pips
In a list a thing is marked from a 28px box (8px radius, 2px Locked border) in a 56px column as tall as the row. Done fills it with Essence and a check; part done (some of its levels) is the essence hairline. A thing with levels shows **Journal pips** inside the box (6px, a Locked ring, lit in Essence per level reached) instead of "1/2"; the image card's box and the Tracker tile do the same. Achievements use a circle in the gold tone. The box presses to 90%. Its name says what the tap does, and for a thing with levels which level it marks ("Mark Vengefly: Encountered, level 1 of 2"; at the last level "Unmark Vengefly, all 2 levels"), never that it finishes the thing. An image card's mark reads Got it, + Level 2 (the level the tap marks, after a 10px plus, beside the pips that show what is done) or Done; never Got it while levels remain, and never a bare "Level 2" that reads as where the thing already is. The mark row is snug (4px gap, 6px inset) so a three-level mark fits a 360px phone's card.

### Category list
A category's own list (`/checklist/<category>`, `ItemList` `category`) is read down quickly and marked one-handed, so it spends height on rows, not chrome. The area pages and Saved keep the plain list until their own review (R34).

- **The header steps aside.** The list header, chips and count sit at the top of the page. Once their place there has scrolled under the top bar, reading down 24px moves them up out of sight (160ms, ease-in). Coming back takes more than a nudge: 72px of slow scrolling up, or a quick flick up (faster than 1px per ms, past 24px), brings them back (200ms, ease-out); a slow nudge to see a row cut off at the top leaves them away, so they never cover the row it was for. Below that point they are simply the top of the page. They move only by a transform, so no row ever moves; while away they take no taps. Focus moving into them brings them back, and while the keyboard focus is in them (a visible focus ring) they stay; a tapped chip keeps no visible focus, so it does not hold them. A tap on a row where the header was, whose finger came down in the 300ms after it stepped aside (about the old 350ms counted at the lift), does nothing: it was aimed at the header. Such a row does not answer the press either (no background, the box does not give), so a tap that is not taken never looks taken. The keyboard and the header's own controls are never held back, even as they arrive. No motion under reduced motion.
- **Section headings stay.** Each section heading (Label type, the count right in tabular figures, Essence once the section is complete) is held under the header, or the top bar while the header is away, until the next pushes it on; a Hairline under it only while held. It is a 48px band across the column on 92% Dream Ground with a 10px blur. With three or more sections it is a button with an up-and-down glyph (a picker, not the down chevron of a fold) that opens **Jump to**: a sheet of 52px rows, one per section with its count, the section you are in as the essence hairline (as in Where are you?). A jump is instant, leaves the header away, holds the section's heading under the top bar and moves focus to it. Lists in the game's own order (Charms) have no sections unless grouped by area. Grouped by area, the areas the save has not found make one section at the end, "Undiscovered areas", with one count and one Jump to row: never several headings that read the same, nor a count per hidden area. Grouped by kind, a section named after things the save hides (a questline such as Zote or Delicate Flower) folds the same way into one section at the end, "Undiscovered quest steps" (the category's noun), until one of them is known.
- **Said once.** When every thing in the category counts the same toward 112% (Charms, Spells, Abilities), the count line says it ("6 of 47 done · each counts 1% toward 112%"), undone rows carry no percent and done rows keep the gold badge (R32). Elsewhere every row that counts keeps its badge. When every name in the list (or in each of its groups) starts with the same kind ("Grub (…)", "Statue: …", "Bench: …", "Wanderer's Journal (…)"), a row leads with what tells it apart and the title or heading says the kind; a name in brackets is shortened only when the brackets hold its place. Screen readers and the checkbox still say the full name.
- **Rows.** Names wrap to two lines instead of being cut off; a place already in the name is not said again, and neither is an area the name already holds ("Queen's Gardens", "Resting Grounds crypts"); a thing not named yet steps back (400, Ink Muted) and, where its area is known, the row says the area instead of the placeholder every other row shares ("Forgotten Crossroads" rather than "Undiscovered grub" above it; screen readers hear both) so the named and the found stand out; a locked thing's plate dims to 72% and the lock is read as Locked. A thing part done leads its sub-line with the level its next tap marks, in Ink ("Next: Notes complete").
- **The chip row fades** (R38) at the edge it can scroll towards, 36px, only while it overflows.

### Journal entry (item page)
A thing's own page is one entry of the Hunter's Journal, drawn on the dream ground with no cards. Top to bottom:

- **Head**, centred like the one thing Here offers: the 104px plate, the name as the page's heading (Headline, balanced; a hidden name is the dotted "show the name" button with an eye, never for a big story spoiler), the kind (category · group) in Body Small Ink Muted, the status badge and the 112% badge (gold once done), and the description in Ink Muted at 34ch. A description that could reveal what the thing leads to waits behind Show description when only the name was asked for. The plate stacked over the name is the signature Journal plate, as on Here's featured card: the detector reports it on the rendered page as `icon-tile-stack` (an icon tile above a heading), and that finding is an intentional exception for this head and Here's featured card only, not a pattern for other screens. A config ignore is not used for it, because the rule cannot be narrowed to one element and turning it off would hide real cases elsewhere.
- **Can be missed** (when it can, until done): a line ruled above and below in Infection Orange at 35%, with Show how.
- **The mark**: Got it, full width; a thing with levels has one 48px pill per level (the essence hairline once reached). Under it, **Favourite** and **Later** as quiet chips: no fill and no border (Ink Muted) until pressed, then the essence hairline. Did you also get…? follows a mark.
- **The Descent**: the thing's help as one root (Whispering Roots), a 1px Hairline Strong line 8px in, fading at its foot. Each step is a knot (11px circle) with its heading: **Where** (a hollow knot with an Ink Muted centre: a fact, not something opened) holds the area as a link, in Alegreya 600 at 1.15rem once the player knows the place, "Undiscovered area" in sans until then, and the place once the thing is known; **Whisper**, **Hint** and **How to get it** hang below it once opened, their knots lit in Essence with the Essence Glow. Earlier steps stay as smaller, muted lines (a heard whisper is kept at 1.05rem); the deepest step is in Ink. How to get it carries how the fight starts and the map, which shares the page's scroll (see Map). The ladder sits at the tip, with its note in Tiny Ink Muted. Hide takes the root back to Where. Each step opens above the ladder, so after a step opens the page follows it until the ladder's targets clear the bottom nav by 12px, but never so far that the step just opened starts under the top bar: reading it comes first (smooth, instant under reduced motion; nothing moves on arrival or on Hide).
- **The ledger**: sections ruled by a Hairline with an 18px inset and a Subtitle heading: **Details** (a list of facts, label in Ink Muted and value right-aligned with tabular figures, long values under their label), **Requirements** (56px rows, each a 40px plate, the name and a chevron; a count has its 4px bar and "you have N"; One of and All of hang from a hairline), **Tied to this** (completion, achievements on 40px trophy plates, gold once earned, and choices and points of no return behind the orange warning icon), **Helps unlock** (chips; undiscovered things that would read the same are one quiet chip with their count and a chevron, "5 undiscovered quest steps", no fill or border like Favourite, which opens in place into their own chips, each still a link under the same name; a lone one keeps its chip; opened groups close on a new page), **Links** (48px rows: icon, label in Lavender, external mark) and **Notes** (kept as typed, a moment after the last key, and at once when the field loses focus, the app goes to the background or the page turns). A known name in these lists that reads the same as the page's own name or another name in the list gets its kind after a middle dot ("False Knight · Hunter's Journal").
- **Turn the page**: the entries either side, in the order the Checklist lists them (the game's own order where it has one), as two halves split by a Hairline: chevron, 40px plate and name, each drawn and named by its own spoiler state. Where a half is too narrow for a name beside its plate (the row under 380px, a 360px phone), the name goes under the chevron and plate across the whole half, so a word is never broken. A turn replaces the page, so Back returns to the list. It is absent in a category the player has not discovered.

**The One Root Rule.** On an item page the spoiler steps are one root from the place down into the thing. A knot lights only for what was opened; the place is a fact and stays unlit.

**Segmented** chooses one of two or three, side by side: the spoiler level, the Checklist's view, Full · Light · Off, a layout. 48px tall on Surface with a Hairline, 4px inside; segments are 38px pills (0.82rem, Ink Muted) with a 48px target; the chosen one is the essence hairline at 600. Arrow keys move the choice. As the Checklist's view switch it spans the row and its segments are tabs.

A **toggle** is an on/off setting as one row (`role="switch"`): the setting's name and what it does, then a 36px state pill reading On or Off with a dot. On is the essence hairline and an essence dot; Off is Surface Raised with a hollow Locked dot. The whole row is the target. For spoiler protection, On means protected.

### Hint cards
Surface, Hairline, 16px radius, 12px inset, 8px gaps: plate, name and meta, badges, small reason pills (0.7rem, Ink Faint, Hairline), guide, actions. A hidden name is a dotted-underlined button with an eye. The **featured** card is centred, 22px radius, Hairline Strong border, 20px 16px 16px inset, 12px gaps, badges pinned top right, guide text at 34ch. Whisper fragments surface one after another.

### Buttons
48px pills, 16px padding, 600, Surface Raised with Hairline Strong. Hover border Locked Violet, only where a pointer can hover (`@media (hover: hover) and (pointer: fine)`), so it never sticks after a tap; pressed Surface High. A long press never selects a control's label. **Primary** fills Lavender with On Light text. **Danger** keeps the plain fill with Rose text. Disabled is 50% opacity. Focus everywhere is a 2px Lavender outline offset 2px. Every control answers a tap at once (`touch-action: manipulation`: no wait for a double-tap zoom; pinch zoom still works). Pills, chips, ladder steps, Got it and segments press to 97% where motion is allowed; rows and cards answer with a background instead.

### Chips
36px pills with a 48px target, 12px padding, Body Small, Ink Muted on Surface Raised with Hairline Strong. Pressed (`aria-pressed`) is the essence hairline (see The Hairline Not Fill Rule). Rows of chips scroll sideways with the scrollbar hidden, or wrap with 12px between lines (`.row` does this by default).

### Got something? field
A 48px Surface Raised bar, Hairline border, 16px radius, search icon in Ink Muted, borderless input; matches drop below as a list.

### Badges
Pills at 2px by 8px, Badge type, Surface High with Ink Muted. **Earned** is Pale Gold, **done** Essence, **warn** Infection Orange, **danger** Rose, each with its dark ink. **Ready** (an achievement that looks earned but is not confirmed) is a Pale Gold hairline with gold text and no fill. Achievement states that are only facts (needs another save, not possible on this save, unlocked on another profile) stay plain; the missable badge is the warning icon, never a "!".

### Inputs
48px, Dream Ground, Hairline Strong, 12px radius, 10px by 14px padding; placeholders Ink Faint. Textareas start at 96px.

### Navigation
A frosted top bar (56px) with a one-line title (on an item page the name is the page's own heading, and the bar repeats it only once that heading scrolls under the bar: it fades and rises 4px in over 160ms), the save as a small Hairline pill and 48px icon buttons. The save pill sits in a 48px tap area and opens **Switch save**, a sheet of option cards, one per save (name, then type and progress as meta; the save you are on is the essence hairline), with Manage profiles below. A frosted bottom nav (64px, five equal tabs: Here, Tracker, Checklist, Achievements, More) with 24px icons over Nav Label in Ink Faint; the active tab is Lavender Bright with the Nav glow.

**App shortcuts.** A long press on the installed app's icon offers Search and Tracker, each drawn as a 46% line icon (the bottom nav's own) in Lavender Bright on a silhouette plate (Surface High to Surface, Hairline Strong rim); the maskable version sets the plate on Dream Ground inside the safe zone. `npm run icons` draws them.

**The Way Back Rule.** Back goes where Android's back gesture goes: to the screen this one was opened from, at the same scroll and with the same list filters. Only the spoiler level is not kept; every screen opens spoiler-free. A screen opened directly (a link, a reload) goes up to its parent instead, in place of itself. The lit tab is the one a screen was opened from: an item opened from the Tracker keeps Tracker lit; a screen opened directly lights its own section (items and areas: Checklist). Areas belongs to Checklist. A change of view (By category · By area) replaces the screen, so Back leaves the Checklist rather than flipping views (`src/lib/ui/tabs.ts`, `history.svelte.ts`).

### Map
Pins follow the light rules: found is Essence, to do is Lavender (wayfinding), locked is Locked, each with a black stroke so it reads on the map art. The selected pin is outlined in Essence. Gold never marks a pin.

A map in the middle of a page that is read top to bottom (an item page's How to get it) is **cooperative**: one finger scrolls the page past it (`touch-action: pan-y`), two fingers move and pinch it, a tap still picks a pin, and the zoom buttons work as everywhere. A one-finger drag across it, or a plain wheel, says how to move it for a moment ("Use two fingers to move the map", "Use Ctrl + scroll to zoom the map") in 0.85rem 600 Ink over a 72% Dream Ground veil, fading in over 120ms and out over 200ms (no fade under reduced motion). A mouse still drags. The area pages' maps keep the whole gesture for now.

### Companion cards
Cards that react to a mark. **New paths** (what a mark opened): a 30% essence border, a faint essence wash from the top left, an essence sparkle, and area chips to go there. **Did you also get…?** (after a fight): Surface Raised with Hairline Strong, an essence sparkle, 40px plates, and Got it and Not now chips. **Looks earned** (achievements the game may have given): a 45% gold border and a gold trophy, with Confirm unlocked as a gold hairline pill.

### Option cards
Choices with a sentence each (a profile's type, a save in Switch save, Played before?, an exclusive choice's sides): 12px radius, Surface Raised, Hairline, 10px by 12px padding, a 600 title over Ink Muted. Chosen is the essence hairline.

### Further fold
A full-width 52px row with a Hairline above: Further in Alegreya italic, a muted note of what waits (most in reach, maybe here, for later), and a chevron. Inside: Maybe reachable here and Come back later as collapsible 48px rows, Where next, Worth a trip.

### Backup
Export leads with the way that leaves the phone in one step: **Share backup…** is the primary button where the browser can share a file, with **Download backup (.json)** under it; where it cannot, Download is the primary button and Share is absent. **Last backup today** (yesterday, N days ago, a date) sits above them in Ink, or "No backup from this device yet" in Ink Muted, and the same line is the Backup row's sub-line in More. It is said, never warned: no orange, no badge.

### Sheets and toasts
The bottom sheet is a native `dialog` on Surface, 20px top corners, a 40 by 4px grab bar, at most 88% of the visible height (`dvh`, so it does not jump with the browser bar), over a Shade Black veil at 62% with a 2px blur. It rises 32px and fades in over 220ms (ease-out), and sinks back faster than it came, over 160ms (ease-in), however it was closed: the close button, the veil, Escape or the back gesture. Its content stays until it has gone. The toast sits above the bottom nav, in the bottom right of the page column where an Android thumb rests, on Surface High with the Toast lift: it hugs its words (up to three lines) and ends in a 48px Undo at the right edge. Its left edge keeps 78px clear of the column's edge, the checkbox column of a list and its inset, so marking one thing after another never lands on it. Where it would still lie over a marking control (any `data-mark`: a card's mark strip in the Images layout spans the card), it is only Undo, a 48px round button in the same corner, its words said to screen readers alone; this is decided before it is first drawn, and again as the page scrolls, and once small it stays small until it goes. It is fixed over the page, so nothing moves when it comes or goes. It rises 12px as it comes (200ms) and fades as it goes (140ms); marks in a row only change its words, without a new entrance. A tap on it puts it away and does nothing else, so a tap never reaches something it hides; a swipe down puts it away along the way it came (past half its height, or a flick), a short drag springs back (200ms ease-out), and while a finger holds it it stays. It goes 6s after a mark (3.5s for a plain message, 3s after it is let go).

### Motion
Whisper fragments surface over 900ms (`cubic-bezier(0.22, 1, 0.36, 1)`) from 0 opacity, 5px blur and 3px down, staggered 320ms. Plates light over 700ms ease-out, and on an item page the shade lifts from a plate over 700ms when it is marked (420ms back). A press gives to 97% in 60ms and lets go over 160ms (`cubic-bezier(0.22, 1, 0.36, 1)`). Sheets and toasts move as above. Under `prefers-reduced-motion` nothing animates: the whisper simply appears, nothing presses, sheets and toasts appear and go, and every transition is off.

### Haptics
A mark is felt: one 10ms tick, the same for marking and unmarking, from whatever control made it (a list checkbox, Got it on a card, in the Tracker sheet or on a page, Confirm unlocked, Quick setup). It comes with the change of state, on the tap, never on touch-down, so a scroll that starts on a checkbox is not felt. Nothing else vibrates: not undo, not the marks a step implies, not navigation, never a pattern. It is on by default and switched off under More → Display (**Vibrate when marking**), offered only where a tick can be felt (a touch screen with the Vibration API); turning it on gives one tick. Reduced motion does not turn it off: it is not motion.

## Do's and Don'ts

### Do:
- **Do** spend Essence (#ece6fa) only on what was opened or found, and Pale Gold (#e6c987) only on what was earned.
- **Do** show unfound things as silhouettes: own shape in black with an essence rim once named, the heavy category glyph otherwise, a question mark for a secret category.
- **Do** set the area name, whispers and the Further label in Alegreya, and every control in system sans.
- **Do** mark anything pressed or chosen with an essence hairline, not a fill.
- **Do** show progress as a count line over a thin bar.
- **Do** keep pills at 999px, cards at 16px, small containers at 12px and the featured card at 22px.
- **Do** keep whispers to one to three fragments of at most nine words, less than the hint, never naming the thing.
- **Do** keep every target at least 48px (a smaller pill carries a 48px hit area, `.hit`) and every screen free of sideways scrolling at 360px.
- **Do** use the shared controls: Got it for one thing, the checkbox in lists, Segmented for one of a few, a toggle row for on and off, the ladder for one thing's spoilers, the list header for a list.
- **Do** honor `prefers-reduced-motion`; whispers appear without surfacing and plates light without easing.

### Don't:
- **Don't** light anything for decoration: no essence or gold on borders, washes or headings that mark nothing opened, found or earned.
- **Don't** use Infection Orange (#e0833a) for anything but warnings.
- **Don't** put eyebrow or kicker labels above headings.
- **Don't** show a picture or name for something the spoiler logic hides.
- **Don't** name a place the save has not found, anywhere: not in a sub-line, a map card or a label, and not inside a thing's own name ("Map: Deepnest", "Stag Station: Distant Village", "Grub (Below Oro's hut)"). Such a name stays hidden like any other until the place is known, its name is asked for or the thing is marked (`itemKnown`, `areaShown`).
- **Don't** use the game's fonts, menus or frames, or game art beyond small identifying pictures on plates.
- **Don't** add neon, saturated purple fills, gamer RGB or esports chrome; the violet stays near black and the light stays pale.
- **Don't** build a checklist-with-progress-bar start screen, big numbers, progress rings, stat tiles or KPI charts.
- **Don't** drop shadows on cards that sit on the page.
