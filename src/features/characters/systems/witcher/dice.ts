import { randomInt } from "node:crypto";

/** Rolls one die with the given number of sides (1..sides). Injectable for tests. */
export type Rng = (sides: number) => number;

export const secureRng: Rng = (sides) => randomInt(1, sides + 1);

export function pick<T>(list: readonly T[], rng: Rng): T {
  return list[rng(list.length) - 1];
}

/** `count` different entries of a list, in random order. */
export function pickSome<T>(list: readonly T[], count: number, rng: Rng): T[] {
  const pool = [...list];
  const chosen: T[] = [];
  while (chosen.length < count && pool.length > 0) {
    chosen.push(...pool.splice(rng(pool.length) - 1, 1));
  }
  return chosen;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
