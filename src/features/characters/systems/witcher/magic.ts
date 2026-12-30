/** The magic a new character already knows (p.39-42). */
import { DRUID_INVOCATIONS, LOW_DANGER_HEXES, PREACHER_INVOCATIONS, RITUALS, SIGNS } from "./data/magic";
import { MAGE_SPELLS } from "./data/spells";
import { pickSome, type Rng } from "./dice";
import type { ProfessionName, WitcherSheet } from "./types";

export type KnownMagic = Pick<WitcherSheet, "signs" | "spells" | "invocations" | "rituals" | "hexes">;

const names = Object.keys;

export function rollMagic(profession: ProfessionName, rng: Rng): KnownMagic {
  const none: KnownMagic = { signs: [], spells: [], invocations: [], rituals: [], hexes: [] };

  if (profession === "Witcher") return { ...none, signs: names(SIGNS) };

  if (profession === "Mage") {
    return {
      ...none,
      spells: pickSome(names(MAGE_SPELLS), 5, rng),
      rituals: pickSome(names(RITUALS), 1, rng),
      hexes: pickSome(names(LOW_DANGER_HEXES), 1, rng),
    };
  }

  if (profession === "Priest") {
    // A priest follows one path, preacher or druid, and prays from its list.
    const path = rng(2) === 1 ? DRUID_INVOCATIONS : PREACHER_INVOCATIONS;
    return {
      ...none,
      invocations: pickSome(names(path), 2, rng),
      rituals: pickSome(names(RITUALS), 2, rng),
      hexes: pickSome(names(LOW_DANGER_HEXES), 2, rng),
    };
  }

  return none;
}
