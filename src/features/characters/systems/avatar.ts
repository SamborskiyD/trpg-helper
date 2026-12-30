import { parseMausritterSheet } from "./mausritter/schema";
import { buildMausritterAvatarPrompt } from "./mausritter/avatar-prompt";
import type { SystemId } from "./meta";

/**
 * Image prompt for a stored sheet, or null if the sheet is invalid.
 * Each system supplies its own art direction; to add a system, write its prompt builder
 * (see mausritter/avatar-prompt.ts) and add a case here.
 */
export function buildAvatarPrompt(system: SystemId, sheet: unknown): string | null {
  switch (system) {
    case "mausritter": {
      const parsed = parseMausritterSheet(sheet);
      return parsed ? buildMausritterAvatarPrompt(parsed) : null;
    }
    case "kobolds-ate-my-baby":
    case "call-of-cthulhu":
    case "witcher":
      // No portrait slot on this system's sheet (see SYSTEMS[...].hasPortrait) — nothing to paint.
      return null;
  }
}
