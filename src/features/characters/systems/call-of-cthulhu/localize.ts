import type { Locale } from "@/i18n/config";
import { glossaryFor, lookup } from "../game-text";
import type { CallOfCthulhuSheet } from "./types";

/** A stored skill name, including specialized forms such as "Science (Chemistry)". */
export function localizeSkillName(name: string, locale: Locale): string {
  const g = glossaryFor(locale)?.cthulhu;
  if (!g) return name;

  const skills: Record<string, string> = g.skills;
  if (Object.hasOwn(skills, name)) return skills[name];

  const specialized = /^(.+?) \((.+)\)$/.exec(name);
  return specialized ? `${lookup(skills, specialized[1])} (${lookup(g.specializations, specialized[2])})` : name;
}

/** The part in brackets of a specialized skill, e.g. "Chemistry". */
export function localizeSpecialization(option: string, locale: Locale): string {
  const g = glossaryFor(locale)?.cthulhu;
  return g ? lookup(g.specializations, option) : option;
}

/** Damage bonus and assets use the word "None" where there is nothing. */
export function localizeNone(value: string, locale: Locale): string {
  const g = glossaryFor(locale)?.cthulhu;
  return g && value === "None" ? g.none : value;
}

/** A stored (English) sheet with every rulebook value translated for display. */
export function localizeCallOfCthulhu(sheet: CallOfCthulhuSheet, locale: Locale): CallOfCthulhuSheet {
  const g = glossaryFor(locale)?.cthulhu;
  if (!g) return sheet;

  // Adjectives describing the investigator agree with their gender: [male, female].
  const form = sheet.gender === "female" ? 1 : 0;
  const gendered = (table: Record<string, string[]>, value: string) =>
    Object.hasOwn(table, value) ? table[value][form] : value;
  const { backstory } = sheet;

  return {
    ...sheet,
    derived: { ...sheet.derived, damageBonus: localizeNone(sheet.derived.damageBonus, locale) },
    occupation: { ...sheet.occupation, name: lookup(g.occupations, sheet.occupation.name) },
    skills: Object.fromEntries(
      Object.entries(sheet.skills).map(([name, value]) => [localizeSkillName(name, locale), value]),
    ),
    backstory: {
      ...backstory,
      description: gendered(g.descriptions, backstory.description),
      ideology: lookup(g.ideologies, backstory.ideology),
      significantPeopleWho: lookup(g.significantPeopleWho, backstory.significantPeopleWho),
      significantPeopleWhy: lookup(g.significantPeopleWhy, backstory.significantPeopleWhy),
      meaningfulLocation: lookup(g.meaningfulLocations, backstory.meaningfulLocation),
      treasuredPossession: lookup(g.treasuredPossessions, backstory.treasuredPossession),
      trait: gendered(g.traits, backstory.trait),
    },
  };
}
