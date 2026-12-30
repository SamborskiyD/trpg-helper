export const STAT_KEYS = ["int", "ref", "dex", "body", "spd", "emp", "cra", "will", "luck"] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;

export const RACES = ["Human", "Elf", "Dwarf", "Witcher"] as const;
export type Race = (typeof RACES)[number];

export const PROFESSION_NAMES = [
  "Bard",
  "Witcher",
  "Man at Arms",
  "Priest",
  "Mage",
  "Doctor",
  "Criminal",
  "Craftsman",
  "Merchant",
] as const;
export type ProfessionName = (typeof PROFESSION_NAMES)[number];

export type Gender = "male" | "female";

/**
 * One rulebook statement: an optional heading and one or more values, all kept in English.
 * `amount` fills the "{amount}" placeholder; `gender` picks the grammatical form in translations.
 */
export type Detail = { label?: string; values: string[]; amount?: number; gender?: Gender };

/** Something that happened in one decade of the character's life. */
export type LifeEvent = { decade: number; title: string; details: Detail[] };

export type Derived = {
  hp: number;
  sta: number;
  recovery: number;
  stun: number;
  run: number;
  leap: number;
  encumbrance: number;
  /** Dice expressions, e.g. "1d6+2". */
  punch: string;
  kick: string;
  meleeBonus: number;
};

export type Item = { name: string; quantity: number };

export type Formula = { kind: "Elixir" | "Oil" | "Decoction"; name: string };

export type Style = {
  clothing: string;
  personality: string;
  hairstyle: string;
  accessory: string;
  valuedPerson: string;
  value: string;
  feelings: string;
};

/** Full Witcher TRPG character sheet as stored in `character_sheets.stats_json`. */
export type WitcherSheet = {
  system: "witcher";
  race: Race;
  gender: Gender;
  age: number;
  profession: ProfessionName;
  /** How people in the character's home territory treat them, e.g. ["Hatred", "Fear"]. */
  socialStatus: string[];
  stats: Stats;
  derived: Derived;
  vigor: number;
  /** Skill name -> level; only skills above 0 are listed. Includes the defining skill. */
  skills: Record<string, number>;
  /** The profession's package, which only profession points could raise. */
  professionSkills: string[];
  reputation: number;
  crowns: number;
  gear: Item[];
  formulae: Formula[];
  signs: string[];
  spells: string[];
  invocations: string[];
  rituals: string[];
  hexes: string[];
  style: Style;
  childhood: Detail[];
  lifeEvents: LifeEvent[];
};
