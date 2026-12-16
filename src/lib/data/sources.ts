import type { SourceDef } from './types';

/**
 * Sources used to build and check the dataset, and what may be reused from them.
 * No text, images, sprites, maps or code from these sources is bundled in the app: facts were
 * checked against them and every guide text is written from scratch. Images are only linked.
 */
export const SOURCES: SourceDef[] = [
	{ id: 'game', name: 'Hollow Knight (Team Cherry)', url: 'https://www.hollowknight.com/', usedFor: 'Names of places, items, characters and achievements.', license: 'Copyright Team Cherry. All rights reserved.', reuse: 'Names only, for identification. No game assets are included. Pale Ledger is an unofficial fan tool, not affiliated with Team Cherry.' },
	{ id: 'wiki', name: 'Hollow Knight Wiki (hollowknight.wiki)', url: 'https://hollowknight.wiki/', usedFor: 'Wiki links on every element; reference for completion and achievement rules.', license: 'Text CC BY-SA. Images belong to Team Cherry.', reuse: 'Linked only. No text or images copied.' },
	{ id: 'steam', name: 'Steam achievement list', url: 'https://steamcommunity.com/stats/367520/achievements', usedFor: 'Achievement names and conditions (63 achievements).', license: 'Copyright Team Cherry / Valve.', reuse: 'Short condition texts quoted for identification.' },
	{ id: 'imap', name: 'Hollow Knight Interactive Map', url: 'https://hollowknightinteractivemap.com/', usedFor: 'Deep links to exact map markers (?m=<marker id>) and area pages.', license: 'No reuse licence stated.', reuse: 'Deep links only. Marker ids are checked by scripts/verify-links.mjs. Its descriptions were not used as a source of facts.' },
	{ id: 'reznor', name: 'ReznoRMichael – Hollow Knight Completion Tracker', url: 'https://github.com/ReznoRMichael/hollow-knight-completion-check', usedFor: 'Cross-checking completion sources, world interactions, journal and Hall of Gods lists.', license: 'GPL-3.0', reuse: 'Facts only. No code or text copied.' },
	{ id: 'steelheart', name: 'hk-steel-heart-tracker', url: 'https://github.com/E-Otgonbayar/hk-steel-heart-tracker', usedFor: 'Hunter\'s Journal kill counts (game-extracted), achievement texts, requirement hints.', license: 'MIT', reuse: 'Data cross-checked; guide texts rewritten from scratch.' },
	{ id: 'aarao', name: 'Hollow Knight achievement order randomizer', url: 'https://github.com/AlexKnauth/hollow_knight_achievement_order_randomizer', usedFor: 'Cross-checking which achievements exclude each other.', license: 'MIT', reuse: 'Facts only.' },
	{ id: 'calc', name: 'Hallownest Calculator, gamecompletion.net, guideforhollowknight.com, hollowsilk.gg, pindrop.gg', url: 'https://hallownestcalculator.com/', usedFor: 'Inspiration and spot checks of the tracker scope.', license: 'Not stated.', reuse: 'Nothing reused. Their user interfaces were not copied.' },
	{ id: 'team-cherry-faq', name: 'Team Cherry FAQ on fan content', url: 'https://www.teamcherry.com.au/', usedFor: 'Basis for not bundling game art: the app uses its own icons and links to images instead.', license: '—', reuse: '—' }
];
