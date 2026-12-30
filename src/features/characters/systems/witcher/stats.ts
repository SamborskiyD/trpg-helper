/** Attributes (p.47) and everything derived from them (p.48). */
import type { Rng } from "./dice";
import { clamp } from "./dice";
import type { Effects } from "./effects";
import { STAT_KEYS, type Derived, type Race, type StatKey, type Stats } from "./types";

/**
 * Nine d10 rolls (1s and 2s are rerolled, leaving 3-10), with the best going to what the
 * profession needs most, then changed by race and by what happened to the character.
 */
export function rollStats(priority: StatKey[], race: Race, changes: Effects["stats"], rng: Rng): Stats {
  const rolls = STAT_KEYS.map(() => rng(8) + 2).sort((a, b) => b - a);
  const assigned = Object.fromEntries(priority.map((stat, i) => [stat, rolls[i]])) as Stats;

  // Lightning reflexes and dulled emotions (p.22).
  const racial: Effects["stats"] = race === "Witcher" ? { ref: 1, dex: 1, emp: -4 } : {};

  return Object.fromEntries(
    STAT_KEYS.map((stat) => {
      const value = Math.max(1, assigned[stat] + (racial[stat] ?? 0) + (changes[stat] ?? 0));
      return [stat, race === "Witcher" && stat === "emp" ? clamp(value, 1, 6) : value];
    }),
  ) as Stats;
}

const withModifier = (modifier: number) => (modifier === 0 ? "1d6" : `1d6${modifier > 0 ? "+" : ""}${modifier}`);

export function deriveStats(stats: Stats, race: Race, hpChange: number, staChange: number): Derived {
  const average = Math.floor((stats.body + stats.will) / 2);
  // Melee damage steps by two for every two points of BODY, starting at -4.
  const meleeBonus = Math.min(8, Math.floor((Math.max(stats.body, 1) - 1) / 2) * 2 - 4);
  const run = stats.spd * 3;
  // Dwarves are built to carry (p.23).
  const encumbrance = stats.body * 10 + (race === "Dwarf" ? 25 : 0);

  return {
    hp: Math.max(1, average * 5 + hpChange),
    sta: Math.max(1, average * 5 + staChange),
    recovery: average,
    stun: clamp(average, 1, 10),
    run,
    leap: Math.floor(run / 5),
    encumbrance,
    punch: withModifier(meleeBonus),
    kick: withModifier(meleeBonus + 4),
    meleeBonus,
  };
}
