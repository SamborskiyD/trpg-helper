/**
 * Rules data from the Mausritter SRD 2.3.1 (CC BY 4.0, © 2025 Isaac Williams).
 * https://mausritter.com — "Make a mouse" tables.
 */

export type Background = {
  hp: number;
  pips: number;
  name: string;
  itemA: string;
  itemB: string;
};

/** Backgrounds, cross-referenced by starting HP (1-6) and pips (1-6). */
export const BACKGROUNDS: readonly Background[] = [
  { hp: 1, pips: 1, name: "Test subject", itemA: "Spell: Magic missile", itemB: "Lead coat (Heavy armour)" },
  { hp: 1, pips: 2, name: "Kitchen forager", itemA: "Shield & jerkin (Light armour)", itemB: "Cookpots" },
  { hp: 1, pips: 3, name: "Cage dweller", itemA: "Spell: Be understood", itemB: "Bottle of milk" },
  { hp: 1, pips: 4, name: "Hedge witch", itemA: "Spell: Heal", itemB: "Incense stick" },
  { hp: 1, pips: 5, name: "Leatherworker", itemA: "Shield & jerkin (Light armour)", itemB: "Shears" },
  { hp: 1, pips: 6, name: "Street tough", itemA: "Dagger (Light, d6)", itemB: "Flask of coffee" },
  { hp: 2, pips: 1, name: "Mendicant priest", itemA: "Spell: Restore", itemB: "Holy symbol" },
  { hp: 2, pips: 2, name: "Beetleherd", itemA: "Hireling: Loyal beetle", itemB: 'Pole, 6"' },
  { hp: 2, pips: 3, name: "Ale brewer", itemA: "Hireling: Drunken torchbearer", itemB: "Small barrel of ale" },
  { hp: 2, pips: 4, name: "Fishermouse", itemA: "Net", itemB: "Needle (Light, d6)" },
  { hp: 2, pips: 5, name: "Blacksmith", itemA: "Hammer (Medium, d6/d8)", itemB: "Metal file" },
  { hp: 2, pips: 6, name: "Wireworker", itemA: "Wire, spool", itemB: "Electric lantern" },
  { hp: 3, pips: 1, name: "Woodcutter", itemA: "Axe (Medium, d6/d8)", itemB: "Twine, roll" },
  { hp: 3, pips: 2, name: "Bat cultist", itemA: "Spell: Darkness", itemB: "Bag of bat teeth" },
  { hp: 3, pips: 3, name: "Tin miner", itemA: "Pickaxe (Medium, d6/d8)", itemB: "Lantern" },
  { hp: 3, pips: 4, name: "Trash collector", itemA: "Trashhook (Heavy, d10)", itemB: "Mirror" },
  { hp: 3, pips: 5, name: "Wall rover", itemA: "Fishhook", itemB: "Thread, spool" },
  { hp: 3, pips: 6, name: "Merchant", itemA: "Hireling: Pack rat", itemB: "20p IOU from a noblemouse" },
  { hp: 4, pips: 1, name: "Raft crew", itemA: "Hammer (Medium, d6/d8)", itemB: "Wooden spikes" },
  { hp: 4, pips: 2, name: "Worm wrangler", itemA: 'Pole, 6"', itemB: "Soap" },
  { hp: 4, pips: 3, name: "Sparrow rider", itemA: "Fishhook", itemB: "Goggles" },
  { hp: 4, pips: 4, name: "Sewer guide", itemA: "Metal file", itemB: "Thread, spool" },
  { hp: 4, pips: 5, name: "Prison guard", itemA: 'Chain, 6"', itemB: "Spear (Heavy, d10)" },
  { hp: 4, pips: 6, name: "Fungus farmer", itemA: "Dried mushroom (as rations)", itemB: "Spore mask" },
  { hp: 5, pips: 1, name: "Dam builder", itemA: "Shovel", itemB: "Wooden spikes" },
  { hp: 5, pips: 2, name: "Cartographer", itemA: "Quill & ink", itemB: "Compass" },
  { hp: 5, pips: 3, name: "Trap thief", itemA: "Block of cheese", itemB: "Glue" },
  { hp: 5, pips: 4, name: "Vagabond", itemA: "Tent", itemB: "Treasure map, dubious" },
  { hp: 5, pips: 5, name: "Grain farmer", itemA: "Spear (Heavy, d10)", itemB: "Whistle" },
  { hp: 5, pips: 6, name: "Message runner", itemA: "Bedroll", itemB: "Documents, sealed" },
  { hp: 6, pips: 1, name: "Troubadour", itemA: "Musical instrument", itemB: "Disguise kit" },
  { hp: 6, pips: 2, name: "Gambler", itemA: "Set of loaded dice", itemB: "Mirror" },
  { hp: 6, pips: 3, name: "Sap tapper", itemA: "Bucket", itemB: "Wooden spikes" },
  { hp: 6, pips: 4, name: "Bee keeper", itemA: "Jar of honey", itemB: "Net" },
  { hp: 6, pips: 5, name: "Librarian", itemA: "Scrap of obscure book", itemB: "Quill & ink" },
  { hp: 6, pips: 6, name: "Pauper noblemouse", itemA: "Felt hat", itemB: "Perfume" },
];

export const BIRTHSIGNS = [
  { sign: "Star", disposition: "Brave / Reckless" },
  { sign: "Wheel", disposition: "Industrious / Unimaginative" },
  { sign: "Acorn", disposition: "Inquisitive / Stubborn" },
  { sign: "Storm", disposition: "Generous / Wrathful" },
  { sign: "Moon", disposition: "Wise / Mysterious" },
  { sign: "Mother", disposition: "Nurturing / Worrying" },
] as const;

export const COAT_COLORS = ["Chocolate", "Black", "White", "Tan", "Grey", "Blue"] as const;
export const COAT_PATTERNS = ["Solid", "Brindle", "Patchy", "Banded", "Marbled", "Flecked"] as const;

/** Physical detail table, rolled as d66 (tens die, then ones die). */
export const DETAILS: Record<number, string> = {
  11: "Scarred body", 12: "Corpulent body", 13: "Skeletal body", 14: "Willowy body", 15: "Tiny body", 16: "Massive body",
  21: "War paint", 22: "Foreign clothes", 23: "Elegant clothes", 24: "Patched clothes", 25: "Fashionable clothes", 26: "Unwashed clothes",
  31: "Missing ear", 32: "Lumpy face", 33: "Beautiful face", 34: "Round face", 35: "Delicate face", 36: "Elongated face",
  41: "Groomed fur", 42: "Dreadlocks", 43: "Dyed fur", 44: "Shaved fur", 45: "Frizzy fur", 46: "Silky fur",
  51: "Night black eyes", 52: "Eye patch", 53: "Blood red eyes", 54: "Wise eyes", 55: "Sharp eyes", 56: "Luminous eyes",
  61: "Cropped tail", 62: "Whip-like tail", 63: "Tufted tail", 64: "Stubby tail", 65: "Prehensile tail", 66: "Curly tail",
};

export type WeaponClass = {
  kind: string;
  damage: string;
  examples: readonly string[];
  /** Ammunition item that goes with the weapon, if any. */
  ammo?: Record<string, string>;
};

/** The SRD lets the player choose a weapon; the generator picks a class and an example. */
export const WEAPON_CLASSES: readonly WeaponClass[] = [
  { kind: "Light", damage: "d6", examples: ["Needle", "Dagger", "Hatchet"] },
  { kind: "Medium", damage: "d6 / d8 two-handed", examples: ["Sword", "Axe", "Staff"] },
  { kind: "Heavy", damage: "d10", examples: ["Trashhook", "Spear", "Heavy hammer"] },
  { kind: "Light ranged", damage: "d6", examples: ["Sling", "Light crossbow"], ammo: { Sling: "Stones, pouch", "Light crossbow": "Arrows, quiver" } },
  { kind: "Heavy ranged", damage: "d8", examples: ["Bow", "Heavy crossbow"], ammo: { Bow: "Arrows, quiver", "Heavy crossbow": "Arrows, quiver" } },
];

/** The SRD has no name table; these follow the SRD's plant-and-field naming style. */
export const MOUSE_NAMES = [
  "Burdock", "Thistle", "Belladonna", "Hayseed", "Mandrake", "Marigold", "Leif", "Clover",
  "Bramble", "Fennel", "Juniper", "Nettle", "Sorrel", "Tansy", "Wren", "Yarrow",
  "Hazel", "Pippin", "Sage", "Rowan", "Poppy", "Barley", "Cress", "Dill",
  "Elderberry", "Foxglove", "Gorse", "Heather", "Ivy", "Kestrel", "Lupin", "Mallow",
  "Oatley", "Peony", "Quince", "Rue", "Sedge", "Teasel", "Vetch", "Willow",
] as const;
