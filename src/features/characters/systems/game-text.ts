import uk from "../../../../messages/game/uk.json";
import ukWitcher from "../../../../messages/game/uk-witcher.json";
import type { Locale } from "@/i18n/config";

export type Glossary = typeof uk & { witcher: typeof ukWitcher };

/**
 * Rulebook text per language, keyed by the English original. Sheets are always stored in
 * English (the game logic matches on it) and translated only for display, so switching language
 * also translates characters saved earlier.
 */
const GLOSSARIES: Partial<Record<Locale, Glossary>> = { uk: { ...uk, witcher: ukWitcher } };

export function glossaryFor(locale: Locale): Glossary | undefined {
  return GLOSSARIES[locale];
}

/** The translation of a stored value, or the value itself if it isn't a known rulebook entry. */
export function lookup(table: Record<string, string>, value: string): string {
  return Object.hasOwn(table, value) ? table[value] : value;
}
