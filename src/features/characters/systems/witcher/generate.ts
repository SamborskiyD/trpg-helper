/**
 * Rolls a whole Witcher TRPG character in the order of the rulebook (p.20): race, lifepath,
 * profession, attributes, skills, money and gear.
 */
import { PROFESSIONS } from "./data/professions";
import {
  ACCESSORIES,
  CLOTHING,
  FEELINGS_ON_PEOPLE,
  HAIRSTYLES,
  namePoolFor,
  PERSONALITIES,
  VALUED_PEOPLE,
  VALUES,
} from "./data/style";
import { pick, secureRng, type Rng } from "./dice";
import { combine, type Background, type Chapter } from "./effects";
import { buyTravelKit, knownOnce, professionGear, stack } from "./gear";
import { rollLifeEvents } from "./life-events";
import { rollMagic } from "./magic";
import { rollOrigin } from "./origin";
import { professionSkillsOf, rollSkills } from "./skill-points";
import { socialStatus } from "./social";
import { deriveStats, rollStats } from "./stats";
import { PROFESSION_NAMES, type Gender, type ProfessionName, type Race, type WitcherSheet } from "./types";
import { rollTraining, rollYearsOnThePath } from "./witcher-life";

/** d10: humans are the most common. */
const RACE_ROLLS: Race[] = ["Human", "Human", "Human", "Human", "Elf", "Elf", "Dwarf", "Dwarf", "Witcher", "Witcher"];

/** Witchers can only be witchers; mages and priests can only be humans or elves (p.37). */
function rollProfession(race: Race, rng: Rng): ProfessionName {
  if (race === "Witcher") return "Witcher";
  const open = PROFESSION_NAMES.filter(
    (name) => name !== "Witcher" && !(race === "Dwarf" && (name === "Mage" || name === "Priest")),
  );
  return pick(open, rng);
}

/** The rulebook leaves age to the player; witchers are 50 or older (p.241). */
const AGES: Record<Race, [number, number]> = { Human: [18, 50], Elf: [25, 120], Dwarf: [25, 100], Witcher: [50, 130] };

const NATIVE_LANGUAGES: Record<string, string> = {
  nilfgaard: "Language: Elder Speech",
  Skellige: "Language: Elder Speech",
  "Dol Blathanna": "Language: Elder Speech",
  Mahakam: "Language: Dwarven",
};

type Past = { background: Background; chapters: Chapter[]; homeland: string | null; region: "north" | "nilfgaard" | "elder" };

function rollPast(race: Race, age: number, rng: Rng): Past {
  if (race === "Witcher") {
    return { background: rollTraining(rng), chapters: rollYearsOnThePath(age, rng), homeland: null, region: "north" };
  }
  const origin = rollOrigin(race, rng);
  return { background: origin, chapters: rollLifeEvents(age, rng), homeland: origin.homeland, region: origin.culture };
}

export function generateWitcher(rng: Rng = secureRng): { name: string; sheet: WitcherSheet } {
  const race = pick(RACE_ROLLS, rng);
  const gender: Gender = rng(2) === 1 ? "male" : "female";
  const [youngest, oldest] = AGES[race];
  const age = youngest - 1 + rng(oldest - youngest + 1);
  const { background, chapters, homeland, region } = rollPast(race, age, rng);
  const lived = combine([background.effects, ...chapters.map((chapter) => chapter.effects)]);

  const professionName = rollProfession(race, rng);
  const profession = PROFESSIONS[professionName];
  const stats = rollStats(profession.statPriority, race, lived.stats, rng);

  const native =
    NATIVE_LANGUAGES[homeland ?? ""] ?? NATIVE_LANGUAGES[region] ?? "Language: Common Speech";
  const professionSkills = professionSkillsOf(profession, native, rng);
  const skills = rollSkills({ profession, professionSkills, native, race, stats, effects: lived, rng });

  const issued = professionGear(professionName, profession, rng);
  const savings = profession.crowns * (rng(6) + rng(6)) + lived.crowns;
  const shopped = buyTravelKit(stack([...issued.gear, ...lived.gear]), savings);

  const names = namePoolFor(race, homeland, region);
  const name = `${pick(names[gender], rng)} ${pick(names.surnames, rng)}`;

  const sheet: WitcherSheet = {
    system: "witcher",
    race,
    gender,
    age,
    profession: professionName,
    socialStatus: socialStatus({ race, profession: professionName, homeland, region, disfigured: lived.disfigured }),
    stats,
    derived: deriveStats(stats, race, lived.hp, lived.sta),
    vigor: Math.max(0, profession.vigor + lived.vigor),
    skills,
    professionSkills: [profession.definingSkill.name, ...professionSkills],
    reputation: Math.max(0, lived.reputation),
    crowns: shopped.crowns,
    gear: stack(shopped.gear),
    formulae: knownOnce([...issued.formulae, ...lived.formulae]),
    ...rollMagic(professionName, rng),
    style: {
      clothing: pick(CLOTHING, rng),
      personality: pick(PERSONALITIES, rng),
      hairstyle: pick(HAIRSTYLES, rng),
      accessory: pick(ACCESSORIES, rng),
      valuedPerson: pick(VALUED_PEOPLE, rng),
      value: pick(VALUES, rng),
      feelings: pick(FEELINGS_ON_PEOPLE, rng),
    },
    childhood: background.details,
    lifeEvents: chapters.map((chapter) => chapter.event),
  };
  return { name, sheet };
}
