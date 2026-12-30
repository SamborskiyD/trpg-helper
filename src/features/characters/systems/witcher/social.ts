/** Social standing in the character's home territory (p.21). */
import type { ProfessionName, Race } from "./types";

type Group = Race | "Mage";

const EQUAL = ["Equality"];
const TOLERATED = ["Tolerance"];
const HATED = ["Hatred"];
const FEARED = ["Hatred", "Fear"];

const TERRITORIES: Record<string, Record<Group, string[]>> = {
  "The North": { Human: EQUAL, Elf: HATED, Dwarf: TOLERATED, Witcher: FEARED, Mage: FEARED },
  Nilfgaard: { Human: EQUAL, Elf: EQUAL, Dwarf: EQUAL, Witcher: FEARED, Mage: TOLERATED },
  Skellige: { Human: EQUAL, Elf: EQUAL, Dwarf: EQUAL, Witcher: TOLERATED, Mage: TOLERATED },
  "Dol Blathanna": { Human: HATED, Elf: EQUAL, Dwarf: EQUAL, Witcher: TOLERATED, Mage: EQUAL },
  Mahakam: { Human: TOLERATED, Elf: EQUAL, Dwarf: EQUAL, Witcher: TOLERATED, Mage: TOLERATED },
};

function territoryOf(homeland: string | null, region: "north" | "nilfgaard" | "elder"): string {
  if (homeland && Object.hasOwn(TERRITORIES, homeland)) return homeland;
  return region === "nilfgaard" ? "Nilfgaard" : "The North";
}

export function socialStatus(options: {
  race: Race;
  profession: ProfessionName;
  homeland: string | null;
  region: "north" | "nilfgaard" | "elder";
  disfigured: boolean;
}): string[] {
  const { race, profession, homeland, region, disfigured } = options;
  const group: Group = profession === "Mage" ? "Mage" : race;
  const standing = TERRITORIES[territoryOf(homeland, region)][group];
  if (!disfigured || standing.includes("Fear")) return standing;
  // A frightening face replaces plain equality and adds to anything worse.
  return standing === EQUAL ? ["Fear"] : [...standing, "Fear"];
}
