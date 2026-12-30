import "server-only";

import { generateMausritter } from "./mausritter/generate";
import { parseMausritterSheet } from "./mausritter/schema";
import { generateKobold } from "./kobolds-ate-my-baby/generate";
import { parseKoboldsSheet } from "./kobolds-ate-my-baby/schema";
import { generateCallOfCthulhu } from "./call-of-cthulhu/generate";
import { parseCallOfCthulhuSheet } from "./call-of-cthulhu/schema";
import { generateWitcher } from "./witcher/generate";
import { parseWitcherSheet } from "./witcher/schema";
import type { SystemId } from "./meta";

export type GeneratedCharacter = { name: string; sheet: unknown };

/** Rolls a brand-new character for the given system (server-side dice). */
export function generateForSystem(system: SystemId): GeneratedCharacter {
  switch (system) {
    case "mausritter":
      return generateMausritter();
    case "kobolds-ate-my-baby":
      return generateKobold();
    case "call-of-cthulhu":
      return generateCallOfCthulhu();
    case "witcher":
      return generateWitcher();
  }
}

/** Validates an untrusted sheet against the system's schema; returns the cleaned value or null. */
export function validateSheet(system: SystemId, sheet: unknown): unknown | null {
  switch (system) {
    case "mausritter":
      return parseMausritterSheet(sheet);
    case "kobolds-ate-my-baby":
      return parseKoboldsSheet(sheet);
    case "call-of-cthulhu":
      return parseCallOfCthulhuSheet(sheet);
    case "witcher":
      return parseWitcherSheet(sheet);
  }
}
