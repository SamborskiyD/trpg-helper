import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { StandardFonts, type PDFDocument, type PDFFont } from "pdf-lib";

// Each path is spelled out inside its own readFile call, so the build's file tracing can tell
// which files to ship with the export route. Tinos and Arimo have the same metrics as Times and
// Helvetica, so layouts hold in either.
const FACES = {
  timesRegular: {
    standard: StandardFonts.TimesRoman,
    load: () => readFile(path.join(process.cwd(), "src/features/characters/systems/fonts/Tinos-Regular.ttf")),
  },
  timesBold: {
    standard: StandardFonts.TimesRomanBold,
    load: () => readFile(path.join(process.cwd(), "src/features/characters/systems/fonts/Tinos-Bold.ttf")),
  },
  helveticaRegular: {
    standard: StandardFonts.Helvetica,
    load: () => readFile(path.join(process.cwd(), "src/features/characters/systems/fonts/Arimo-Regular.ttf")),
  },
  helveticaBold: {
    standard: StandardFonts.HelveticaBold,
    load: () => readFile(path.join(process.cwd(), "src/features/characters/systems/fonts/Arimo-Bold.ttf")),
  },
} as const;

/**
 * The standard PDF font, or - when the text needs more than Latin-1 - an embedded Unicode look-alike.
 * The whole font is embedded: pdf-lib's subsetting drops most glyphs of these two families, and
 * form fields need every letter anyway so players can keep typing.
 */
export async function embedSheetFont(
  pdfDoc: PDFDocument,
  face: keyof typeof FACES,
  unicode: boolean,
): Promise<PDFFont> {
  const { standard, load } = FACES[face];
  if (!unicode) return pdfDoc.embedFont(standard);

  pdfDoc.registerFontkit(fontkit);
  return pdfDoc.embedFont(await load());
}
