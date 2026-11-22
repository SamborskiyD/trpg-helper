import { randomInt } from "node:crypto";
import {
  BACKGROUNDS,
  BIRTHSIGNS,
  COAT_COLORS,
  COAT_PATTERNS,
  DETAILS,
  MOUSE_NAMES,
  WEAPON_CLASSES,
  type Background,
} from "./tables";
import type { MausritterSheet } from "./types";

/** Rolls one die with the given number of sides (1..sides). Injectable for tests. */
export type Rng = (sides: number) => number;

const secureRng: Rng = (sides) => randomInt(1, sides + 1);

function pick<T>(list: readonly T[], rng: Rng): T {
  return list[rng(list.length) - 1];
}

/** Roll 3d6 and keep the two highest dice: a value between 2 and 12. */
function rollAttribute(rng: Rng): number {
  const dice = [rng(6), rng(6), rng(6)].sort((a, b) => b - a);
  return dice[0] + dice[1];
}

function lookupBackground(hp: number, pips: number): Background {
  const row = BACKGROUNDS.find((b) => b.hp === hp && b.pips === pips);
  if (!row) throw new RangeError(`No background for HP ${hp} / pips ${pips}`);
  return row;
}

function rollBackground(rng: Rng): Background {
  return lookupBackground(rng(6), rng(6));
}

function rollExtraBackground(rng: Rng, takeBoth: boolean): NonNullable<MausritterSheet["extraBackground"]> {
  const extra = rollBackground(rng);
  const items = takeBoth ? [extra.itemA, extra.itemB] : [rng(2) === 1 ? extra.itemA : extra.itemB];
  return { name: extra.name, items };
}

export type GeneratedMausritter = { name: string; sheet: MausritterSheet };

/**
 * Follows "Make a mouse" in the Mausritter SRD:
 * 1. attributes (3d6 keep two highest)  2. HP, pips and background
 * 3. starting equipment                 4. birthsign, coat, detail and name
 */
export function generateMausritter(rng: Rng = secureRng): GeneratedMausritter {
  const attributes = { str: rollAttribute(rng), dex: rollAttribute(rng), wil: rollAttribute(rng) };

  const hp = rng(6);
  const pips = rng(6);
  const background = lookupBackground(hp, pips);

  // Weak mice get help: highest attribute <= 9 rolls the table again and takes
  // item A or B; highest <= 7 takes both.
  const highest = Math.max(attributes.str, attributes.dex, attributes.wil);
  const extraBackground = highest <= 9 ? rollExtraBackground(rng, highest <= 7) : null;

  const weaponClass = pick(WEAPON_CLASSES, rng);
  const weaponName = pick(weaponClass.examples, rng);
  const ammo = weaponClass.ammo?.[weaponName];
  const gear = ["Torches", "Rations", ...(ammo ? [ammo] : [])];

  const birthsign = pick(BIRTHSIGNS, rng);
  const detail = DETAILS[rng(6) * 10 + rng(6)]; // d66: tens die first

  const sheet: MausritterSheet = {
    system: "mausritter",
    attributes,
    hp,
    pips,
    background: { name: background.name, items: [background.itemA, background.itemB] },
    extraBackground,
    weapon: { name: weaponName, kind: weaponClass.kind, damage: weaponClass.damage },
    gear,
    birthsign: { sign: birthsign.sign, disposition: birthsign.disposition },
    coat: { color: pick(COAT_COLORS, rng), pattern: pick(COAT_PATTERNS, rng) },
    detail,
  };

  return { name: pick(MOUSE_NAMES, rng), sheet };
}
