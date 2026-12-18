---
version: 1
slug: "src-routes-page-svelte"
primary_target: "src/routes/+page.svelte"
related_targets: ["src/lib/ui/HintCard.svelte","src/lib/ui/Ladder.svelte","src/app.css"]
---

# Surface brief: Here (start screen)

Scope: `src/routes/+page.svelte` and the shared pieces it shows (HintCard, Ladder, QuickFind, TopBar, BottomNav), plus the app-wide tokens in `src/app.css`, so every screen moves into the new world together. First surface of a replacement world ("Dream Nail") that replaces The Lamplit Ledger.
Mode: Operate.
Audience and job: the player glances down from the TV for a few seconds, sees the one thing worth knowing where they are, marks what they just got, and looks back up (PRODUCT.md, Users).
Confirmed answers: one look (no theme switcher); structure is open if it fits the companion story; "taking over" means a bright screen, too much at once, answering too soon, and feeling like homework. Chosen: Dream Nail (Whispering roots dream world + Hunter's Journal silhouettes + the lantern's restraint), organised as "One whisper at a time", with true whisper fragments as a new first step of the ladder.
Constraints: spoiler logic unchanged (whisper is a separate remembered flag, not a new level); terminology kept (Here, Got it, Hint, Full guide, Hide, In reach…), new term "Whisper"; whispers never name the item and never say more than its hint; no game art, fonts or menus; offline (fonts self-hosted); 360px without sideways scroll; 48px targets.
Open decisions: Tracker tiles and other screens get the new tokens now but their own silhouette and layout treatment later.

## Direction contract

THESIS: Here is a dream you visit between moments of play: it offers one thing in reach, as a whisper you chose to hear, then lets you go. It refuses the category's checklist-with-progress-bar start screen.

OWN-WORLD: Violet-black dream ground with three tonal steps, essence white as the only light (what you opened or found), muted lavender ink, Infection orange kept for irreversible warnings, a pale gold for earned achievements. Unfound things are dark category silhouettes on dim round plates; found things light up in essence. Pill controls, hairline lavender borders, a literary italic (Alegreya) for whispers and the area name, system sans for everything you operate.

STORY: The player sees where they are, the one most worthwhile thing in reach as a silhouette, and can ask it to whisper. If the whisper is not enough they ask for the hint, then the full guide; Got it marks it and the next thing steps forward. Everything else in reach waits as small silhouettes they can tap to bring forward.

FIRST VIEWPORT: Top bar (Here, save pill). Area name in Alegreya with Change. Got something? field directly under it. Then the focus card: a 104px round silhouette plate, the (hidden) name and category, the ladder (Whisper / Hint / Full guide / Hide) and Got it, whisper text glowing softly when opened. Below it, a row of up to four small silhouettes, "N more in reach", tappable. Heads-up in Infection orange after that. Bottom nav.

FORM: Grounded candidate 4 of the re-roll list (Whispering roots), fused with candidate 3 (Hunter's Journal silhouettes) and the restraint of candidate 1 (Lumafly lantern) at the user's request; organisation "One whisper at a time". seed:661b31f36bd94514

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
