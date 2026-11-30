import { parseMausritterSheet } from "./mausritter/schema";
import { parseKoboldsSheet } from "./kobolds-ate-my-baby/schema";
import type { SystemId } from "./meta";

export type CharacterSummary = {
  subtitle: string;
  stats: { label: string; value: number | string }[];
};

/** Short card summary of a stored sheet. Returns null if the stored JSON is not valid. */
export function summarizeSheet(system: SystemId, sheet: unknown): CharacterSummary | null {
  switch (system) {
    case "mausritter": {
      const s = parseMausritterSheet(sheet);
      if (!s) return null;
      return {
        subtitle: s.background.name,
        stats: [
          { label: "STR", value: s.attributes.str },
          { label: "DEX", value: s.attributes.dex },
          { label: "WIL", value: s.attributes.wil },
          { label: "HP", value: s.hp },
        ],
      };
    }
    case "kobolds-ate-my-baby": {
      const s = parseKoboldsSheet(sheet);
      if (!s) return null;
      return {
        subtitle: s.job.name,
        stats: [
          { label: "Role", value: s.role.name },
          { label: "Flavor", value: s.flavor.name },
        ],
      };
    }
  }
}
