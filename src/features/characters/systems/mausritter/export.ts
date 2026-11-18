import type { MausritterStats } from "./generate";

export type CharacterExport = {
  format: "trpg-helper.character";
  version: 1;
  character: {
    name: string;
    system: "mausritter";
    stats: MausritterStats;
  };
};

export function toCharacterExport(
  stats: MausritterStats,
  name = "Безіменне мишеня",
): CharacterExport {
  return {
    format: "trpg-helper.character",
    version: 1,
    character: {
      name,
      system: "mausritter",
      stats,
    },
  };
}
