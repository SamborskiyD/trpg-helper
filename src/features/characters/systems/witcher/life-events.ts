/** One event for every full ten years of a non-witcher's life (rulebook p.31-35). */
import {
  ACCIDENTS,
  ACCUSATIONS,
  ADDICTIONS,
  ALLY_CLOSENESS,
  ALLY_MET,
  ALLY_WHO,
  BETRAYALS,
  ENEMY_CAUSE,
  ENEMY_ESCALATION,
  ENEMY_POWER,
  ENEMY_WHO,
  PETS,
  ROMANCE_TRAGEDIES,
  ROMANCE_TROUBLES,
  TRAUMA,
  VICTIM_CAUSES,
  WANTED_BY,
  WHERE_NOW,
} from "./data/events";
import { NORTHERN_KINGDOMS } from "./data/origins";
import { COMBAT_SKILLS, SKILLS_BY_STAT } from "./data/skills";
import { pick, type Rng } from "./dice";
import type { Chapter, Effects } from "./effects";
import type { Detail, Gender } from "./types";

type Happening = { title: string; details: Detail[]; effects?: Partial<Effects> };

const line = (value: string, extra: Omit<Detail, "values"> = {}): Detail => ({ values: [value], ...extra });
const field = (label: string, value: string, extra: Omit<Detail, "values" | "label"> = {}): Detail => ({
  label,
  values: [value],
  ...extra,
});

/** A teacher's lesson: a skill from `pool` that gets better, or is learned at level 2. */
export function lesson(title: string, text: string, pool: readonly string[], rng: Rng): Happening {
  const skill = pick(pool, rng);
  return { title, details: [line(text), field("Skill", skill)], effects: { taught: [skill] } };
}

const FORTUNES: ((rng: Rng) => Happening)[] = [
  (rng) => {
    const amount = rng(10) * 100;
    return { title: "Jackpot", details: [line("You came into {amount} crowns.", { amount })], effects: { crowns: amount } };
  },
  (rng) => lesson("Teacher", "A teacher took you on.", SKILLS_BY_STAT.int, rng),
  () => ({ title: "A noble's gratitude", details: [line("A noble owes you one favour.")] }),
  (rng) => lesson("Combat instructor", "You trained under a seasoned fighter.", COMBAT_SKILLS, rng),
  () => ({ title: "A witcher's gratitude", details: [line("A witcher owes you one favour.")] }),
  () => ({ title: "Friends among bandits", details: [line("They will do you one favour a month.")] }),
  (rng) => {
    const pet = pick(PETS, rng);
    const name = pet === "a wolf" ? "Tamed wolf" : "Tamed wild dog";
    return {
      title: "Tamed beast",
      details: [line("You tamed an animal."), field("Companion", pet)],
      effects: { gear: [{ name, quantity: 1 }] },
    };
  },
  () => ({ title: "A mage's gratitude", details: [line("A mage owes you one favour.")] }),
  () => ({
    title: "A priest's blessing",
    details: [line("You were given a holy symbol: +2 Charisma with people of that faith.")],
    effects: { gear: [{ name: "Holy symbol", quantity: 1 }] },
  }),
  (rng) => ({
    title: "Knighthood",
    details: [line("You were knighted: +2 reputation in that kingdom."), field("Kingdom", pick(NORTHERN_KINGDOMS, rng).name)],
    effects: { reputation: 2 },
  }),
];

const MISFORTUNES: ((rng: Rng) => Happening)[] = [
  (rng) => ({ title: "Debt", details: [line("You owe {amount} crowns.", { amount: rng(10) * 100 })] }),
  (rng) => ({ title: "Imprisonment", details: [line("You spent {amount} months in prison.", { amount: rng(10) })] }),
  (rng) => ({ title: "Addiction", details: [field("Addicted to", pick(ADDICTIONS, rng))] }),
  (rng) => ({
    title: "Loss",
    details: [line("A friend, relative or lover died."), field("How", pick(VICTIM_CAUSES, rng))],
  }),
  (rng) => ({ title: "False accusation", details: [field("Accused of", pick(ACCUSATIONS, rng))] }),
  (rng) => ({ title: "Wanted", details: [field("Hunted by", pick(WANTED_BY, rng))] }),
  (rng) => ({ title: "Betrayal", details: [line(pick(BETRAYALS, rng))] }),
  (rng) => {
    const roll = rng(10);
    const result = ACCIDENTS[roll - 1];
    const amount = result.includes("{amount}") ? rng(10) : undefined;
    return {
      title: "Accident",
      details: [line(result, { amount })],
      effects: { disfigured: roll <= 4 },
    };
  },
  (rng) => {
    const roll = rng(10);
    return { title: "Trauma", details: [line(TRAUMA[roll - 1])], effects: { hp: roll <= 3 ? -5 : 0 } };
  },
  () => ({ title: "Cursed", details: [line("You were cursed (see the rulebook, p.230).")] }),
];

function fortune(rng: Rng): Happening {
  // An even roll is good luck, an odd one bad.
  const table = rng(10) % 2 === 0 ? FORTUNES : MISFORTUNES;
  return pick(table, rng)(rng);
}

const rollGender = (rng: Rng): Gender => (rng(10) % 2 === 1 ? "male" : "female");

function ally(rng: Rng): Happening {
  const gender = rollGender(rng);
  return {
    title: "Ally",
    details: [
      field("Who", pick(ALLY_WHO, rng), { gender }),
      field("Sex", gender),
      field("How you met", pick(ALLY_MET, rng)),
      field("Closeness", pick(ALLY_CLOSENESS, rng)),
      field("Now lives in", pick(WHERE_NOW, rng)),
    ],
  };
}

function enemy(rng: Rng): Happening {
  const gender = rollGender(rng);
  return {
    title: "Enemy",
    details: [
      field("Who", pick(ENEMY_WHO, rng), { gender }),
      field("Sex", gender),
      field("Cause", pick(ENEMY_CAUSE, rng)),
      field("Wronged party", rng(10) % 2 === 0 ? "you" : "the enemy"),
      field("Power level", "{amount}", { amount: rng(10) }),
      field("The feud", pick(ENEMY_ESCALATION, rng)),
      field("Their strength", pick(ENEMY_POWER, rng)),
    ],
  };
}

function romance(rng: Rng): Happening {
  const roll = rng(10);
  if (roll === 1) return { title: "Romance", details: [line("A happy love that lasted until your next romance, if any.")] };
  if (roll <= 4) return { title: "Tragic love", details: [line(pick(ROMANCE_TRAGEDIES, rng))] };
  if (roll <= 6) return { title: "Difficult love", details: [line(pick(ROMANCE_TROUBLES, rng))] };
  return { title: "Flings", details: [line("A string of lovers and debauchery.")] };
}

export function rollLifeEvents(age: number, rng: Rng): Chapter[] {
  return Array.from({ length: Math.floor(age / 10) }, (_, index) => {
    const roll = rng(10);
    const happening = roll <= 4 ? fortune(rng) : roll <= 7 ? (rng(10) % 2 === 0 ? ally(rng) : enemy(rng)) : romance(rng);
    return {
      event: { decade: (index + 1) * 10, title: happening.title, details: happening.details },
      effects: happening.effects ?? {},
    };
  });
}
