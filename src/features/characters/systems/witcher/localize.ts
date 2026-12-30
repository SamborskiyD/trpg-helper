/**
 * Everything the web sheet, the card and the PDF show in words, built from a stored sheet in the
 * chosen language. Numbers are read from the sheet itself.
 */
import type { Locale } from "@/i18n/config";
import { ARMOUR, ARMOUR_LOCATIONS, GEAR_WEIGHTS, SHIELDS, WEAPONS, type Weapon } from "./data/equipment";
import { DRUID_INVOCATIONS, LOW_DANGER_HEXES, PREACHER_INVOCATIONS, RITUALS, SIGNS } from "./data/magic";
import { PROFESSIONS } from "./data/professions";
import { SKILLS_BY_STAT } from "./data/skills";
import { MAGE_SPELLS, type Spell } from "./data/spells";
import { DWARF_ARMOUR, RACE_TRAITS, STATUS_EFFECTS } from "./data/traits";
import type { StatKey, Style, WitcherSheet } from "./types";
import { wordsFor, type Words } from "./words";

export const STYLE_KEYS: (keyof Style)[] = [
  "clothing",
  "personality",
  "hairstyle",
  "accessory",
  "valuedPerson",
  "value",
  "feelings",
];

/** Order of the skill blocks on the printed sheet. */
export const SKILL_STATS = Object.keys(SKILLS_BY_STAT) as (keyof typeof SKILLS_BY_STAT)[];

/** Data tables are looked up by stored names, so a name from nowhere finds nothing. */
const find = <T>(table: Record<string, T>, name: string): T | undefined =>
  Object.hasOwn(table, name) ? table[name] : undefined;

const DASH = "—";

const CONCEAL: Record<Weapon["conceal"], string> = {
  T: "Tiny",
  S: "Small",
  L: "Large",
  "-": "Cannot be hidden",
};

function rangeText(weapon: Weapon, body: number, words: Words): string {
  if (!weapon.range) return DASH;
  const metres = "metres" in weapon.range ? weapon.range.metres : weapon.range.body * body;
  return `${metres} ${words.say("m")}`;
}

function weaponRows(sheet: WitcherSheet, words: Words) {
  return sheet.gear.flatMap(({ name, quantity }) => {
    const weapon = find(WEAPONS, name);
    if (!weapon) return [];
    return [
      {
        name: words.item(name),
        quantity,
        type: weapon.type.split("/").map(words.say).join("/"),
        accuracy: `${weapon.accuracy >= 0 ? "+" : ""}${weapon.accuracy}`,
        damage: weapon.damage,
        reliability: weapon.reliability,
        hands: weapon.hands,
        range: rangeText(weapon, sheet.stats.body, words),
        effects: weapon.effects.map(words.say).join(", ") || DASH,
        conceal: words.say(CONCEAL[weapon.conceal]),
        enhancements: weapon.enhancements,
        weight: weapon.weight,
      },
    ];
  });
}

function protection(sheet: WitcherSheet, words: Words) {
  const worn = sheet.gear.flatMap(({ name }) => {
    const armour = find(ARMOUR, name);
    return armour ? [{ name, ...armour }] : [];
  });
  const natural = sheet.race === "Dwarf" ? DWARF_ARMOUR : 0;
  const shield = sheet.gear.find(({ name }) => find(SHIELDS, name));

  return {
    armour: ARMOUR_LOCATIONS.map((location) => {
      const pieces = worn.filter((piece) => piece.covers.includes(location));
      return {
        location,
        // Only the best piece counts at one location; a dwarf's toughness comes on top.
        sp: Math.max(0, ...pieces.map((piece) => piece.sp)) + natural,
        names: pieces.map((piece) => words.item(piece.name)).join(", "),
      };
    }),
    encumbranceValue: worn.reduce((sum, piece) => sum + piece.ev, 0),
    shield: shield ? { name: words.item(shield.name), reliability: SHIELDS[shield.name].reliability } : null,
  };
}

function pack(sheet: WitcherSheet, words: Words) {
  const rows = sheet.gear.map(({ name, quantity }) => {
    const unit = find<{ weight: number }>(WEAPONS, name) ?? find(ARMOUR, name) ?? find(SHIELDS, name);
    const weight = unit?.weight ?? find(GEAR_WEIGHTS, name);
    return {
      name: words.item(name),
      quantity,
      weight: weight === undefined ? null : Math.round(weight * quantity * 10) / 10,
    };
  });
  const totalWeight = Math.round(rows.reduce((sum, row) => sum + (row.weight ?? 0), 0) * 10) / 10;
  return { gear: rows, totalWeight };
}

function magic(sheet: WitcherSheet, words: Words) {
  const known = (names: string[], table: Record<string, Spell>) =>
    names.map((name) => {
      const entry = find(table, name);
      return {
        name: words.say(name),
        cost: entry ? words.say(entry.cost) : DASH,
        effect: entry ? words.say(entry.effect) : DASH,
        range: entry ? words.say(entry.range) : DASH,
        duration: entry ? words.say(entry.duration) : DASH,
      };
    });

  return {
    spells: [
      ...known(sheet.signs, SIGNS),
      ...known(sheet.spells, MAGE_SPELLS),
      ...known(sheet.invocations, { ...DRUID_INVOCATIONS, ...PREACHER_INVOCATIONS }),
    ],
    rituals: sheet.rituals.map((name) => {
      const ritual = find(RITUALS, name);
      return {
        name: words.say(name),
        cost: ritual?.cost ?? DASH,
        effect: ritual ? words.say(ritual.effect) : DASH,
        time: ritual ? words.say(ritual.time) : DASH,
        dc: ritual ? words.say(ritual.dc) : DASH,
        duration: ritual ? words.say(ritual.duration) : DASH,
        ingredients:
          ritual?.ingredients
            .map(({ name: part, quantity }) => `${words.say(part)}${quantity > 1 ? ` ×${quantity}` : ""}`)
            .join(", ") ?? DASH,
      };
    }),
    hexes: sheet.hexes.map((name) => {
      const hex = find(LOW_DANGER_HEXES, name);
      return {
        name: words.say(name),
        cost: hex?.cost ?? DASH,
        effect: hex ? words.say(hex.effect) : DASH,
        lifting: hex ? words.say(hex.lifting) : DASH,
      };
    }),
  };
}

function background(sheet: WitcherSheet, words: Words) {
  const decades = [...new Set(sheet.lifeEvents.map((event) => event.decade))];
  return {
    childhood: sheet.childhood.map((detail) => ({
      label: detail.label ? words.say(detail.label) : "",
      value: words.detail({ ...detail, gender: detail.gender ?? sheet.gender }),
    })),
    lifePath: decades.map((decade) => ({
      decade,
      entries: sheet.lifeEvents
        .filter((event) => event.decade === decade)
        .map((event) => ({
          title: words.say(event.title),
          text: event.details
            .map((detail) => {
              const value = words.detail(detail);
              return detail.label ? `${words.say(detail.label)}: ${value}` : value;
            })
            .reduce((line, part) => (line ? `${line}${/[.!?:]$/.test(line) ? " " : "; "}${part}` : part), ""),
        })),
    })),
  };
}

export function localizeWitcher(sheet: WitcherSheet, locale: Locale) {
  const words = wordsFor(locale);
  const profession = PROFESSIONS[sheet.profession];
  const defining = profession.definingSkill;
  const inPackage = new Set(sheet.professionSkills);
  const skill = (name: string) => ({
    name: words.say(name),
    level: sheet.skills[name] ?? 0,
    inPackage: inPackage.has(name),
  });

  return {
    race: words.as(sheet.race, sheet.gender),
    gender: words.say(sheet.gender),
    profession: words.as(sheet.profession, sheet.gender),
    definingSkill: { ...skill(defining.name), stat: defining.stat as StatKey },
    socialStatus: sheet.socialStatus.map(words.say).join(", "),
    statusEffects: sheet.socialStatus.map((status) => words.say(find(STATUS_EFFECTS, status) ?? status)).join(" "),
    traits: RACE_TRAITS[sheet.race].map(({ name, text }) => ({ name: words.say(name), text: words.say(text) })),
    skillGroups: SKILL_STATS.map((stat) => ({ stat, skills: SKILLS_BY_STAT[stat].map(skill) })),
    abilities: profession.tree.map(({ branch, abilities }) => ({
      branch: words.say(branch),
      names: abilities.map(words.say),
    })),
    weapons: weaponRows(sheet, words),
    ...protection(sheet, words),
    ...pack(sheet, words),
    // Oils and decoctions are named as such; only elixirs need saying what they are.
    formulae: sheet.formulae.map(({ kind, name }) =>
      kind === "Elixir" ? `${words.say(kind)}: ${words.say(name)}` : words.say(name),
    ),
    ...magic(sheet, words),
    style: STYLE_KEYS.map((key) => ({ key, value: words.as(sheet.style[key], sheet.gender) })),
    ...background(sheet, words),
  };
}

export type WitcherView = ReturnType<typeof localizeWitcher>;
