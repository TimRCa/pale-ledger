import type { SourceDef } from './types';

/**
 * Sources used to build and check the dataset, and what may be reused from them.
 * Facts were checked against them and every guide text is written from scratch. The only bundled
 * artwork is the world map (CC BY-SA 3.0) and small item icons, both via the interactive map
 * (see scripts/fetch-art.mjs).
 */
export const SOURCES: SourceDef[] = [
	{ id: 'game', name: 'Hollow Knight (Team Cherry)', url: 'https://www.hollowknight.com/', usedFor: 'Names of places, items, characters and achievements.', license: 'Copyright Team Cherry. All rights reserved.', reuse: 'Names for identification; small item icons (in-game art, via the wiki and the interactive map) to identify items. No sprites, music or game files. Pale Ledger is an unofficial fan tool, not affiliated with Team Cherry.' },
	{ id: 'wiki', name: 'Hollow Knight Wiki (hollowknight.wiki)', url: 'https://hollowknight.wiki/', usedFor: 'Wiki links on every element; reference for completion and achievement rules. Source of the world map (File:Updated_Map.png) and the item icons.', license: 'CC BY-SA 3.0. Depicted game art belongs to Team Cherry.', reuse: 'No text copied. The world map is used under CC BY-SA 3.0 with attribution; icons are used small, to identify items.' },
	{ id: 'fandom', name: 'Hollow Knight Wiki (hollowknight.fandom.com)', url: 'https://hollowknight.fandom.com/', usedFor: 'Boss pictures (Hunter\'s Journal art) for bosses, Warrior Dreams, Hall of Gods statues and Grimm.', license: 'CC BY-SA 3.0. Depicted game art belongs to Team Cherry.', reuse: 'Small pictures to identify bosses, fetched by scripts/fetch-boss-art.mjs. No text copied.' },
	{ id: 'steam', name: 'Steam achievement list', url: 'https://steamcommunity.com/stats/367520/achievements', usedFor: 'Achievement names and conditions (63 achievements).', license: 'Copyright Team Cherry / Valve.', reuse: 'Short condition texts quoted for identification.' },
	{ id: 'imap', name: 'Hollow Knight Interactive Map', url: 'https://hollowknightinteractivemap.com/', usedFor: 'Deep links to exact map markers (?m=<marker id>) and area pages; the tiled world map, marker positions and item icons shown in the app.', license: 'Map and markers: CC BY-SA 3.0 (per its attribution page). Icons: wiki files of Team Cherry art.', reuse: 'Map image and marker positions under CC BY-SA 3.0 with attribution; icons small, for identification. Fetched by scripts/fetch-art.mjs. Its descriptions were not used as a source of facts.' },
	{ id: 'reznor', name: 'ReznoRMichael – Hollow Knight Completion Tracker', url: 'https://github.com/ReznoRMichael/hollow-knight-completion-check', usedFor: 'Cross-checking completion sources, world interactions, journal and Hall of Gods lists.', license: 'GPL-3.0', reuse: 'Facts only. No code or text copied.' },
	{ id: 'steelheart', name: 'hk-steel-heart-tracker', url: 'https://github.com/E-Otgonbayar/hk-steel-heart-tracker', usedFor: 'Hunter\'s Journal kill counts (game-extracted), achievement texts, requirement hints.', license: 'MIT', reuse: 'Data cross-checked; guide texts rewritten from scratch.' },
	{ id: 'aarao', name: 'Hollow Knight achievement order randomizer', url: 'https://github.com/AlexKnauth/hollow_knight_achievement_order_randomizer', usedFor: 'Cross-checking which achievements exclude each other.', license: 'MIT', reuse: 'Facts only.' },
	{ id: 'calc', name: 'Hallownest Calculator, gamecompletion.net, guideforhollowknight.com, hollowsilk.gg, pindrop.gg', url: 'https://hallownestcalculator.com/', usedFor: 'Inspiration and spot checks of the tracker scope.', license: 'Not stated.', reuse: 'Nothing reused. Their user interfaces were not copied.' },
	{ id: 'team-cherry-faq', name: 'Team Cherry FAQ on fan content', url: 'https://www.teamcherry.com.au/', usedFor: 'Fan-content guidance: the app is free, non-commercial and unofficial, and bundles no game files.', license: '—', reuse: '—' }
];
