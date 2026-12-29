import { StandardFonts, type PDFFont } from "pdf-lib";

/** Typographic characters WinAnsi (the standard PDF fonts' encoding) has no good stand-in for. */
const ASCII_STAND_INS: Record<string, string> = {
  "‘": "'",
  "’": "'",
  "“": '"',
  "”": '"',
  "–": "-",
  "—": "-",
  "…": "...",
  "™": "(tm)",
};

const STANDARD_FONT_NAMES = new Set<string>(Object.values(StandardFonts));

/**
 * pdf-lib's standard (non-embedded) fonts can only encode WinAnsi text and throw on anything else,
 * so a stray character would crash a whole export. Names and free text pass through here first:
 * common typographic marks become plain ASCII, everything else outside Latin-1 becomes "?".
 */
export function safeText(text: string): string {
  return Array.from(text)
    .map((ch) => ASCII_STAND_INS[ch] ?? (ch.codePointAt(0)! <= 0xff ? ch : "?"))
    .join("");
}

/** Whether the standard fonts would lose part of this text (e.g. anything in Cyrillic). */
export function needsUnicodeFont(text: string): boolean {
  return Array.from(text).some((ch) => ch.codePointAt(0)! > 0xff && !(ch in ASCII_STAND_INS));
}

/** The text as `font` can draw it: embedded fonts take it as is, the standard ones need safeText. */
export function textFor(font: PDFFont, text: string): string {
  return STANDARD_FONT_NAMES.has(font.name) ? safeText(text) : text;
}

export function wrapText(font: PDFFont, text: string, size: number, maxWidth: number): string[] {
  const words = textFor(font, text).split(" ");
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

function ellipsize(font: PDFFont, line: string, size: number, maxWidth: number): string {
  let kept = line;
  while (kept.length > 0 && font.widthOfTextAtSize(`${kept}...`, size) > maxWidth) {
    kept = kept.slice(0, -1);
  }
  return `${kept}...`;
}

/**
 * Wraps text into at most `maxLines` lines of `maxWidth`, shrinking it from `size` down to
 * `minSize` until it fits. What still doesn't fit is cut with "..." rather than silently dropped.
 */
export function fitWrapped(
  font: PDFFont,
  text: string,
  { size, minSize, maxWidth, maxLines }: { size: number; minSize: number; maxWidth: number; maxLines: number },
): { size: number; lines: string[] } {
  const fits = (lines: string[], at: number) =>
    lines.length <= maxLines && lines.every((line) => font.widthOfTextAtSize(line, at) <= maxWidth);

  let fitted = size;
  let lines = wrapText(font, text, fitted, maxWidth);
  while (fitted > minSize && !fits(lines, fitted)) {
    fitted = Math.max(minSize, fitted - 0.5);
    lines = wrapText(font, text, fitted, maxWidth);
  }

  const shown = lines.slice(0, maxLines).map((line, i) => {
    const cut = i === maxLines - 1 && lines.length > maxLines;
    return cut || font.widthOfTextAtSize(line, fitted) > maxWidth ? ellipsize(font, line, fitted, maxWidth) : line;
  });
  return { size: fitted, lines: shown };
}

/** Draw-ready text on one line: the largest size that fits, else the smallest one plus "...". */
export function fitLine(
  font: PDFFont,
  text: string,
  { size, minSize, maxWidth }: { size: number; minSize: number; maxWidth: number },
): { size: number; text: string } {
  const drawable = textFor(font, text);
  let fitted = size;
  while (fitted > minSize && font.widthOfTextAtSize(drawable, fitted) > maxWidth) fitted -= 0.5;

  const overflows = font.widthOfTextAtSize(drawable, fitted) > maxWidth;
  return { size: fitted, text: overflows ? ellipsize(font, drawable, fitted, maxWidth) : drawable };
}
