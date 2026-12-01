import { randomInt } from "node:crypto";
import { OCCUPATIONS, type CharKey, type OccupationFormula, type SkillSlot } from "./occupations";
import { SKILLS, INTERPERSONAL_SKILLS, findSkill, baseChanceFor } from "./skills";
import {
  IDEOLOGIES,
  SIGNIFICANT_PEOPLE_WHO,
  SIGNIFICANT_PEOPLE_WHY,
  MEANINGFUL_LOCATIONS,
  TREASURED_POSSESSIONS,
  TRAITS,
  PERSONAL_DESCRIPTIONS,
  MALE_NAMES,
  FEMALE_NAMES,
  SURNAMES,
} from "./tables";
import type { CallOfCthulhuSheet } from "./types";

/** Rolls one die with the given number of sides (1..sides). Injectable for tests. */
export type Rng = (sides: number) => number;

const secureRng: Rng = (sides) => randomInt(1, sides + 1);

function pick<T>(list: readonly T[], rng: Rng): T {
  return list[rng(list.length) - 1];
}

function takeOne<T>(pool: T[], rng: Rng): T {
  const index = rng(pool.length) - 1;
  return pool.splice(index, 1)[0];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

type Characteristics = CallOfCthulhuSheet["characteristics"];

function rollCharacteristics(rng: Rng): Characteristics {
  const d3x5 = () => (rng(6) + rng(6) + rng(6)) * 5;
  const d2x6x5 = () => (rng(6) + rng(6) + 6) * 5;
  return {
    str: d3x5(),
    con: d3x5(),
    dex: d3x5(),
    app: d3x5(),
    pow: d3x5(),
    siz: d2x6x5(),
    int: d2x6x5(),
    edu: d2x6x5(),
  };
}

/** Roll 1D100; if it beats the current EDU, add 1D10 (EDU is capped at 99). */
function eduImprovementCheck(edu: number, rng: Rng): number {
  return rng(100) > edu ? clamp(edu + rng(10), 0, 99) : edu;
}

/**
 * Age modifiers (book p.44, 48): below 20, a modifier hits STR/SIZ and EDU and grants an extra
 * Luck roll; from 20 up, EDU improvement checks accumulate and a deduction hits STR/CON/DEX plus
 * APP. "Among STR, CON, or DEX" is the book's own player choice of where to apply it — the
 * generator applies the whole deduction to one randomly chosen physical stat rather than splitting
 * it, a simplification for a one-click generator.
 */
function applyAge(age: number, chars: Characteristics, rng: Rng): { chars: Characteristics; extraLuckRoll: boolean } {
  const c = { ...chars };
  const physical: CharKey[] = ["str", "con", "dex"];
  const deductPhysical = (amount: number) => {
    const target = pick(physical, rng);
    c[target] = clamp(c[target] - amount, 0, 199);
  };
  const improveEdu = (times: number) => {
    for (let i = 0; i < times; i++) c.edu = eduImprovementCheck(c.edu, rng);
  };

  if (age <= 19) {
    c.str = clamp(c.str - 5, 0, 199);
    c.edu = clamp(c.edu - 5, 0, 199);
    return { chars: c, extraLuckRoll: true };
  }
  if (age <= 39) {
    improveEdu(1);
  } else if (age <= 49) {
    deductPhysical(5);
    c.app = clamp(c.app - 5, 0, 199);
    improveEdu(2);
  } else if (age <= 59) {
    deductPhysical(10);
    c.app = clamp(c.app - 10, 0, 199);
    improveEdu(3);
  } else if (age <= 69) {
    deductPhysical(20);
    c.app = clamp(c.app - 15, 0, 199);
    improveEdu(4);
  } else if (age <= 79) {
    deductPhysical(40);
    c.app = clamp(c.app - 20, 0, 199);
    improveEdu(4);
  } else {
    deductPhysical(80);
    c.app = clamp(c.app - 25, 0, 199);
    improveEdu(4);
  }
  return { chars: c, extraLuckRoll: false };
}

/** Table I: Damage Bonus and Build (book p.44/49), extended past 204 per its own footnote. */
function damageBonusAndBuild(strPlusSiz: number): { damageBonus: string; build: number } {
  if (strPlusSiz <= 64) return { damageBonus: "-2", build: -2 };
  if (strPlusSiz <= 84) return { damageBonus: "-1", build: -1 };
  if (strPlusSiz <= 124) return { damageBonus: "None", build: 0 };
  if (strPlusSiz <= 164) return { damageBonus: "+1D4", build: 1 };
  if (strPlusSiz <= 204) return { damageBonus: "+1D6", build: 2 };
  const extraSteps = Math.ceil((strPlusSiz - 204) / 80);
  return { damageBonus: `+${1 + extraSteps}D6`, build: 2 + extraSteps };
}

function moveRate(str: number, dex: number, siz: number, age: number): number {
  let mov = 8;
  if (str > siz && dex > siz) mov = 9;
  else if (str < siz && dex < siz) mov = 7;

  if (age >= 80) mov -= 5;
  else if (age >= 70) mov -= 4;
  else if (age >= 60) mov -= 3;
  else if (age >= 50) mov -= 2;
  else if (age >= 40) mov -= 1;

  return Math.max(1, mov);
}

function resolveFormula(formula: OccupationFormula, chars: Characteristics, rng: Rng): number {
  let total = formula.fixed.reduce((sum, part) => sum + chars[part.char] * part.mult, 0);
  for (const group of formula.choices ?? []) {
    const chosen = pick(group, rng);
    total += chars[chosen.char] * chosen.mult;
  }
  return total;
}

/**
 * A few skills (Fighting, Firearms, Pilot, Art/Craft, Science, Survival) can't be bought in their
 * bare form — the book is explicit that "the generic skill cannot be purchased," only a named
 * specialization of it. Slot kinds that resolve to an already-specialized name ("specialization",
 * "specializationChoice") are fine as-is; but a bare one of these names can still surface from an
 * "orChoice"/"chooseN" option list or the "any" wildcard's pool, so every name landing in `chosen`
 * is passed through here to pick a random specialization for it before being stored.
 */
const SPECIALIZATION_REQUIRED = new Set(["Fighting", "Firearms", "Pilot", "Art/Craft", "Science", "Survival"]);

function resolveBareName(name: string, rng: Rng): string {
  if (!SPECIALIZATION_REQUIRED.has(name)) return name;
  const options = findSkill(name)?.specializations;
  return options && options.length > 0 ? `${name} (${pick(options, rng).name})` : name;
}

/** Expands an occupation's (up to) eight skill slots into concrete skill names, resolving
 *  wildcards (interpersonal/any/specialization choices) the way a player normally would by hand. */
function resolveSkillSlots(slots: readonly SkillSlot[], rng: Rng): string[] {
  const chosen: string[] = [];
  const interpersonalPool = [...INTERPERSONAL_SKILLS];

  for (const slot of slots) {
    switch (slot.kind) {
      case "fixed":
        chosen.push(resolveBareName(slot.skill, rng));
        break;
      case "interpersonal":
        for (let i = 0; i < slot.count && interpersonalPool.length > 0; i++) {
          chosen.push(takeOne(interpersonalPool, rng));
        }
        break;
      case "any":
        for (let i = 0; i < slot.count; i++) {
          const candidates = SKILLS.filter((s) => s.name !== "Cthulhu Mythos" && !chosen.includes(s.name));
          chosen.push(resolveBareName(pick(candidates, rng).name, rng));
        }
        break;
      case "specialization":
        // "Other Language (Latin)" is stored as "Language (Latin)", like every other language.
        chosen.push(slot.skill === "Other Language" ? `Language (${slot.option})` : `${slot.skill} (${slot.option})`);
        break;
      case "specializationChoice": {
        const options = [...(findSkill(slot.skill)?.specializations ?? [{ name: slot.skill, base: 0 }])];
        for (let i = 0; i < slot.count && options.length > 0; i++) {
          chosen.push(`${slot.skill} (${takeOne(options, rng).name})`);
        }
        break;
      }
      case "orChoice":
        chosen.push(resolveBareName(pick(slot.options, rng), rng));
        break;
      case "chooseN": {
        const pool = [...slot.options];
        for (let i = 0; i < slot.count && pool.length > 0; i++) chosen.push(resolveBareName(takeOne(pool, rng), rng));
        break;
      }
    }
  }
  return chosen;
}

/** Randomly splits `points` whole percentage points across `targets`, biased but never negative. */
function splitPoints(points: number, targetCount: number, rng: Rng): number[] {
  if (targetCount === 0 || points <= 0) return new Array(targetCount).fill(0);
  const weights = Array.from({ length: targetCount }, () => rng(10));
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const shares = weights.map((w) => Math.floor((w / weightSum) * points));
  const remainder = points - shares.reduce((a, b) => a + b, 0);
  for (let i = 0; i < remainder; i++) shares[i % targetCount] += 1;
  return shares;
}

export type GeneratedCallOfCthulhu = { name: string; sheet: CallOfCthulhuSheet };

/**
 * Follows "Creating Investigators" (Chapter 3): characteristics, age, occupation + skill points,
 * personal interest points, and backstory. Skill-point allocation (normally a player's own choice)
 * is spread automatically across the resolved skill slots, since this is a one-click generator.
 */
export function generateCallOfCthulhu(rng: Rng = secureRng): GeneratedCallOfCthulhu {
  const gender = rng(2) === 1 ? "male" : "female";
  const age = rng(76) + 14; // 15-90

  const rolled = rollCharacteristics(rng);
  const { chars, extraLuckRoll } = applyAge(age, rolled, rng);

  const luckRolls = extraLuckRoll ? [((rng(6) + rng(6) + rng(6)) * 5), ((rng(6) + rng(6) + rng(6)) * 5)] : [(rng(6) + rng(6) + rng(6)) * 5];
  const luck = Math.max(...luckRolls);

  const hp = Math.floor((chars.con + chars.siz) / 10);
  const mp = Math.floor(chars.pow / 5);
  const san = chars.pow;
  const { damageBonus, build } = damageBonusAndBuild(chars.str + chars.siz);
  const move = moveRate(chars.str, chars.dex, chars.siz, age);

  const occupation = pick(OCCUPATIONS, rng);
  const occupationPoints = resolveFormula(occupation.formula, chars, rng);
  const creditRating = occupation.creditRating[0] + rng(occupation.creditRating[1] - occupation.creditRating[0] + 1) - 1;

  const occupationSkills = resolveSkillSlots(occupation.skills, rng);
  const pointsForSkills = Math.max(0, occupationPoints - creditRating);
  const occupationShares = splitPoints(pointsForSkills, occupationSkills.length, rng);

  const skills: Record<string, number> = { "Credit Rating": creditRating };
  occupationSkills.forEach((name, i) => {
    skills[name] = (skills[name] ?? baseChanceFor(name)) + occupationShares[i];
  });

  // Personal interest points (INT × 2) top up a handful of other skills, never Cthulhu Mythos.
  const personalInterestPoints = chars.int * 2;
  const personalInterestCount = Math.min(6, SKILLS.length);
  const personalInterestPool = SKILLS.filter((s) => s.name !== "Cthulhu Mythos").map((s) => s.name);
  const personalInterestSkills: string[] = [];
  for (let i = 0; i < personalInterestCount && personalInterestPool.length > 0; i++) {
    personalInterestSkills.push(resolveBareName(takeOne(personalInterestPool, rng), rng));
  }
  const personalInterestShares = splitPoints(personalInterestPoints, personalInterestSkills.length, rng);
  personalInterestSkills.forEach((name, i) => {
    skills[name] = (skills[name] ?? baseChanceFor(name)) + personalInterestShares[i];
  });

  // Dodge (half DEX) and Own Language (EDU) have no flat base — they're defined by other
  // characteristics and always present, whether or not a slot above already topped them up.
  skills["Dodge"] = (skills["Dodge"] ?? 0) + Math.floor(chars.dex / 2);
  skills["Language (Own)"] = (skills["Language (Own)"] ?? 0) + chars.edu;

  const names = gender === "male" ? MALE_NAMES : FEMALE_NAMES;
  const name = `${pick(names, rng)} ${pick(SURNAMES, rng)}`;

  const keyConnections = ["description", "ideology", "significantPerson", "meaningfulLocation", "treasuredPossession", "trait"] as const;

  const sheet: CallOfCthulhuSheet = {
    system: "call-of-cthulhu",
    age,
    gender,
    characteristics: chars,
    luck,
    derived: { hp, mp, san, damageBonus, build, move },
    occupation: { name: occupation.name, creditRating },
    skills,
    backstory: {
      description: pick(PERSONAL_DESCRIPTIONS, rng),
      ideology: pick(IDEOLOGIES, rng),
      significantPeopleWho: pick(SIGNIFICANT_PEOPLE_WHO, rng),
      significantPeopleWhy: pick(SIGNIFICANT_PEOPLE_WHY, rng),
      meaningfulLocation: pick(MEANINGFUL_LOCATIONS, rng),
      treasuredPossession: pick(TREASURED_POSSESSIONS, rng),
      trait: pick(TRAITS, rng),
      keyConnection: pick(keyConnections, rng),
    },
  };

  return { name, sheet };
}
