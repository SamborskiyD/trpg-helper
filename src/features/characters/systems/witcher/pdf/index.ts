import "server-only";

import { PDFDocument } from "pdf-lib";
import type { Locale } from "@/i18n/config";
import { translatorFor } from "@/i18n/translator";
import { embedSheetFont } from "../../pdf-fonts";
import { needsUnicodeFont } from "../../pdf-text";
import { localizeWitcher } from "../localize";
import type { WitcherSheet } from "../types";
import type { PdfContext } from "./context";
import { drawFrontPage } from "./front-page";
import { drawGearPage } from "./gear-page";
import { createKit } from "./kit";
import { drawMagicPage } from "./magic-page";
import { drawStoryPages } from "./story-pages";

/**
 * The four-page Witcher character sheet (rulebook p.326-329), drawn here rather than filled into a
 * scan, so it prints in either language and stays editable.
 */
export async function buildWitcherCharacterSheetPdf(
  sheet: WitcherSheet,
  name: string,
  locale: Locale,
): Promise<Uint8Array> {
  const t = translatorFor(locale);
  const view = localizeWitcher(sheet, locale);
  const context: PdfContext = { sheet, view, name: name || t("pdf.unnamedCharacter"), t };
  // The labels of a translated sheet need the Unicode fonts as much as its values do.
  const unicode = needsUnicodeFont(context.name + JSON.stringify(view) + t("sheet.name"));

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(context.name);
  const regular = await embedSheetFont(pdfDoc, "helveticaRegular", unicode);
  const bold = await embedSheetFont(pdfDoc, "helveticaBold", unicode);
  const kit = createKit(pdfDoc, regular, bold);

  drawFrontPage(kit, context);
  drawGearPage(kit, context);
  drawMagicPage(kit, context);
  drawStoryPages(kit, context);

  pdfDoc.getForm().updateFieldAppearances(regular);
  return pdfDoc.save();
}
