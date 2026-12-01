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
