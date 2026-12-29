import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { Locale } from "@/i18n/config";
import { translatorFor } from "@/i18n/translator";
import { embedSheetFont } from "../pdf-fonts";
import { fitLine, fitWrapped, needsUnicodeFont } from "../pdf-text";
import { localizeKobolds } from "./localize";
import type { KoboldsSheet } from "./types";

const TEMPLATE_PATH = path.join(
  process.cwd(),
  "src/features/characters/systems/kobolds-ate-my-baby/assets/character-sheet-template.pdf",
);

const PAGE_HEIGHT = 648.0;
const INK = rgb(0, 0, 0);

/**
 * The template is a single flattened illustration with no text or vector layer at all (confirmed
 * with PyMuPDF — one embedded raster image covers the whole page), so field positions below come
 * from measuring where the artwork actually leaves blank space, not from any printed coordinates.
 * Expressed as "distance down from the top of the page", matching how they were measured; `fromTop`
 * converts to pdf-lib's bottom-up coordinate space just before drawing.
 */
function fromTop(yFromTop: number): number {
  return PAGE_HEIGHT - yFromTop;
}

/** Draws left-aligned text at `size`, shrinking it (down to `minSize`) until it fits `maxWidth`. */
function drawFitted(
  page: PDFPage,
  text: string,
  x: number,
  yFromTop: number,
  size: number,
  minSize: number,
  maxWidth: number,
  font: PDFFont,
) {
  const fitted = fitLine(font, text, { size, minSize, maxWidth });
  page.drawText(fitted.text, { x, y: fromTop(yFromTop), size: fitted.size, font, color: INK });
}

/**
 * Wraps text into a box, shrinking it if needed (gear and treat text is free-ish length, these
 * boxes are not); see fitWrapped.
 */
function drawWrapped(
  page: PDFPage,
  font: PDFFont,
  text: string,
  x: number,
  topYFromTop: number,
  box: { size: number; minSize: number; maxWidth: number; lineHeight: number; maxLines: number },
) {
  if (!text) return;
  const { size, lines } = fitWrapped(font, text, box);
  const lineHeight = box.lineHeight * (size / box.size);
  lines.forEach((line, i) => {
    page.drawText(line, { x, y: fromTop(topYFromTop + i * lineHeight + size), size, font, color: INK });
  });
}

/**
 * Fills the official Kobolds Ate My Baby! character sheet with this character's data and returns
 * it as its own single-page PDF, ready to print. This system has no portrait slot on its sheet
 * (see SYSTEMS["kobolds-ate-my-baby"].hasPortrait), so unlike Mausritter's builder there's no image
 * to embed.
 */
export async function buildKoboldsCharacterSheetPdf(
  stored: KoboldsSheet,
  name: string,
  locale: Locale,
): Promise<Uint8Array> {
  const t = translatorFor(locale);
  const sheet = localizeKobolds(stored, locale);
  const unicode = needsUnicodeFont(name + JSON.stringify(sheet));
  const templateBytes = await readFile(TEMPLATE_PATH);
  const pdfDoc = await PDFDocument.load(templateBytes);
  const page = pdfDoc.getPage(0);

  const bold = await embedSheetFont(pdfDoc, "helveticaBold", unicode);
  const regular = await embedSheetFont(pdfDoc, "helveticaRegular", unicode);

  // NAME / JOB — one wide box; "JOB" is a narrow callout at its top-right corner.
  drawFitted(page, name || t("pdf.unnamedKobold"), 50, 128, 13, 8, 270, bold);
  drawFitted(page, sheet.job.name, 345, 128, 6.5, 4.5, 50, regular);

  // WRONG PAW (left of the mascot) / LEFT PAW (right of it) — narrow columns either side of the art.
  const paw = { size: 7, minSize: 5, lineHeight: 8, maxLines: 5 };
  drawWrapped(page, regular, sheet.wrongPaw, 38, 190, { ...paw, maxWidth: 68 });
  drawWrapped(page, regular, sheet.leftPaw, 330, 190, { ...paw, maxWidth: 66 });

  // FLAVOR — flavor names are always short (Bitter/Sour/Salty/Umami/Sweet/Spicy), but shrink-fit
  // for safety; the only clear spot at this height is to the right of the mascot's reaching arm.
  drawFitted(page, sheet.flavor.name, 270, 322, 11, 8, 110, bold);

  // HUMAN WORDS / TREATS — side-by-side columns in the box below FLAVOR.
  const column = { size: 7.5, minSize: 5.5, lineHeight: 8.5, maxLines: 5 };
  drawWrapped(page, regular, sheet.humanWords.join(", ") || t("pdf.noneYet"), 40, 362, { ...column, maxWidth: 165 });
  drawWrapped(page, regular, sheet.job.treat, 230, 362, { ...column, maxWidth: 155 });

  return pdfDoc.save();
}
