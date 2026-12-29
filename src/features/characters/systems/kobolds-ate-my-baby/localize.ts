import type { Locale } from "@/i18n/config";
import { glossaryFor, lookup, type Glossary } from "../game-text";
import { JOBS } from "./jobs";
import type { KoboldsSheet } from "./types";

type Kobolds = Glossary["kobolds"];
type Gender = "m" | "f" | "p";

/** A job's treat, plus the companion some jobs have appended to it ("Critter: Wolf."). */
function localizeTreat(jobName: string, treat: string, g: Kobolds): string {
  const job = JOBS.find((j) => j.name === jobName);
  const treats: Record<string, string> = g.treats;
  if (!job || !treat.startsWith(job.treat) || !Object.hasOwn(treats, jobName)) return treat;

  const companion = /^ (\w+): (.+)\.$/.exec(treat.slice(job.treat.length));
  if (!companion) return treats[jobName];
  const [, label, name] = companion;
  return `${treats[jobName]} ${lookup(g.companionLabels, label)}: ${lookup(g.companions, name)}.`;
}

/** "Spell: Crunchy Cheese Golem": the adjective has to agree with the food's gender. */
function localizeSpell(value: string, g: Kobolds): string | null {
  const match = /^Spell: (\S+) (\S+) (.+)$/.exec(value);
  if (!match) return null;

  const toppings: Record<string, Record<Gender, string>> = g.spell.toppings;
  const foods: Record<string, { name: string; gender: string }> = g.spell.foods;
  const endings: Record<string, string> = g.spell.embellishments;
  const [, topping, food, ending] = match;
  if (!Object.hasOwn(toppings, topping) || !Object.hasOwn(foods, food) || !Object.hasOwn(endings, ending)) return null;

  const { name, gender } = foods[food];
  return g.spell.label.replace("{spell}", `${toppings[topping][gender as Gender]} ${name}${endings[ending]}`);
}

function localizeMinion(value: string, g: Kobolds): string | null {
  const match = /^Undead minion: ([^,]+), (.+)$/.exec(value);
  if (!match) return null;
  return g.minion.label
    .replace("{type}", lookup(g.minion.types, match[1]))
    .replace("{trait}", lookup(g.minion.traits, match[2]));
}

/** A gear line with an item from the universal chart slotted into it, e.g. "Fork-chucks". */
function localizeFilledTemplate(value: string, g: Kobolds): string | null {
  const items: Record<string, string> = g.items;
  for (const [template, translation] of Object.entries(g.gear)) {
    const [before, after] = template.split("{item}");
    if (after === undefined || !value.startsWith(before) || !value.endsWith(after)) continue;
    const item = value.slice(before.length, value.length - after.length);
    if (Object.hasOwn(items, item)) return translation.replace("{item}", items[item]);
  }
  return null;
}

/** WRONG PAW holds job gear, which comes in several shapes. */
function localizeGear(value: string, g: Kobolds): string {
  const gear: Record<string, string> = g.gear;
  if (Object.hasOwn(gear, value)) return gear[value];
  return (
    localizeSpell(value, g) ?? localizeMinion(value, g) ?? localizeFilledTemplate(value, g) ?? lookup(g.items, value)
  );
}

/** A stored (English) sheet with every rulebook value translated for display. */
export function localizeKobolds(sheet: KoboldsSheet, locale: Locale): KoboldsSheet {
  const g = glossaryFor(locale)?.kobolds;
  if (!g) return sheet;

  return {
    ...sheet,
    role: { name: lookup(g.roles, sheet.role.name), shines: lookup(g.stats, sheet.role.shines) },
    flavor: {
      name: lookup(g.flavors, sheet.flavor.name),
      advantage: lookup(g.advantages, sheet.flavor.advantage),
    },
    job: { name: lookup(g.jobs, sheet.job.name), treat: localizeTreat(sheet.job.name, sheet.job.treat, g) },
    wrongPaw: localizeGear(sheet.wrongPaw, g),
    leftPaw: lookup(g.items, sheet.leftPaw),
    humanWords: sheet.humanWords.map((word) => lookup(g.words, word)),
  };
}
