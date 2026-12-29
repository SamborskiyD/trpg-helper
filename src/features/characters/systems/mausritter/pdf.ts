import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { Locale } from "@/i18n/config";
import { translatorFor } from "@/i18n/translator";
import { localizeMausritter } from "./localize";
import type { PortraitImage } from "../portrait-image";
import { embedSheetFont } from "../pdf-fonts";
import { fitLine, fitWrapped, needsUnicodeFont, textFor } from "../pdf-text";
import type { MausritterSheet } from "./types";

const TEMPLATE_PATH = path.join(
  process.cwd(),
  "src/features/characters/systems/mausritter/assets/character-sheet-template.pdf",
);

// The template is a two-up A4-landscape page (841.89 x 595.28pt); we only fill and keep the
// left-hand copy, cropped to its own half-width page.
const PAGE_HEIGHT = 595.276;
const LEFT_HALF_WIDTH = 420.945;

const INK = rgb(35 / 255, 31 / 255, 32 / 255);

/**
 * All coordinates below were measured directly from the template PDF with PyMuPDF
 * (word/line bounding boxes), not estimated from a screenshot. They are expressed as
 * "distance down from the top of the page", matching how they were measured; `fromTop`
 * converts to pdf-lib's bottom-up coordinate space just before drawing.
 */
function fromTop(yFromTop: number): number {
  return PAGE_HEIGHT - yFromTop;
}

function drawText(page: PDFPage, text: string, x: number, yFromTop: number, size: number, font: PDFFont) {
  page.drawText(textFor(font, text), { x, y: fromTop(yFromTop), size, font, color: INK });
}

/**
 * Draws left-aligned text at `size`, shrinking it (down to `minSize`) until it fits `maxWidth`.
 * Used for free text (the character's name, translated values) that could otherwise run past the
 * edge of its box. If even `minSize` is too big it is also truncated with "...", so the drawn text
 * never overflows into the next box, however long the original is.
 */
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

function drawCentered(
  page: PDFPage,
  font: PDFFont,
  text: string,
  centerX: number,
  yFromTop: number,
  size: number,
) {
  const drawable = textFor(font, text);
  const width = font.widthOfTextAtSize(drawable, size);
  page.drawText(drawable, { x: centerX - width / 2, y: fromTop(yFromTop), size, font, color: INK });
}

/** Wraps text into a cell and draws it centered, line by line, starting at topY. */
function drawWrapped(
  page: PDFPage,
  font: PDFFont,
  text: string,
  cell: { x: number; topY: number },
  box: { size: number; minSize: number; maxWidth: number; lineHeight: number; maxLines: number },
) {
  if (!text) return;
  const { size, lines } = fitWrapped(font, text, box);
  const lineHeight = box.lineHeight * (size / box.size);
  lines.forEach((line, i) => {
    drawCentered(page, font, line, cell.x, cell.topY + i * lineHeight + size, size);
  });
}

// Portrait/description area: the blank space below the "Portrait/description" label (ends at
// y=91.99) and above the "Inventory" heading (starts at y=300.96), same left/right edges as the
// Name/Background box above it (x 19.6-247.8). There's no printed border to fill edge-to-edge —
// the character's portrait is meant to be pasted over the template's own decorative artwork here.
const PORTRAIT_BOX = { x: 19.6, topY: 97, width: 228.2, height: 200 };

/** Draws the portrait centered in PORTRAIT_BOX, scaled to fit without stretching it. */
async function drawPortrait(pdfDoc: PDFDocument, page: PDFPage, portrait: PortraitImage | null) {
  if (!portrait) return;

  const image = await pdfDoc.embedPng(portrait.bytes);
  const scale = Math.min(PORTRAIT_BOX.width / portrait.width, PORTRAIT_BOX.height / portrait.height);
  const width = portrait.width * scale;
  const height = portrait.height * scale;

  const x = PORTRAIT_BOX.x + (PORTRAIT_BOX.width - width) / 2;
  const topEdgeFromTop = PORTRAIT_BOX.topY + (PORTRAIT_BOX.height - height) / 2;
  page.drawImage(image, { x, y: fromTop(topEdgeFromTop + height), width, height });
}

// Equipped-slot cells: label sits at the top of a ~72pt-tall dashed box; item text goes below it.
const EQUIP_TEXT = { size: 7.5, minSize: 5.5, maxWidth: 62, lineHeight: 9, maxLines: 5 };
const EQUIP_CELLS = {
  mainPaw: { x: 56.9, topY: 352 },
  bodyTop: { x: 137.2, topY: 352 },
  offPaw: { x: 56.9, topY: 424.5 },
  bodyBottom: { x: 137.2, topY: 424.5 },
};

// Pack cells: a large printed slot number eats most of the ~72pt row; item text goes in the
// narrow strip below it, so it stays small and limited to 2 lines.
const PACK_TEXT = { size: 6, minSize: 4.5, maxWidth: 66, lineHeight: 6.5, maxLines: 2 };
const PACK_CELLS: Array<{ x: number; topY: number }> = [
  { x: 216.6, topY: 387 }, // 1 (row bottom at 402.1 — two lines need every point of headroom)
  { x: 288.4, topY: 387 }, // 2
  { x: 361.4, topY: 387 }, // 3
  { x: 216.6, topY: 460 }, // 4 (row bottom at 475.1)
  { x: 288.4, topY: 460 }, // 5
  { x: 361.4, topY: 460 }, // 6
];

/**
 * Fills the official Mausritter character sheet (the left-hand copy of the two-up template) with
 * this character's data, in the given language, and returns it as its own single-page PDF, ready
 * to print. The labels printed on the template itself stay English.
 */
export async function buildMausritterCharacterSheetPdf(
  stored: MausritterSheet,
  name: string,
  locale: Locale,
  portrait: PortraitImage | null = null,
): Promise<Uint8Array> {
  const t = translatorFor(locale);
  // Slot placement is the same as on the web sheet; only the labels are translated.
  const { sheet, inventory } = localizeMausritter(stored, locale);
  const unicode = needsUnicodeFont(name + JSON.stringify(sheet));
  const templateBytes = await readFile(TEMPLATE_PATH);
  const pdfDoc = await PDFDocument.load(templateBytes);
  const page = pdfDoc.getPage(0);

  const bold = await embedSheetFont(pdfDoc, "timesBold", unicode);
  const regular = await embedSheetFont(pdfDoc, "timesRegular", unicode);

  await drawPortrait(pdfDoc, page, portrait);

  // Name — box spans x 19.6-247.8; label ends around x=68, so the value starts a little after it.
  // Names can be up to 60 characters (see characterNameSchema), so shrink to fit rather than overflow.
  drawFitted(page, name || t("pdf.unnamedCharacter"), 80, 44, 18, 9, 247.8 - 80 - 4, bold);

  // Background — same box, second row (label ends around x=72).
  const background = sheet.extraBackground
    ? `${sheet.background.name} / ${sheet.extraBackground.name}`
    : sheet.background.name;
  drawFitted(page, background, 80, 68.5, 10, 6, 247.8 - 80 - 4, regular);

  // Birthsign / Coat / Look — box right edge is ~404, labels end around x=270-284.
  const traitWidth = 404 - 292 - 3;
  drawFitted(page, `${sheet.birthsign.sign} - ${sheet.birthsign.disposition}`, 292, 30.5, 8, 5.5, traitWidth, regular);
  drawFitted(page, `${sheet.coat.color}, ${sheet.coat.pattern.toLowerCase()}`, 292, 50, 8.5, 5.5, traitWidth, regular);
  drawFitted(page, sheet.detail, 292, 69.5, 8.5, 5.5, traitWidth, regular);

  // STR / DEX / WIL — Max and Current columns (a fresh mouse starts at full strength, so both
  // columns show the same value, matching the web sheet).
  const maxColumnX = 325.5;
  const currentColumnX = 377.8;
  const attributeRows: Array<[number, number]> = [
    [sheet.attributes.str, 162.3],
    [sheet.attributes.dex, 194.3],
    [sheet.attributes.wil, 226.3],
  ];
  for (const [value, yFromTop] of attributeRows) {
    drawCentered(page, bold, String(value), maxColumnX, yFromTop, 16);
    drawCentered(page, bold, String(value), currentColumnX, yFromTop, 16);
  }

  // HP — its own box below the attributes, same two columns.
  drawCentered(page, bold, String(sheet.hp), maxColumnX, 269.5, 16);
  drawCentered(page, bold, String(sheet.hp), currentColumnX, 269.5, 16);

  // Pips — right-aligned just before the template's printed "/ 250".
  const pipsText = String(sheet.pips);
  const pipsWidth = regular.widthOfTextAtSize(pipsText, 9);
  drawText(page, pipsText, 372 - pipsWidth, 317, 9, regular);

  // Inventory — the exact same slot-placement rules as the web sheet.
  const equip = (cell: { x: number; topY: number }, slot: { label: string; continued?: boolean } | null) => {
    if (!slot) return;
    // Words rather than the web sheet's "↳" arrow, which the standard PDF fonts can't encode.
    const label = slot.continued ? t("pdf.sameItem", { item: slot.label }) : slot.label;
    drawWrapped(page, regular, label, cell, EQUIP_TEXT);
  };
  equip(EQUIP_CELLS.mainPaw, inventory.paws[0]);
  equip(EQUIP_CELLS.bodyTop, inventory.body[0]);
  equip(EQUIP_CELLS.offPaw, inventory.paws[1]);
  equip(EQUIP_CELLS.bodyBottom, inventory.body[1]);

  inventory.pack.forEach((slot, i) => {
    if (!slot) return;
    drawWrapped(page, regular, slot.label, PACK_CELLS[i], PACK_TEXT);
  });

  if (inventory.overflow.length > 0) {
    // Rare (more items than slots): note it rather than silently dropping gear.
    const items = inventory.overflow.join(", ");
    drawFitted(page, t("pdf.alsoCarrying", { items }), 20, 492, 6.5, 4.5, LEFT_HALF_WIDTH - 40, regular);
  }

  // Keep only this page, cropped to the left-hand copy.
  const pageCount = pdfDoc.getPageCount();
  for (let i = pageCount - 1; i >= 1; i--) pdfDoc.removePage(i);
  page.setMediaBox(0, 0, LEFT_HALF_WIDTH, PAGE_HEIGHT);
  page.setCropBox(0, 0, LEFT_HALF_WIDTH, PAGE_HEIGHT);

  return pdfDoc.save();
}
