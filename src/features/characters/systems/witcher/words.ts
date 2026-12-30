/** Turns the English rulebook values of a sheet into words of the chosen language. */
import type { Locale } from "@/i18n/config";
import { glossaryFor, lookup } from "../game-text";
import type { Detail, Gender } from "./types";

export type Words = {
  /** A rulebook term or sentence. */
  say: (value: string) => string;
  /** The same, in the grammatical form for a man or a woman where the language has one. */
  as: (value: string, gender: Gender) => string;
  /** The name of a piece of gear, which can differ from a skill spelled the same (Crossbow). */
  item: (name: string) => string;
  /** The values of one rulebook statement, joined into a line. */
  detail: (detail: Detail) => string;
};

/** Sentences and names follow one another; lower-case fragments are separated by commas. */
function join(line: string, next: string): string {
  if (!line) return next;
  const separator = /[.!?:]$/.test(line) ? " " : /^\p{Lu}/u.test(next) ? ". " : ", ";
  return `${line}${separator}${next}`;
}

export function wordsFor(locale: Locale): Words {
  const glossary = glossaryFor(locale)?.witcher;
  const { gendered: forms, items: gearNames, ...groups } = glossary ?? {};
  // Gear names go first, so that everywhere else a skill wins over the gear of the same name.
  const terms: Record<string, string> = Object.assign({}, gearNames, ...Object.values(groups));
  const gendered: Record<string, string[]> = forms ?? {};
  const items: Record<string, string> = gearNames ?? {};

  const say = (value: string) => lookup(terms, value);
  const item = (name: string) => (Object.hasOwn(items, name) ? items[name] : say(name));
  const as = (value: string, gender: Gender) =>
    Object.hasOwn(gendered, value) ? gendered[value][gender === "female" ? 1 : 0] : say(value);

  const detail = ({ values, amount, gender }: Detail) =>
    values
      .map((value) => (gender ? as(value, gender) : say(value)))
      .map((text) => (amount === undefined ? text : text.replaceAll("{amount}", String(amount))))
      .reduce(join, "");

  return { say, as, item, detail };
}
