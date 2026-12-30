/** A witcher's training, and then every decade spent on the Path (rulebook p.238-245). */
import { ACCUSATIONS, ADDICTIONS, ALLY_MET, ALLY_WHO } from "./data/events";
import { DECOCTIONS, ELIXIRS, OILS } from "./data/equipment";
import { NORTHERN_KINGDOMS } from "./data/origins";
import { SKILLS_BY_STAT } from "./data/skills";
import {
  ALLY_DEATHS,
  DANGER_EVENTS,
  EARLY_TRAINING,
  ENEMY_DEATHS,
  HUNT_ENDINGS,
  HUNT_PLACES,
  HUNT_TWISTS,
  KEY_EVENTS,
  LOSSES,
  MONSTER_CLASSES,
  RISKS,
  RUIN_FINDS,
  SCHOOLS,
  SITUATIONS,
  SITUATION_ROLLS,
  SURPRISE_GIFTS,
  TRAINING_STARTS,
  TRAINING_START_ROLLS,
  TRIALS,
  WITCHER_BETRAYALS,
  WITCHER_CLOSENESS,
  WITCHER_ENEMY,
  WOUNDS,
  type Change,
  type Risk,
} from "./data/witcher-path";
import { clamp, pick, type Rng } from "./dice";
import { combine, type Background, type Chapter, type Effects } from "./effects";
import { lesson } from "./life-events";
import type { Detail, Formula, Gender } from "./types";

type Happening = { title: string; details: Detail[]; effects?: Partial<Effects> };

const line = (value: string, extra: Omit<Detail, "values"> = {}): Detail => ({ values: [value], ...extra });
const field = (label: string, value: string, extra: Omit<Detail, "values" | "label"> = {}): Detail => ({
  label,
  values: [value],
  ...extra,
});

const effectsOf = (change: Change): Partial<Effects> => ({
  stats: change.stats,
  skills: change.skills,
  vigor: change.vigor,
  hp: change.hp,
  sta: change.sta,
});

export function rollTraining(rng: Rng): Background {
  const start = TRAINING_STARTS[TRAINING_START_ROLLS[rng(10) - 1]];
  const school = pick(SCHOOLS, rng);
  const training = pick(EARLY_TRAINING, rng);
  const trialRoll = clamp(rng(10) + start.trialModifier + (training.trialModifier ?? 0), 1, 10);
  const trial = TRIALS[trialRoll - 1];
  const keyEvent = pick(KEY_EVENTS, rng);
  const situation = SITUATIONS[SITUATION_ROLLS[rng(10) - 1]];

  const chapter = (label: string, entry: { title: string; text: string }): Detail => ({
    label,
    values: [entry.title, entry.text],
  });

  return {
    details: [
      chapter("Taken as a child", start),
      { label: "School", values: [school.name, school.perk] },
      chapter("Early training", training),
      chapter("The trials", trial),
      chapter("Defining moment", keyEvent),
      chapter("Current situation", situation),
    ],
    effects: combine([{ vigor: school.vigor }, effectsOf(training), effectsOf(trial)]),
  };
}

function surprise(rng: Rng): Happening {
  const gift = pick(SURPRISE_GIFTS, rng);
  const amount = gift.includes("{amount}") ? rng(6) * 10 : undefined;
  return { title: "Law of Surprise", details: [line("You claimed it, and received:"), line(gift, { amount })] };
}

function formula(rng: Rng): Happening {
  const kinds: [Formula["kind"], string[]][] = [
    ["Elixir", ELIXIRS],
    ["Oil", OILS],
    ["Decoction", DECOCTIONS],
  ];
  const [kind, names] = pick(kinds, rng);
  const name = pick(names, rng);
  return {
    title: "Witcher secrets",
    details: [line("Another witcher taught you a lost formula."), field("Formula", name)],
    effects: { formulae: [{ kind, name }] },
  };
}

const BENEFITS: ((rng: Rng) => Happening)[] = [
  surprise,
  (rng) => {
    const roll = rng(10);
    const length = roll <= 6 ? "It lasted a couple of weeks." : roll <= 8 ? "It lasted a couple of months." : "It is still going, with ups and downs.";
    return { title: "Romance", details: [line("Someone who didn't mind your mutations."), line(length)] };
  },
  (rng) => {
    const amount = rng(10) * 100;
    return { title: "Windfall", details: [line("You came into {amount} crowns.", { amount })], effects: { crowns: amount } };
  },
  () => ({ title: "A noble's debt", details: [line("A noble owes you one favour.")] }),
  formula,
  (rng) => ({
    title: "Knighted for valour",
    details: [line("+1 reputation in one kingdom."), field("Kingdom", pick(NORTHERN_KINGDOMS, rng).name)],
    effects: { reputation: 1 },
  }),
  () => ({ title: "Friends among bandits", details: [line("They will do you one favour a month.")] }),
  (rng) => {
    const find = pick(RUIN_FINDS, rng);
    return {
      title: "Ruins explored",
      details: [line("Among the ruins you found:"), line(find)],
      effects: { gear: [{ name: find, quantity: 1 }] },
    };
  },
  () => ({ title: "A mage's debt", details: [line("A mage owes you one favour.")] }),
  (rng) => lesson("Found a teacher", "You learned from a mentor for many weeks.", SKILLS_BY_STAT.int, rng),
];

function ally(rng: Rng): Happening {
  const gender: Gender = rng(10) <= 5 ? "male" : "female";
  const details = [
    field("Who", pick(ALLY_WHO, rng), { gender }),
    field("Sex", gender),
    field("How you met", pick(ALLY_MET, rng)),
    field("Closeness", pick(WITCHER_CLOSENESS, rng)),
  ];
  // Witchers usually outlive their friends.
  if (rng(100) > 30) return { title: "Ally", details: [...details, field("Status", "alive", { gender })] };
  return {
    title: "Ally",
    details: [
      ...details,
      field("Status", "died {amount} decades later", { amount: rng(10) }),
      field("How", pick(ALLY_DEATHS, rng)),
    ],
  };
}

function hunt(rng: Rng): Happening {
  const details = [
    field("Quarry", pick(MONSTER_CLASSES, rng)),
    field("Where", pick(HUNT_PLACES, rng)),
    field("Outcome", pick(HUNT_ENDINGS, rng)),
  ];
  const twist = rng(10) <= 4 ? [field("Twist", pick(HUNT_TWISTS, rng))] : [];
  // Whatever happened, the witcher now knows that kind of monster well (p.244).
  const lore = line("You know one monster of this class inside out: +2 to Witcher Training about its kin.");
  return { title: "Memorable hunt", details: [...details, ...twist, lore] };
}

function dangerEvent(rng: Rng): Happening {
  const roll = rng(10);
  const event = DANGER_EVENTS[roll - 1];
  const amount = roll === 1 ? rng(10) * 100 : roll === 4 ? rng(10) : undefined;
  if (roll === 3) return { title: event.title, details: [line(event.text), field("Addicted to", pick(ADDICTIONS, rng))] };
  if (event.detail === "accusation") return { title: event.title, details: [line(event.text), field("Accused of", pick(ACCUSATIONS, rng))] };
  if (event.detail === "betrayal") return { title: event.title, details: [line(event.text), line(pick(WITCHER_BETRAYALS, rng))] };
  if (event.detail === "loss") return { title: event.title, details: [line(event.text), field("How", pick(LOSSES, rng))] };
  return { title: event.title, details: [line(event.text, { amount })] };
}

function wound(rng: Rng): Happening {
  const injury = pick(WOUNDS, rng);
  return { title: injury.title, details: [line(injury.text)], effects: effectsOf(injury) };
}

function enemy(rng: Rng): Happening {
  // Each column of the table is its own roll; two results share every row.
  const column = <T>(list: readonly T[]): T => list[Math.ceil(rng(10) / 2) - 1];
  const gender: Gender = column(WITCHER_ENEMY.gender);
  const details = [
    field("Who", column(WITCHER_ENEMY.who), { gender }),
    field("Sex", gender),
    field("Cause", column(WITCHER_ENEMY.cause)),
    field("Their strength", column(WITCHER_ENEMY.power)),
    field("The feud", column(WITCHER_ENEMY.escalation)),
  ];
  if (rng(100) > 30) return { title: "Enemy", details };
  return {
    title: "Enemy",
    details: [
      ...details,
      field("Status", "died {amount} decades later", { amount: rng(10) }),
      field("How", pick(ENEMY_DEATHS, rng)),
    ],
  };
}

function danger(rng: Rng): Happening {
  const roll = rng(10);
  return roll <= 3 ? dangerEvent(rng) : roll <= 6 ? wound(rng) : enemy(rng);
}

const QUIET: Happening = { title: "A quiet decade", details: [line("Nothing out of the ordinary on the Path.")] };

/** One decade: maybe something goes wrong, then maybe something worth remembering happens. */
function decadeHappenings(risk: Risk, rng: Rng): Happening[] {
  const trouble = rng(100) <= risk.danger ? [danger(rng)] : [];
  const outcome = risk.outcomes[rng(10) - 1];
  const reward =
    outcome === "Benefit" ? [pick(BENEFITS, rng)(rng)] : outcome === "Ally" ? [ally(rng)] : outcome === "Hunt" ? [hunt(rng)] : [];
  const all = [...trouble, ...reward];
  return all.length > 0 ? all : [QUIET];
}

export function rollYearsOnThePath(age: number, rng: Rng): Chapter[] {
  // Witchers leave their keep between 20 and 29.
  const start = 19 + rng(10);
  const decades = Math.floor((age - start) / 10);

  return Array.from({ length: decades }, (_, index) => {
    const decade = Math.floor((start + (index + 1) * 10) / 10) * 10;
    const risk = pick(RISKS, rng);
    return decadeHappenings(risk, rng).map((happening, position) => ({
      event: {
        decade,
        title: happening.title,
        // Said once per decade, on its first entry.
        details: position === 0 ? [field("Risk taken", risk.name), ...happening.details] : happening.details,
      },
      effects: happening.effects ?? {},
    }));
  }).flat();
}
