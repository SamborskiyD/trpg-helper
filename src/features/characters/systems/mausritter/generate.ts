import { randomInt } from "node:crypto";

export type MausritterStats = {
  strength: number;
  dexterity: number;
  will: number;
  hp: number;
};

type RollDie = (sides: number) => number;

function rollDie(sides: number, roll: RollDie): number {
  const result = roll(sides);

  if (!Number.isInteger(result) || result < 1 || result > sides) {
    throw new RangeError(`Die roll must be an integer from 1 to ${sides}`);
  }

  return result;
}

function roll3d6(roll: RollDie): number {
  return rollDie(6, roll) + rollDie(6, roll) + rollDie(6, roll);
}

export function generateMausritterStats(
  roll: RollDie = (sides) => randomInt(1, sides + 1),
): MausritterStats {
  return {
    strength: roll3d6(roll),
    dexterity: roll3d6(roll),
    will: roll3d6(roll),
    hp: rollDie(6, roll),
  };
}
