import type { StatKey } from "../types";

/** The skill list (rulebook p.49), grouped under the stat each skill is rolled with. */
export const SKILLS_BY_STAT = {
  int: [
    "Awareness",
    "Business",
    "Deduction",
    "Education",
    "Language: Common Speech",
    "Language: Elder Speech",
    "Language: Dwarven",
    "Monster Lore",
    "Social Etiquette",
    "Streetwise",
    "Tactics",
    "Teaching",
    "Wilderness Survival",
  ],
  ref: ["Brawling", "Dodge/Escape", "Melee", "Riding", "Sailing", "Small Blades", "Staff/Spear", "Swordsmanship"],
  dex: ["Archery", "Athletics", "Crossbow", "Sleight of Hand", "Stealth"],
  body: ["Physique", "Endurance"],
  emp: [
    "Charisma",
    "Deceit",
    "Fine Arts",
    "Gambling",
    "Grooming and Style",
    "Human Perception",
    "Leadership",
    "Persuasion",
    "Performance",
    "Seduction",
  ],
  cra: ["Alchemy", "Crafting", "Disguise", "First Aid", "Forgery", "Pick Lock", "Trap Crafting"],
  will: ["Courage", "Hex Weaving", "Intimidation", "Spell Casting", "Resist Magic", "Resist Coercion", "Ritual Crafting"],
} as const satisfies Partial<Record<StatKey, readonly string[]>>;

export const ALL_SKILLS: string[] = Object.values(SKILLS_BY_STAT).flat();

export const LANGUAGES = ["Language: Common Speech", "Language: Elder Speech", "Language: Dwarven"] as const;

/** Skills marked "(2)" in the rulebook: every level costs two points. */
export const DIFFICULT_SKILLS = new Set<string>([
  ...LANGUAGES,
  "Monster Lore",
  "Tactics",
  "Alchemy",
  "Trap Crafting",
  "Crafting",
  "Hex Weaving",
  "Ritual Crafting",
  "Resist Magic",
  "Spell Casting",
]);

/** What a Man at Arms may pick their five combat skills from (p.40). */
export const COMBAT_SKILLS = [
  "Athletics",
  "Melee",
  "Brawling",
  "Riding",
  "Staff/Spear",
  "Small Blades",
  "Swordsmanship",
  "Crossbow",
  "Archery",
  "Tactics",
];
