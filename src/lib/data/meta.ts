/** Bump DATA_VERSION whenever the dataset changes. Saved progress never depends on it. */
export const DATA_VERSION = '1.0.0';

/** Bump SCHEMA_VERSION when the shape of saved progress changes (see lib/store/migrate.ts). */
export const SCHEMA_VERSION = 1;

/**
 * Renamed ids: old id -> new id. Applied to saved progress on load and import, so a rename
 * never loses a checkmark.
 */
export const ID_ALIASES: Record<string, string> = {};
