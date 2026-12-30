import type { Item, ProfessionName, StatKey } from "../types";
import { COMBAT_SKILLS } from "./skills";

export type Profession = {
  definingSkill: { name: string; stat: StatKey };
  vigor: number;
  /** Starting money is this many crowns times 2d6 (p.71). */
  crowns: number;
  /** The package of ten skills; some professions choose part of it. */
  skills: string[];
  choose?: { count: number; from: string[] };
  /** How many languages (other than the native one) the package includes. */
  languages?: number;
  /** Highest rolls go to the first stats. */
  statPriority: StatKey[];
  gear: { pick: number; from: Item[] };
  /** Given to everyone of this profession on top of the choices. */
  extraGear?: Item[];
  /** The three branches of the skill tree (p.62-70). */
  tree: { branch: string; abilities: [string, string, string] }[];
};

const one = (name: string): Item => ({ name, quantity: 1 });
const many = (name: string, quantity: number): Item => ({ name, quantity });

export const PROFESSIONS: Record<ProfessionName, Profession> = {
  Bard: {
    definingSkill: { name: "Busking", stat: "emp" },
    vigor: 0,
    crowns: 120,
    skills: [
      "Charisma",
      "Deceit",
      "Performance",
      "Human Perception",
      "Persuasion",
      "Streetwise",
      "Fine Arts",
      "Seduction",
      "Social Etiquette",
    ],
    languages: 1,
    statPriority: ["emp", "int", "ref", "dex", "will", "spd", "body", "luck", "cra"],
    gear: {
      pick: 5,
      from: [
        one("Dice poker board"),
        one("Gwent deck"),
        one("Hand mirror"),
        one("Musical instrument"),
        one("Flask of spirits"),
        one("Dagger"),
        one("Perfume or cologne"),
        one("Belt pouch"),
        one("Thigh sheath"),
        one("Journal with a lock"),
      ],
    },
    tree: [
      { branch: "Charmer", abilities: ["Return Act", "Enthrall the Crowd", "Good Friend"] },
      { branch: "Informant", abilities: ["Go Unnoticed", "Spread a Rumor", "Pass as a Local"] },
      { branch: "Schemer", abilities: ["Guile", "Needling", "Et Tu, Brute"] },
    ],
  },
  Witcher: {
    definingSkill: { name: "Witcher Training", stat: "int" },
    vigor: 2,
    crowns: 50,
    skills: [
      "Awareness",
      "Deduction",
      "Spell Casting",
      "Alchemy",
      "Dodge/Escape",
      "Wilderness Survival",
      "Swordsmanship",
      "Athletics",
      "Stealth",
      "Riding",
    ],
    statPriority: ["ref", "dex", "body", "will", "int", "spd", "emp", "cra", "luck"],
    gear: {
      pick: 2,
      from: [
        one("Alchemy set"),
        one("Horse"),
        many("Throwing knife", 5),
        one("Hand crossbow"),
        one("Double woven gambeson"),
      ],
    },
    extraGear: [one("Witcher medallion"), one("Witcher's steel sword"), one("Witcher's silver sword")],
    tree: [
      { branch: "Spellsword", abilities: ["Meditation", "Magical Source", "Heliotrope"] },
      { branch: "Mutant", abilities: ["Iron Stomach", "Rage", "Transmutation"] },
      { branch: "Slayer", abilities: ["Parry Arrows", "Quick Strike", "Whirl"] },
    ],
  },
  "Man at Arms": {
    definingSkill: { name: "Tough as Nails", stat: "body" },
    vigor: 0,
    crowns: 150,
    skills: ["Wilderness Survival", "Courage", "Physique", "Intimidation", "Dodge/Escape"],
    choose: { count: 5, from: COMBAT_SKILLS },
    statPriority: ["ref", "body", "dex", "spd", "will", "int", "luck", "emp", "cra"],
    gear: {
      pick: 5,
      from: [
        one("Kord"),
        one("Spear"),
        one("Battle axe"),
        many("Throwing knife", 5),
        one("Satchel"),
        one("Chain coif"),
        one("Brigandine"),
        one("Reinforced trousers"),
        one("Crossbow"),
        one("Steel buckler"),
      ],
    },
    tree: [
      { branch: "Marksman", abilities: ["Extreme Range", "Twin Shot", "Pinpoint Aim"] },
      { branch: "Bounty Hunter", abilities: ["Bloodhound", "Warrior's Trap", "Tactical Advantage"] },
      { branch: "Reaver", abilities: ["Fury", "Two-Hander", "Shrug It Off"] },
    ],
  },
  Priest: {
    definingSkill: { name: "Initiate of the Gods", stat: "emp" },
    vigor: 2,
    crowns: 75,
    skills: [
      "Ritual Crafting",
      "Leadership",
      "Courage",
      "Human Perception",
      "Hex Weaving",
      "First Aid",
      "Charisma",
      "Wilderness Survival",
      "Teaching",
      "Spell Casting",
    ],
    statPriority: ["emp", "will", "int", "cra", "ref", "spd", "body", "luck", "dex"],
    gear: {
      pick: 5,
      from: [
        one("Holy symbol"),
        many("Sterilizing fluid", 5),
        one("Alchemy set"),
        one("Surgeon's kit"),
        one("Hourglass (hour)"),
        one("Dagger"),
        one("Staff"),
        many("Clotting powder", 5),
        many("Numbing herbs", 5),
        one("Ingredients worth 100 crowns"),
      ],
    },
    tree: [
      { branch: "Preacher", abilities: ["Divine Power", "Divine Authority", "Foresight"] },
      { branch: "Druid", abilities: ["One with Nature", "Signs of Nature", "Nature's Ally"] },
      { branch: "Fanatic", abilities: ["Blood Rituals", "Zeal", "Word of God"] },
    ],
  },
  Mage: {
    definingSkill: { name: "Magical Training", stat: "int" },
    vigor: 5,
    crowns: 200,
    skills: [
      "Human Perception",
      "Spell Casting",
      "Hex Weaving",
      "Resist Magic",
      "Staff/Spear",
      "Education",
      "Ritual Crafting",
      "Social Etiquette",
      "Seduction",
      "Grooming and Style",
    ],
    statPriority: ["will", "int", "emp", "ref", "spd", "body", "luck", "dex", "cra"],
    gear: {
      pick: 5,
      from: [
        one("Hourglass (hour)"),
        one("Makeup kit"),
        one("Belt pouch"),
        one("Writing kit"),
        one("Hand mirror"),
        one("Dagger"),
        one("Staff"),
        one("Thigh sheath"),
        one("Journal"),
        one("Ingredients worth 100 crowns"),
      ],
    },
    tree: [
      { branch: "Politician", abilities: ["Intrigue", "Gossip", "Useful Contacts"] },
      { branch: "Scholar", abilities: ["Analysis", "Distillation", "Mutation"] },
      { branch: "Archmage", abilities: ["Strengthen the Bond", "Dimeritium Resistance", "Amplify Magic"] },
    ],
  },
  Doctor: {
    definingSkill: { name: "Healing Hands", stat: "cra" },
    vigor: 0,
    crowns: 150,
    skills: [
      "Resist Coercion",
      "Charisma",
      "Social Etiquette",
      "Courage",
      "Human Perception",
      "Wilderness Survival",
      "Business",
      "Deduction",
      "Small Blades",
      "Alchemy",
    ],
    statPriority: ["cra", "int", "will", "emp", "ref", "dex", "spd", "body", "luck"],
    gear: {
      pick: 5,
      from: [
        many("Clotting powder", 10),
        many("Sterilizing fluid", 10),
        many("Numbing herbs", 10),
        one("Surgeon's kit"),
        one("Writing kit"),
        one("Hourglass (hour)"),
        many("Candle", 10),
        one("Blanket"),
        one("Large tent"),
        one("Dagger"),
      ],
    },
    tree: [
      { branch: "Surgeon", abilities: ["Diagnosis", "Examination", "Effective Surgery"] },
      { branch: "Herbalist", abilities: ["Healer's Tent", "Makeshift Remedy", "Herbal Remedy"] },
      { branch: "Anatomist", abilities: ["Bleeding Wound", "Practical Carnage", "Crippling Wound"] },
    ],
  },
  Criminal: {
    definingSkill: { name: "Practiced Paranoia", stat: "int" },
    vigor: 0,
    crowns: 100,
    skills: [
      "Sleight of Hand",
      "Pick Lock",
      "Streetwise",
      "Forgery",
      "Deceit",
      "Stealth",
      "Intimidation",
      "Small Blades",
      "Athletics",
      "Awareness",
    ],
    statPriority: ["dex", "ref", "int", "cra", "spd", "will", "luck", "body", "emp"],
    gear: {
      pick: 5,
      from: [
        one("Loaded dice"),
        one("Bullseye lantern"),
        one("Secret pocket"),
        one("Thieves' tools"),
        one("Wrist sheath"),
        one("Stiletto"),
        one("Brass knuckles"),
        many("Throwing knife", 5),
        one("Chloroform"),
        one("Satchel"),
      ],
    },
    tree: [
      { branch: "Thief", abilities: ["Case the Joint", "Repeat Break-in", "Lie Low"] },
      { branch: "Gang Boss", abilities: ["Weak Spot", "Mark Them", "Muster"] },
      { branch: "Assassin", abilities: ["Take Aim", "Right in the Eye", "Assassin's Strike"] },
    ],
  },
  Craftsman: {
    definingSkill: { name: "Patch Job", stat: "cra" },
    vigor: 0,
    crowns: 120,
    skills: [
      "Crafting",
      "Business",
      "Athletics",
      "Endurance",
      "Physique",
      "Streetwise",
      "Fine Arts",
      "Alchemy",
      "Education",
      "Persuasion",
    ],
    statPriority: ["cra", "int", "body", "ref", "emp", "will", "dex", "spd", "luck"],
    gear: {
      pick: 5,
      from: [
        one("Tinker's forge"),
        one("Merchant's tools"),
        one("Iron long sword"),
        one("Crafting tools"),
        one("Alchemy set"),
        one("Hourglass (hour)"),
        one("Small chest"),
        one("Mace"),
        one("Components worth 50 crowns"),
        one("Lock"),
      ],
    },
    tree: [
      { branch: "Weaponsmith", abilities: ["Extensive Catalogue", "Journeyman Work", "Masterwork"] },
      { branch: "Alchemist", abilities: ["Mental Pharmacy", "Double Dose", "Adaptation"] },
      { branch: "Improviser", abilities: ["Augmentation", "Silvering", "Targeted Strike"] },
    ],
  },
  Merchant: {
    definingSkill: { name: "Well Traveled", stat: "int" },
    vigor: 0,
    crowns: 180,
    skills: [
      "Charisma",
      "Small Blades",
      "Education",
      "Streetwise",
      "Business",
      "Persuasion",
      "Human Perception",
      "Gambling",
      "Resist Coercion",
    ],
    languages: 2,
    statPriority: ["int", "emp", "will", "ref", "dex", "spd", "body", "luck", "cra"],
    gear: {
      pick: 5,
      from: [
        one("Writing kit"),
        one("Merchant's tools"),
        one("Large tent"),
        one("Journal"),
        one("Crossbow"),
        one("Dagger"),
      ],
    },
    extraGear: [one("Mule and cart with goods worth 1000 crowns")],
    tree: [
      { branch: "Middleman", abilities: ["Market", "Shady Deal", "Promise"] },
      { branch: "Man of Connections", abilities: ["Slums", "Inside Man", "Treasure Map"] },
      { branch: "Havekar", abilities: ["Good Connections", "Fence", "Warrior's Debt"] },
    ],
  },
};
