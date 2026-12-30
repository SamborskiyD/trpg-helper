import type { Detail, Formula, Item, LifeEvent, StatKey } from "./types";

/** What a stretch of someone's life changes on their sheet. */
export type Effects = {
  /** Skill name -> bonus or penalty. Bonuses can't push a skill past the starting cap. */
  skills: Record<string, number>;
  /** Skills a teacher passed on: +1, or level 2 if the character didn't have it. */
  taught: string[];
  stats: Partial<Record<StatKey, number>>;
  hp: number;
  sta: number;
  vigor: number;
  reputation: number;
  crowns: number;
  gear: Item[];
  formulae: Formula[];
  /** A disfigurement: people fear the character from now on. */
  disfigured: boolean;
};

export type Outcome = { effects: Partial<Effects> };
export type Chapter = Outcome & { event: LifeEvent };
export type Background = Outcome & { details: Detail[] };

const addUp = <K extends string>(
  a: Partial<Record<K, number>>,
  b: Partial<Record<K, number>> = {},
): Partial<Record<K, number>> =>
  (Object.entries(b) as [K, number][]).reduce((sum, [key, value]) => ({ ...sum, [key]: (sum[key] ?? 0) + value }), a);

const NO_EFFECTS: Effects = {
  skills: {},
  taught: [],
  stats: {},
  hp: 0,
  sta: 0,
  vigor: 0,
  reputation: 0,
  crowns: 0,
  gear: [],
  formulae: [],
  disfigured: false,
};

export function combine(list: Partial<Effects>[]): Effects {
  return list.reduce<Effects>(
    (total, next) => ({
      skills: addUp(total.skills, next.skills) as Record<string, number>,
      taught: [...total.taught, ...(next.taught ?? [])],
      stats: addUp(total.stats, next.stats),
      hp: total.hp + (next.hp ?? 0),
      sta: total.sta + (next.sta ?? 0),
      vigor: total.vigor + (next.vigor ?? 0),
      reputation: total.reputation + (next.reputation ?? 0),
      crowns: total.crowns + (next.crowns ?? 0),
      gear: [...total.gear, ...(next.gear ?? [])],
      formulae: [...total.formulae, ...(next.formulae ?? [])],
      disfigured: total.disfigured || Boolean(next.disfigured),
    }),
    NO_EFFECTS,
  );
}
