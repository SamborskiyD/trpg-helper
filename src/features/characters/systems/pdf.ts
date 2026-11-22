import "server-only";

import { parseMausritterSheet } from "./mausritter/schema";
import { buildMausritterCharacterSheetPdf } from "./mausritter/pdf";
import type { SystemId } from "./meta";

/**
 * A printable character sheet PDF for a stored sheet, or null if the system has no PDF export yet
 * or the sheet is invalid. Each system supplies its own layout; to add a system, write its PDF
 * builder (see mausritter/pdf.ts) and add a case here.
 */
export async function buildCharacterPdf(system: SystemId, name: string, sheet: unknown): Promise<Uint8Array | null> {
  switch (system) {
    case "mausritter": {
      const parsed = parseMausritterSheet(sheet);
      return parsed ? buildMausritterCharacterSheetPdf(parsed, name) : null;
    }
  }
}
