import { BACKGROUNDS, COAT_COLORS, COAT_PATTERNS, DETAILS, WEAPON_CLASSES } from "./tables";
import type { MausritterSheet } from "./types";

/**
 * Art direction for Mausritter portraits, written from the project's reference illustration:
 * realistic little mice in simple clothes and backpacks, painted with a soft chalky pencil texture,
 * thin dark outlines and warm saturated colours, in a sunny countryside. Describes a look rather
 * than naming an artist. Keep it free of character data: that is added in front of it below.
 */
const STYLE = [
  "storybook illustration of a small realistic mouse adventurer standing upright on its hind legs",
  "large round ears with pink insides, shiny black bead eyes, a small pink nose, fine whiskers, a long thin pink tail, bare pink paws",
  "simple handmade clothes and a small canvas backpack",
  "painterly digital illustration with a soft chalky pencil texture, thin dark outlines and warm saturated colours",
  "sunny countryside background with a rolling green hill, orange autumn trees and a blue sky with white clouds",
  // Phrased positively on purpose: naming "text" or "watermark" makes FLUX draw fake signatures.
  "full-body, clean full-bleed artwork that fills the whole frame",
].join(", ");

const KNOWN_COLORS: readonly string[] = COAT_COLORS;
const KNOWN_PATTERNS: readonly string[] = COAT_PATTERNS;
const KNOWN_DETAILS: readonly string[] = Object.values(DETAILS);
const KNOWN_BACKGROUNDS: readonly string[] = BACKGROUNDS.map((b) => b.name);
const KNOWN_WEAPONS: readonly string[] = WEAPON_CLASSES.flatMap((w) => w.examples);

/** Only values from the SRD tables reach the prompt, so stored free text can never steer the image. */
function known(value: string, allowed: readonly string[]): string | null {
  return allowed.includes(value) ? value.toLowerCase() : null;
}

/**
 * Builds the image prompt for a stored Mausritter sheet (never includes the name or any user data).
 * Character details lead, because image models weight the start of a prompt most.
 */
export function buildMausritterAvatarPrompt(sheet: MausritterSheet): string {
  const color = known(sheet.coat.color, KNOWN_COLORS);
  const pattern = known(sheet.coat.pattern, KNOWN_PATTERNS);
  const detail = known(sheet.detail, KNOWN_DETAILS);
  const job = known(sheet.background.name, KNOWN_BACKGROUNDS);
  const weapon = known(sheet.weapon.name, KNOWN_WEAPONS);

  const fur = [pattern, color].filter(Boolean).join(" ");
  const subject = `a small realistic mouse with ${fur ? `${fur} fur` : "soft fur"}`;
  const clothing = job ? `dressed as a ${job}` : null;
  const holding = weapon ? `holding a ${weapon}` : null;
  const feature = detail ? `distinguishing feature: ${detail}` : null;

  return [subject, clothing, holding, feature, STYLE].filter(Boolean).join(", ");
}
