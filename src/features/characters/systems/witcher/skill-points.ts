/** Spending skill points (p.49): 44 on the profession package, INT + REF on anything else. */
import type { Profession } from "./data/professions";
import { ALL_SKILLS, DIFFICULT_SKILLS, LANGUAGES } from "./data/skills";
import { pick, pickSome, type Rng } from "./dice";
import type { Effects } from "./effects";
import type { Race, Stats } from "./types";

export const PROFESSION_POINTS = 44;
/** No skill starts above this before racial bonuses and the native language. */
export const STARTING_CAP = 6;
const NATIVE_LANGUAGE_BONUS = 8;

const RACE_SKILLS: Record<Race, Record<string, number>> = {
  Human: { Deduction: 1 },
  Elf: { "Fine Arts": 1, Archery: 2 },
  Dwarf: { Physique: 1, Business: 1 },
  Witcher: { Awareness: 1 },
};

const cost = (skill: string) => (DIFFICULT_SKILLS.has(skill) ? 2 : 1);

/** Room left for bought levels once lifepath bonuses are counted, so no point is wasted. */
const room = (skill: string, bonuses: Record<string, number>) =>
  Math.max(1, STARTING_CAP - Math.max(0, bonuses[skill] ?? 0));

type Levels = Record<string, number>;

/**
 * Raises random skills one level at a time until the points run out or nothing more fits.
 * `favourite` comes up three times as often.
 */
function spend(levels: Levels, points: number, bonuses: Levels, rng: Rng, favourite?: string): { levels: Levels; left: number } {
  const open = Object.keys(levels).filter((skill) => levels[skill] < room(skill, bonuses) && cost(skill) <= points);
  if (open.length === 0) return { levels, left: points };

  const weighted = favourite && open.includes(favourite) ? [...open, favourite, favourite] : open;
  const skill = pick(weighted, rng);
  return spend({ ...levels, [skill]: levels[skill] + 1 }, points - cost(skill), bonuses, rng, favourite);
}

export function professionSkillsOf(profession: Profession, native: string, rng: Rng): string[] {
  const chosen = profession.choose ? pickSome(profession.choose.from, profession.choose.count, rng) : [];
  const foreign = LANGUAGES.filter((language) => language !== native);
  const languages = pickSome(foreign, profession.languages ?? 0, rng);
  return [...profession.skills, ...chosen, ...languages];
}

function professionLevels(profession: Profession, skills: string[], bonuses: Levels, rng: Rng): Levels {
  const defining = profession.definingSkill.name;
  const all = [defining, ...skills];
  // Every skill of the package takes at least one level.
  const atLeastOne = Object.fromEntries(all.map((skill) => [skill, 1]));
  const paid = all.reduce((sum, skill) => sum + cost(skill), 0);
  return spend(atLeastOne, PROFESSION_POINTS - paid, bonuses, rng, defining).levels;
}

function pickupLevels(points: number, taken: Set<string>, bonuses: Levels, rng: Rng): Levels {
  const available = ALL_SKILLS.filter((skill) => !taken.has(skill));

  // A handful of skills at first, and more only if those are full.
  const fill = (levels: Levels, left: number, pool: string[]): Levels => {
    const result = spend(levels, left, bonuses, rng);
    if (result.left <= 0 || pool.length === 0) return result.levels;
    const next = pick(pool, rng);
    return fill({ ...result.levels, [next]: 0 }, result.left, pool.filter((skill) => skill !== next));
  };

  const first = pickSome(available, 6, rng);
  return fill(
    Object.fromEntries(first.map((skill) => [skill, 0])),
    points,
    available.filter((skill) => !first.includes(skill)),
  );
}

export function rollSkills(options: {
  profession: Profession;
  professionSkills: string[];
  native: string;
  race: Race;
  stats: Stats;
  effects: Effects;
  rng: Rng;
}): Record<string, number> {
  const { profession, professionSkills, native, race, stats, effects, rng } = options;
  const bonuses = effects.skills;
  const taken = new Set([profession.definingSkill.name, ...professionSkills, native]);

  const bought: Levels = {
    ...professionLevels(profession, professionSkills, bonuses, rng),
    ...pickupLevels(stats.int + stats.ref, taken, bonuses, rng),
  };

  const withLife = Object.entries(bonuses).reduce<Levels>((levels, [skill, bonus]) => {
    const base = levels[skill] ?? 0;
    const value = bonus > 0 ? Math.min(Math.max(STARTING_CAP, base), base + bonus) : base + bonus;
    return { ...levels, [skill]: Math.max(0, value) };
  }, bought);

  const taught = effects.taught.reduce<Levels>((levels, skill) => {
    const base = levels[skill] ?? 0;
    return { ...levels, [skill]: base === 0 ? 2 : Math.min(Math.max(STARTING_CAP, base), base + 1) };
  }, withLife);

  // The native language and racial gifts are allowed past the cap.
  const gifts = { ...RACE_SKILLS[race], [native]: NATIVE_LANGUAGE_BONUS };
  const gifted = Object.entries(gifts).reduce<Levels>(
    (levels, [skill, bonus]) => ({ ...levels, [skill]: (levels[skill] ?? 0) + bonus }),
    taught,
  );

  return Object.fromEntries(Object.entries(gifted).filter(([, level]) => level > 0));
}
