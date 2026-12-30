/**
 * Drawing primitives for the Witcher sheet: framed boxes, labels and editable fields. Everything is
 * measured from the top left corner of the page, the way the sheet is read.
 */
import { rgb, TextAlignment, type PDFDocument, type PDFFont, type PDFPage } from "pdf-lib";
import { fitLine, textFor, wrapText } from "../../pdf-text";

export const PAGE = { width: 595.28, height: 841.89, margin: 28 } as const;
export const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;
export const BOTTOM = PAGE.height - PAGE.margin;
export const TITLE_HEIGHT = 13;

const INK = rgb(0.13, 0.1, 0.09);
export const ACCENT = rgb(0.45, 0.11, 0.14);
export const MUTED = rgb(0.4, 0.35, 0.3);
const RULE = rgb(0.65, 0.58, 0.51);
const SHADE = rgb(0.93, 0.9, 0.86);
const PAPER = rgb(1, 1, 1);

/** Height of one wrapped line relative to the font size, as pdf-lib lays out multiline fields. */
const LINE_HEIGHT = 1.4;

export type Box = { x: number; top: number; width: number; height: number };
export type Column = { title: string; width: number; center?: boolean };

type TextStyle = { size?: number; bold?: boolean; color?: ReturnType<typeof rgb>; width?: number; center?: boolean };
type FieldStyle = { size?: number; center?: boolean; multiline?: boolean };

export function lineCount(font: PDFFont, text: string, size: number, width: number): number {
  return text.split("\n").reduce((total, part) => total + Math.max(1, wrapText(font, part, size, width).length), 0);
}

export const textHeight = (lines: number, size: number) => lines * size * LINE_HEIGHT;

export function createKit(doc: PDFDocument, regular: PDFFont, bold: PDFFont) {
  const form = doc.getForm();
  // Form field names must be unique across the document.
  let fieldCount = 0;

  const onPage = (page: PDFPage) => {
    const flip = (top: number, height = 0) => PAGE.height - top - height;

    const rect = ({ x, top, width, height }: Box, fill?: ReturnType<typeof rgb>) =>
      page.drawRectangle({ x, y: flip(top, height), width, height, color: fill, borderColor: RULE, borderWidth: 0.6 });

    const rule = (x: number, top: number, width: number) =>
      page.drawLine({ start: { x, y: flip(top) }, end: { x: x + width, y: flip(top) }, color: RULE, thickness: 0.5 });

    const text = (value: string, x: number, top: number, style: TextStyle = {}) => {
      const { size = 8, color = INK, width, center } = style;
      const font = style.bold ? bold : regular;
      const fitted = width
        ? fitLine(font, value, { size, minSize: 4.5, maxWidth: width })
        : { size, text: textFor(font, value) };
      const shift = center && width ? (width - font.widthOfTextAtSize(fitted.text, fitted.size)) / 2 : 0;
      page.drawText(fitted.text, { x: x + shift, y: flip(top, fitted.size * 0.85), size: fitted.size, font, color });
    };

    /** An editable field, its text shrunk until it fits. */
    const field = (box: Box, value: string | number, style: FieldStyle = {}) => {
      const { size = 9, center = false, multiline = box.height > size * 2.4 } = style;
      const content = textFor(regular, String(value));
      const inner = box.width - 4;

      let fitted = size;
      if (multiline) {
        while (fitted > 5 && textHeight(lineCount(regular, content, fitted, inner), fitted) > box.height - 2) {
          fitted -= 0.25;
        }
      } else {
        while (fitted > 5 && regular.widthOfTextAtSize(content, fitted) > inner) fitted -= 0.25;
      }

      fieldCount += 1;
      const input = form.createTextField(`field_${fieldCount}`);
      if (multiline) input.enableMultiline();
      if (center) input.setAlignment(TextAlignment.Center);
      input.addToPage(page, {
        x: box.x,
        y: flip(box.top, box.height),
        width: box.width,
        height: box.height,
        font: regular,
        textColor: INK,
        backgroundColor: undefined,
        borderColor: undefined,
        borderWidth: 0,
      });
      input.setFontSize(fitted);
      input.setText(content);
    };

    /** A framed box with a title bar; returns the space left inside it. */
    const frame = (box: Box, title: string): Box => {
      rect(box);
      page.drawRectangle({
        x: box.x,
        y: flip(box.top, TITLE_HEIGHT),
        width: box.width,
        height: TITLE_HEIGHT,
        color: ACCENT,
      });
      text(title, box.x + 4, box.top + 3, { size: 8, bold: true, color: PAPER, width: box.width - 8 });
      return { x: box.x, top: box.top + TITLE_HEIGHT, width: box.width, height: box.height - TITLE_HEIGHT };
    };

    /** A small label followed by a field on one underlined line. */
    const labelled = (label: string, box: Box, value: string | number, labelWidth = 55) => {
      text(label, box.x + 4, box.top + box.height / 2 - 3, { size: 7, color: MUTED, width: labelWidth - 6 });
      field({ x: box.x + labelWidth, top: box.top, width: box.width - labelWidth - 2, height: box.height }, value);
      rule(box.x + labelWidth, box.top + box.height, box.width - labelWidth - 4);
    };

    /** A small caption above a centred field, in its own shaded cell. */
    const cell = (label: string, box: Box, value: string | number) => {
      rect(box);
      rect({ ...box, height: 11 }, SHADE);
      text(label, box.x + 2, box.top + 3, { size: 6.5, bold: true, width: box.width - 4, center: true });
      field({ x: box.x + 1, top: box.top + 12, width: box.width - 2, height: box.height - 13 }, value, {
        size: 12,
        center: true,
        multiline: false,
      });
    };

    /** A ruled table with `count` rows; rows beyond the data stay blank for the player. */
    const table = (
      box: Omit<Box, "height">,
      columns: Column[],
      rows: (string | number)[][],
      { count, rowHeight, size = 8 }: { count: number; rowHeight: number; size?: number },
    ) => {
      const headerHeight = 14;
      const lefts = columns.map((_, i) => box.x + columns.slice(0, i).reduce((sum, c) => sum + c.width, 0));

      rect({ ...box, height: headerHeight }, SHADE);
      columns.forEach((column, i) => {
        text(column.title, lefts[i] + 2, box.top + 4, {
          size: 6.5,
          bold: true,
          width: column.width - 4,
          center: column.center,
        });
      });

      Array.from({ length: count }, (_, row) => {
        const top = box.top + headerHeight + row * rowHeight;
        columns.forEach((column, i) => {
          rect({ x: lefts[i], top, width: column.width, height: rowHeight });
          field({ x: lefts[i] + 1, top: top + 1, width: column.width - 2, height: rowHeight - 2 }, rows[row]?.[i] ?? "", {
            size,
            center: column.center,
          });
        });
      });
    };

    return { rect, rule, text, field, frame, labelled, cell, table };
  };

  return {
    regular,
    newPage: () => onPage(doc.addPage([PAGE.width, PAGE.height])),
  };
}

export type Kit = ReturnType<typeof createKit>;
export type PageKit = ReturnType<Kit["newPage"]>;
