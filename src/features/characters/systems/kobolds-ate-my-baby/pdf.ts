import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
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

/** Standard (non-embedded) pdf-lib fonts only encode WinAnsi text; free user text needs sanitizing. */
function safeText(text: string): string {
  return Array.from(text)
    .map((ch) => (ch.codePointAt(0)! <= 0xff ? ch : "?"))
    .join("");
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
  const safe = safeText(text);
  let fitted = size;
  while (fitted > minSize && font.widthOfTextAtSize(safe, fitted) > maxWidth) fitted -= 0.5;

  let display = safe;
  if (font.widthOfTextAtSize(display, fitted) > maxWidth) {
    while (display.length > 0 && font.widthOfTextAtSize(`${display}...`, fitted) > maxWidth) {
      display = display.slice(0, -1);
    }
    display = `${display}...`;
  }

  page.drawText(display, { x, y: fromTop(yFromTop), size: fitted, font, color: INK });
}

function wrapText(font: PDFFont, text: string, size: number, maxWidth: number): string[] {
  const words = safeText(text).split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Wraps text to maxWidth/maxLines and draws it; if it still doesn't fit in maxLines, the last line
 * is truncated with "..." rather than silently dropping the rest (same approach as the Mausritter
 * sheet's inventory cells, for the same reason: gear/treat text is free-ish length, these boxes are not).
 */
function drawWrapped(
  page: PDFPage,
  font: PDFFont,
  text: string,
  x: number,
  topYFromTop: number,
  maxWidth: number,
  size: number,
  lineHeight: number,
  maxLines: number,
) {
  if (!text) return;
  const lines = wrapText(font, text, size, maxWidth);
  const shown = lines.slice(0, maxLines);

  if (lines.length > maxLines) {
    let last = shown[maxLines - 1];
    while (last.length > 0 && font.widthOfTextAtSize(`${last}...`, size) > maxWidth) {
      last = last.slice(0, -1);
    }
    shown[maxLines - 1] = `${last}...`;
  }

  shown.forEach((line, i) => {
    page.drawText(line, { x, y: fromTop(topYFromTop + i * lineHeight + size), size, font, color: INK });
  });
}

/**
 * Fills the official Kobolds Ate My Baby! character sheet with this character's data and returns
 * it as its own single-page PDF, ready to print. This system has no portrait slot on its sheet
 * (see SYSTEMS["kobolds-ate-my-baby"].hasPortrait), so unlike Mausritter's builder there's no image
 * to embed.
 */
export async function buildKoboldsCharacterSheetPdf(sheet: KoboldsSheet, name: string): Promise<Uint8Array> {
  const templateBytes = await readFile(TEMPLATE_PATH);
  const pdfDoc = await PDFDocument.load(templateBytes);
  const page = pdfDoc.getPage(0);

  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // NAME / JOB — one wide box; "JOB" is a narrow callout at its top-right corner.
  drawFitted(page, name || "Unnamed Kobold", 50, 128, 13, 8, 270, bold);
  drawFitted(page, sheet.job.name, 345, 128, 6.5, 5, 55, regular);

  // WRONG PAW (left of the mascot) / LEFT PAW (right of it) — narrow columns either side of the art.
  drawWrapped(page, regular, sheet.wrongPaw, 38, 190, 68, 7, 8, 5);
  drawWrapped(page, regular, sheet.leftPaw, 330, 190, 66, 7, 8, 5);

  // FLAVOR — flavor names are always short (Bitter/Sour/Salty/Umami/Sweet/Spicy), but shrink-fit
  // for safety; the only clear spot at this height is to the right of the mascot's reaching arm.
  drawFitted(page, sheet.flavor.name, 270, 322, 11, 8, 110, bold);

  // HUMAN WORDS / TREATS — side-by-side columns in the box below FLAVOR.
  drawWrapped(page, regular, sheet.humanWords.join(", ") || "None yet", 40, 362, 165, 7.5, 8.5, 5);
  drawWrapped(page, regular, sheet.job.treat, 230, 362, 155, 7.5, 8.5, 5);

  return pdfDoc.save();
}
