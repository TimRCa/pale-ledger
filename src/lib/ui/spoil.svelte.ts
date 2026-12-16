import type { SpoilerLevel } from '#lib/logic/progress.ts';

/**
 * Spoiler level of the page on screen. Every page opens spoiler-free; a page can show more with
 * its own toggle (or per field on detail pages), and leaving the page resets it (see +layout).
 */
export const spoil = $state<{ level: SpoilerLevel }>({ level: 0 });
