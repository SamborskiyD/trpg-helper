import {
  DOL_BLATHANNA,
  FAMILY_FATE,
  FAMILY_STATUS,
  FRIENDS,
  MAHAKAM,
  NILFGAARD_HEARTLAND,
  NILFGAARD_VASSALS,
  NORTHERN_KINGDOMS,
  PARENT_FATE,
  SIBLING_AGES,
  SIBLING_ATTITUDES,
  SIBLING_TRAITS,
  type Culture,
  type Homeland,
} from "./data/origins";
import { pick, type Rng } from "./dice";
import type { Background, Effects } from "./effects";
import type { Detail, Gender, Race } from "./types";

export type Origin = Background & { homeland: string; culture: Culture };

/** Where a human or non-human grew up (p.25). */
function rollHomeland(race: Race, rng: Rng): { culture: Culture; homeland: Homeland } {
  if (race === "Elf") return { culture: "elder", homeland: DOL_BLATHANNA };
  if (race === "Dwarf") return { culture: "elder", homeland: MAHAKAM };
  if (rng(10) % 2 === 1) return { culture: "north", homeland: pick(NORTHERN_KINGDOMS, rng) };
  const homeland = rng(10) <= 3 ? NILFGAARD_HEARTLAND : pick(NILFGAARD_VASSALS, rng);
  return { culture: "nilfgaard", homeland };
}

/** Family, then parents (p.25-27): an even roll means they are fine. */
function rollFamily(culture: Culture, rng: Rng): Detail[] {
  const familyFine = rng(10) % 2 === 0;
  const family: Detail = {
    label: "Family",
    values: [familyFine ? "At least someone is alive." : pick(FAMILY_FATE[culture], rng)],
  };

  // Something having happened to the family always leads on to the parents' fate.
  if (familyFine && rng(10) % 2 === 0) return [family, { label: "Parents", values: ["Both are alive."] }];

  const roll = rng(10);
  const who = roll <= 4 ? "Father" : roll <= 8 ? "Mother" : "Both parents";
  return [family, { label: who, values: [pick(PARENT_FATE[culture], rng)] }];
}

/** How many brothers and sisters (p.30). Dwarves use the Nilfgaardian column. */
function siblingCount(race: Race, culture: Culture, rng: Rng): number {
  const roll = rng(10);
  if (race === "Elf") return roll <= 2 ? 1 : roll <= 8 ? 0 : 2;
  const most = race === "Dwarf" || culture === "nilfgaard" ? 5 : 8;
  return roll <= most ? roll : 0;
}

function rollSibling(rng: Rng): Detail {
  const gender: Gender = rng(10) % 2 === 1 ? "male" : "female";
  return {
    label: gender === "male" ? "Brother" : "Sister",
    values: [pick(SIBLING_AGES, rng), pick(SIBLING_ATTITUDES, rng), pick(SIBLING_TRAITS, rng)],
    gender,
  };
}

/** Homeland, family, social standing, friend and siblings, with what each of them brings. */
export function rollOrigin(race: Race, rng: Rng): Origin {
  const { culture, homeland } = rollHomeland(race, rng);
  const status = pick(FAMILY_STATUS[culture], rng);
  const friend = pick(FRIENDS[culture], rng);
  const count = siblingCount(race, culture, rng);
  const siblings = Array.from({ length: count }, () => rollSibling(rng));

  const details: Detail[] = [
    { label: "Homeland", values: [homeland.name] },
    ...rollFamily(culture, rng),
    { label: "Family standing", values: [status.title, status.benefit] },
    { label: "Influential friend", values: [friend.who] },
    ...(siblings.length > 0 ? siblings : [{ label: "Siblings", values: ["Only child"] }]),
  ];

  // Homeland and family can teach the same skill, in which case the two bonuses add up.
  const skills: Record<string, number> = { [homeland.skill]: 1 };
  const withStatus = status.skill
    ? { ...skills, [status.skill]: (skills[status.skill] ?? 0) + 1 }
    : skills;

  const effects: Partial<Effects> = {
    skills: withStatus,
    reputation: status.reputation ?? 0,
    stats: status.title === "Peasant family" || status.title === "Low birth" ? { luck: 1 } : {},
    gear: [...(status.gear ?? []), { name: friend.memento, quantity: 1 }],
  };

  return { homeland: homeland.name, culture, details, effects };
}
