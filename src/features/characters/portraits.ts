export const PORTRAIT_BUCKET = "character-portraits";

/**
 * How many AI portraits a single character may ever generate (enforced in the database).
 * Once this is used, the character's portrait can still be replaced by uploading an image —
 * see uploadCharacterPortrait in portrait-actions.ts, which does not touch this quota.
 */
export const PORTRAITS_PER_CHARACTER = 1;

/** Set to true to bring back in-app AI portrait generation. Upload and "copy prompt" don't depend on it. */
export const AI_PORTRAIT_GENERATION_ENABLED: boolean = false;
