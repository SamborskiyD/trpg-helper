import { randomInt } from "node:crypto";
import { rollItemChart } from "./item-chart";
import {
  ITEM_CHART_MARKER,
  JOBS,
  SAUCEROR_EMBELLISHMENTS,
  SAUCEROR_FOODS,
  SAUCEROR_TOPPINGS,
  WARLOCK_UNDEAD_TRAITS,
  WARLOCK_UNDEAD_TYPES,
  type JobDef,
} from "./jobs";
import { FLAVORS, HUMAN_WORD_POOL, KOBOLD_NAMES, ROLES } from "./tables";
import type { KoboldsSheet } from "./types";

/** Rolls one die with the given number of sides (1..sides). Injectable for tests. */
export type Rng = (sides: number) => number;

const secureRng: Rng = (sides) => randomInt(1, sides + 1);

function pick<T>(list: readonly T[], rng: Rng): T {
  return list[rng(list.length) - 1];
}

function roll2d6(rng: Rng): number {
  return rng(6) + rng(6);
}

/** Picks `count` distinct words from the pool, in pool order. */
function sampleWords(count: number, rng: Rng): string[] {
  const pool = [...HUMAN_WORD_POOL];
  const picked: string[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const index = rng(pool.length) - 1;
    picked.push(pool[index]);
    pool.splice(index, 1);
  }
  return picked;
}

/** The job's own gear roll, or its special-cased equivalent for the two jobs with no gear table. */
function rollGear(job: JobDef, rng: Rng): string {
  if (job.gear) {
    const raw = job.gear[rng(job.gear.length) - 1];
    return raw.includes(ITEM_CHART_MARKER) ? raw.replace(ITEM_CHART_MARKER, rollItemChart(rng)) : raw;
  }

  if (job.name === "Sauceror") {
    const topping = SAUCEROR_TOPPINGS[roll2d6(rng)];
    const food = SAUCEROR_FOODS[roll2d6(rng)];
    const embellishment = SAUCEROR_EMBELLISHMENTS[roll2d6(rng)];
    return `Spell: ${topping} ${food} ${embellishment}`;
  }

  // Warlock for Hire: Random Undead Minion — two independent 1d6 rolls, type and trait.
  const type = pick(WARLOCK_UNDEAD_TYPES, rng);
  const trait = pick(WARLOCK_UNDEAD_TRAITS, rng);
  return `Undead minion: ${type}, ${trait}`;
}

export type GeneratedKobold = { name: string; sheet: KoboldsSheet };

/**
 * Follows "Creating a Kobold!": pick a job (the book rolls 1d6 or 2d6 depending on method; the
 * generator just picks uniformly from the full 42-job list, since no step offers a real choice),
 * roll its gear for WRONG PAW, roll the universal d666 chart for LEFT PAW, then ROLE, FLAVOR,
 * HUMAN WORDS and a name.
 */
export function generateKobold(rng: Rng = secureRng): GeneratedKobold {
  const job = pick(JOBS, rng);
  const wrongPaw = rollGear(job, rng);
  const companion = job.companion ? pick(job.companion.items, rng) : null;
  const treat = companion ? `${job.treat} ${job.companion!.label}: ${companion}.` : job.treat;

  const leftPaw = rollItemChart(rng);
  const role = pick(ROLES, rng);
  const flavor = pick(FLAVORS, rng);
  const humanWords = sampleWords(rng(6), rng);

  const sheet: KoboldsSheet = {
    system: "kobolds-ate-my-baby",
    role,
    flavor,
    job: { name: job.name, treat },
    wrongPaw,
    leftPaw,
    humanWords,
  };

  return { name: pick(KOBOLD_NAMES, rng), sheet };
}
