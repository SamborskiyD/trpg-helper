import type { Race } from "../types";

/** Personal style and values (rulebook p.36), each indexed by a d10 roll. */

export const CLOTHING = [
  "Uniform",
  "Travel clothes",
  "Luxurious",
  "Tattered",
  "Practical",
  "Traditional",
  "Revealing",
  "Warm",
  "Strange",
  "Flamboyant",
];

export const PERSONALITIES = [
  "Secretive",
  "Rebellious",
  "Hot-tempered",
  "Idealistic",
  "Pensive",
  "Stern",
  "Devious",
  "Friendly",
  "Haughty",
  "Nervous",
];

export const HAIRSTYLES = [
  "Long and loose",
  "Cropped short",
  "Self-cut",
  "Braided",
  "Long and unkempt",
  "Bald",
  "Military cut",
  "Shaggy and dirty",
  "Elaborate",
  "Shaved temples",
];

export const ACCESSORIES = [
  "Trophies",
  "Rings and jewellery",
  "Trinkets",
  "Tattoos",
  "War paint",
  "Dark cloak",
  "Bright bandanas",
  "Eye patch",
  "Furs",
  "Emblems and badges",
];

export const VALUED_PEOPLE = [
  "A parent",
  "A sibling",
  "A lover",
  "A friend",
  "Yourself",
  "A pet",
  "A mentor",
  "A public figure",
  "A personal hero",
  "No one",
];

export const VALUES = [
  "Money",
  "Honour",
  "Your word",
  "Earthly pleasures",
  "Knowledge",
  "Revenge",
  "Power",
  "Love",
  "Survival",
  "Friendship",
];

export const FEELINGS_ON_PEOPLE = [
  "Everyone is a tool to be used.",
  "Our people are the best, and to hell with the rest.",
  "Outsiders can't be trusted.",
  "Let others prove themselves first.",
  "Neutral towards others.",
  "Neutral towards others.",
  "There are no bad people.",
  "Everyone deserves to die.",
  "Surrounded by self-absorbed pigs.",
  "Every life is precious.",
];

export type NamePool = { male: string[]; female: string[]; surnames: string[] };

/** Names in the spirit of the rulebook's examples (p.36). */
export const NAMES: Record<"northern" | "nilfgaard" | "skellige" | "elf" | "dwarf", NamePool> = {
  northern: {
    male: ["Olsen", "Dagrid", "Adalbert", "Jan", "Aplegatt", "Carduin", "Vernon", "Oswin", "Roderik", "Bram"],
    female: ["Agnes", "Marta", "Hanna", "Brigid", "Adela", "Mira", "Ofelia", "Ilse", "Wanda", "Klara"],
    surnames: ["of Vizima", "of Oxenfurt", "of Novigrad", "of Ellander", "of Vengerberg", "of Maribor", "of Rinde", "of Dorian"],
  },
  nilfgaard: {
    male: ["Taliesin", "Wynn", "Iorwerth", "Brynmor", "Emrys", "Rhys", "Caradoc", "Gwydion"],
    female: ["Aelwen", "Cerys", "Deryn", "Rhiannon", "Morwen", "Eira", "Seren", "Nia"],
    surnames: ["var Aster", "var Emreis", "aep Dahy", "aep Gruffyd", "var Attre", "aep Lomond", "de Wett", "van Moorlehem"],
  },
  skellige: {
    male: ["Sigurd", "Axel", "Ragnar", "Olaf", "Hakon", "Bjorn", "Torvald", "Erik"],
    female: ["Laila", "Brunhilde", "Astrid", "Freya", "Sigrid", "Helga", "Ingrid", "Yrsa"],
    surnames: ["of Ard Skellig", "of An Skellig", "of Spikeroog", "of Faroe", "of Hindarsfjall", "of Undvik"],
  },
  elf: {
    male: ["Yaevinn", "Iorveth", "Filavandrel", "Cedric", "Riordain", "Coinneach", "Ciaran", "Isengrim"],
    female: ["Aelirenn", "Shiadhal", "Enid", "Ithlinne", "Toruviel", "Lara", "Amavet", "Eithne"],
    surnames: ["aep Easnillien", "aep Ledwyn", "aen Fidhail", "aep Muir", "aen Gleanna", "aep Sivney"],
  },
  dwarf: {
    male: ["Rodolf", "Zoltan", "Yarpen", "Barclay", "Brouver", "Golan", "Rundurin", "Figgis"],
    female: ["Dagmar", "Gilda", "Hilde", "Brunna", "Marga", "Sigrun", "Tova", "Berta"],
    surnames: ["Kazmer", "Vargas", "Horvath", "Molnar", "Fekete", "Kovacs", "Balog", "Szabo"],
  },
};

/** Which names suit a character: non-humans by race, humans and witchers by homeland. */
export function namePoolFor(race: Race, homeland: string | null, region: "north" | "nilfgaard" | "elder"): NamePool {
  if (race === "Elf") return NAMES.elf;
  if (race === "Dwarf") return NAMES.dwarf;
  if (homeland === "Skellige") return NAMES.skellige;
  return region === "nilfgaard" ? NAMES.nilfgaard : NAMES.northern;
}
