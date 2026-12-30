import "server-only";

import type { Locale } from "@/i18n/config";
import { parseMausritterSheet } from "./mausritter/schema";
import { buildMausritterCharacterSheetPdf } from "./mausritter/pdf";
import { parseCallOfCthulhuSheet } from "./call-of-cthulhu/schema";
import { buildCallOfCthulhuCharacterSheetPdf } from "./call-of-cthulhu/pdf";
import { parseKoboldsSheet } from "./kobolds-ate-my-baby/schema";
import { buildKoboldsCharacterSheetPdf } from "./kobolds-ate-my-baby/pdf";
import { parseWitcherSheet } from "./witcher/schema";
import { buildWitcherCharacterSheetPdf } from "./witcher/pdf";
import type { SystemId } from "./meta";
import { fetchPortraitPng } from "./portrait-image";

/**
 * A printable character sheet PDF for a stored sheet, or null if the system has no PDF export yet
 * or the sheet is invalid. Each system supplies its own layout; to add a system, write its PDF
 * builder (see mausritter/pdf.ts) and add a case here. `portraitUrl` (the character's public
 * portrait image, if any) is fetched and normalized once here so every system's builder can just
 * take ready-to-embed PNG bytes. Filled-in values are translated to `locale`.
 */
export async function buildCharacterPdf(
  system: SystemId,
  name: string,
  sheet: unknown,
  portraitUrl: string | null,
  locale: Locale,
): Promise<Uint8Array | null> {
  const portrait = portraitUrl ? await fetchPortraitPng(portraitUrl) : null;

  switch (system) {
    case "mausritter": {
      const parsed = parseMausritterSheet(sheet);
      return parsed ? buildMausritterCharacterSheetPdf(parsed, name, locale, portrait) : null;
    }
    case "kobolds-ate-my-baby": {
      const parsed = parseKoboldsSheet(sheet);
      return parsed ? buildKoboldsCharacterSheetPdf(parsed, name, locale) : null;
    }
    case "call-of-cthulhu": {
      const parsed = parseCallOfCthulhuSheet(sheet);
      return parsed ? buildCallOfCthulhuCharacterSheetPdf(parsed, name, locale) : null;
    }
    case "witcher": {
      const parsed = parseWitcherSheet(sheet);
      return parsed ? buildWitcherCharacterSheetPdf(parsed, name, locale) : null;
    }
  }
}
