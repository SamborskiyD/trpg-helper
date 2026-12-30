/** Weapons, armour and other gear a new character can end up with (rulebook p.72-93, 247). */

export type Weapon = {
  /** Damage types: Slashing, Piercing, Bludgeoning. */
  type: string;
  accuracy: number;
  damage: string;
  reliability: number;
  hands: number;
  /** Metres, or a multiple of BODY for thrown weapons; absent for melee. */
  range?: { metres: number } | { body: number };
  effects: string[];
  /** Tiny (pocket), Small (under a jacket), Large (under a cloak) or not concealable. */
  conceal: "T" | "S" | "L" | "-";
  enhancements: number;
  weight: number;
};

export const WEAPONS: Record<string, Weapon> = {
  Dagger: { type: "S/P", accuracy: 0, damage: "1d6+2", reliability: 10, hands: 1, effects: [], conceal: "S", enhancements: 0, weight: 0.5 },
  Stiletto: { type: "S/P", accuracy: 2, damage: "1d6", reliability: 5, hands: 1, effects: ["Unnoticeable"], conceal: "T", enhancements: 1, weight: 0.5 },
  "Brass knuckles": { type: "B", accuracy: 1, damage: "1d6", reliability: 15, hands: 1, effects: ["Unarmed"], conceal: "T", enhancements: 1, weight: 0.5 },
  Mace: { type: "B", accuracy: 0, damage: "5d6", reliability: 15, hands: 1, effects: [], conceal: "L", enhancements: 0, weight: 2 },
  "Iron long sword": { type: "S/P", accuracy: 0, damage: "2d6+2", reliability: 10, hands: 2, effects: [], conceal: "L", enhancements: 0, weight: 1.5 },
  Staff: { type: "B", accuracy: 0, damage: "1d6+2", reliability: 10, hands: 2, effects: ["Long reach", "Focus (1)"], conceal: "-", enhancements: 1, weight: 3 },
  Spear: { type: "P/B", accuracy: 0, damage: "3d6", reliability: 10, hands: 2, range: { body: 2 }, effects: ["Long reach"], conceal: "-", enhancements: 1, weight: 3.5 },
  "Battle axe": { type: "S", accuracy: 0, damage: "5d6", reliability: 15, hands: 1, effects: [], conceal: "L", enhancements: 0, weight: 2 },
  Kord: { type: "S/P", accuracy: 0, damage: "5d6", reliability: 15, hands: 1, effects: ["Bleeding (25%)"], conceal: "-", enhancements: 1, weight: 1.5 },
  "Throwing knife": { type: "P", accuracy: 0, damage: "1d6", reliability: 5, hands: 1, range: { body: 4 }, effects: [], conceal: "T", enhancements: 0, weight: 0.5 },
  "Hand crossbow": { type: "P", accuracy: 1, damage: "2d6+2", reliability: 5, hands: 1, range: { metres: 50 }, effects: ["Slow reload"], conceal: "L", enhancements: 1, weight: 0.5 },
  Crossbow: { type: "P", accuracy: 1, damage: "4d6+2", reliability: 5, hands: 2, range: { metres: 100 }, effects: ["Slow reload"], conceal: "-", enhancements: 1, weight: 3 },
  "Elven messer": { type: "S/P", accuracy: 2, damage: "3d6+4", reliability: 15, hands: 1, effects: [], conceal: "L", enhancements: 2, weight: 2 },
  "Gnomish hand crossbow": { type: "P", accuracy: 3, damage: "2d6", reliability: 10, hands: 1, range: { metres: 100 }, effects: ["Slow reload"], conceal: "S", enhancements: 1, weight: 1 },
  "Witcher's steel sword": { type: "S/P", accuracy: 0, damage: "4d6+2", reliability: 15, hands: 1, effects: ["Armour piercing", "Meteorite"], conceal: "-", enhancements: 2, weight: 2.5 },
  "Witcher's silver sword": { type: "S/P", accuracy: 0, damage: "1d6+2", reliability: 10, hands: 1, effects: ["Silver (3d6)"], conceal: "-", enhancements: 2, weight: 1.5 },
};

export const ARMOUR_LOCATIONS = ["head", "torso", "rightArm", "leftArm", "rightLeg", "leftLeg"] as const;
export type ArmourLocation = (typeof ARMOUR_LOCATIONS)[number];

export type Armour = { covers: readonly ArmourLocation[]; sp: number; ev: number; weight: number };

const HEAD = ["head"] as const;
const BODY = ["torso", "rightArm", "leftArm"] as const;
const LEGS = ["rightLeg", "leftLeg"] as const;

export const ARMOUR: Record<string, Armour> = {
  "Chain coif": { covers: HEAD, sp: 12, ev: 0, weight: 1.5 },
  Brigandine: { covers: BODY, sp: 12, ev: 1, weight: 7 },
  "Double woven gambeson": { covers: BODY, sp: 8, ev: 0, weight: 2.5 },
  "Reinforced trousers": { covers: LEGS, sp: 12, ev: 0, weight: 3.5 },
};

export const SHIELDS: Record<string, { reliability: number; weight: number }> = {
  "Steel buckler": { reliability: 6, weight: 1 },
};

/** Weight in kg of one of each other item; items the rulebook gives no weight for are absent. */
export const GEAR_WEIGHTS: Record<string, number> = {
  "Dice poker board": 0.5,
  "Gwent deck": 0.1,
  "Hand mirror": 0.5,
  "Musical instrument": 1,
  "Perfume or cologne": 0.1,
  "Belt pouch": 0.1,
  "Thigh sheath": 0.1,
  "Wrist sheath": 0.1,
  "Secret pocket": 0.1,
  Journal: 0.5,
  "Journal with a lock": 0.5,
  Satchel: 1,
  "Loaded dice": 0.1,
  "Bullseye lantern": 1,
  "Thieves' tools": 1,
  Chloroform: 0.1,
  "Clotting powder": 0.1,
  "Sterilizing fluid": 0.1,
  "Numbing herbs": 0.1,
  "Surgeon's kit": 1,
  "Writing kit": 1,
  "Hourglass (hour)": 1,
  Candle: 0.1,
  "Large tent": 8,
  "Holy symbol": 0.1,
  "Alchemy set": 3,
  "Crafting tools": 5,
  "Merchant's tools": 1.5,
  "Tinker's forge": 5,
  "Small chest": 1,
  Lock: 0.1,
  "Makeup kit": 0.5,
  Bedroll: 1.5,
  Lantern: 1,
  "Trail rations (1 day)": 1,
  "Rope (20 m)": 1.5,
  "Flint and steel": 0.1,
};

/**
 * What a traveller usually takes along (p.71), in the order a new character buys it with their
 * starting money (p.93 prices). Things already in the pack aren't bought twice.
 */
export const TRAVEL_KIT: { name: string; quantity: number; price: number }[] = [
  { name: "Dagger", quantity: 1, price: 50 },
  { name: "Satchel", quantity: 1, price: 14 },
  { name: "Bedroll", quantity: 1, price: 16 },
  { name: "Flint and steel", quantity: 1, price: 6 },
  { name: "Trail rations (1 day)", quantity: 7, price: 35 },
  { name: "Lantern", quantity: 1, price: 33 },
  { name: "Rope (20 m)", quantity: 1, price: 20 },
];

export const ELIXIRS = [
  "Black Blood",
  "Blizzard",
  "Cat",
  "Full Moon",
  "Golden Oriole",
  "Killer Whale",
  "Maribor Forest",
  "Petri's Philter",
  "Swallow",
  "Tawny Owl",
  "Thunderbolt",
  "White Honey",
];

export const OILS = [
  "Beast oil",
  "Cursed oil",
  "Draconid oil",
  "Elementa oil",
  "Hanged man's venom",
  "Hybrid oil",
  "Insectoid oil",
  "Necrophage oil",
  "Ogroid oil",
  "Relict oil",
  "Specter oil",
  "Vampire oil",
];

export const DECOCTIONS = [
  "Arachas decoction",
  "Fiend decoction",
  "Grave hag decoction",
  "Griffin decoction",
  "Katakan decoction",
  "Nekker decoction",
  "Noonwraith decoction",
  "Troll decoction",
  "Werewolf decoction",
  "Wyvern decoction",
];
