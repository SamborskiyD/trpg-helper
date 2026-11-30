import { BACKGROUNDS, COAT_COLORS, COAT_PATTERNS, DETAILS } from "./tables";
import type { MausritterSheet } from "./types";

/**
 * Art direction for Mausritter portraits: a charming, soft storybook look with natural mouse
 * proportions, clean fine linework and gentle shading, isolated on a plain background so the
 * result can be pasted straight into the character sheet's own portrait art. Wording notes from
 * testing: "realistic", "painterly" and "chalky texture" push image models toward scraggly fur, and
 * "cute"/"big glossy eyes" push them toward anime. Describes a look rather than naming an artist.
 * Keep it free of character data: that is added in front of it below.
 */
const STYLE = [
  "charming storybook illustration of a small mouse adventurer with natural mouse proportions and a gentle expression",
  "soft digital painting with clean fine linework, subtle gradients and delicate fur strokes",
  "large round ears with pale pink insides, small round shiny black eyes, small pink nose, fine whiskers, long thin pink tail, small pink hands and feet",
  "standing upright on two legs in three-quarter view, hands gripping the straps of a worn olive canvas backpack, simple tunic with a belt",
  "plain flat solid white background, no scenery, no landscape, no horizon, no shadow on the background, studio character reference sheet style",
  // Phrased positively on purpose: naming "text" or "watermark" tends to make image models draw them.
  "warm gentle lighting, full-body portrait, clean artwork that fills the whole frame",
  // The in-app generator sets this via its API request, but the prompt is also copyable for use in
  // other AI image tools, which only see this text — so the ratio has to be spelled out here too.
  "3:4 aspect ratio, vertical portrait orientation",
].join(", ");

const KNOWN_COLORS: readonly string[] = COAT_COLORS;
const KNOWN_PATTERNS: readonly string[] = COAT_PATTERNS;
const KNOWN_DETAILS: readonly string[] = Object.values(DETAILS);
const KNOWN_BACKGROUNDS: readonly string[] = BACKGROUNDS.map((b) => b.name);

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

  const fur = [pattern, color].filter(Boolean).join(" ");
  const subject = `a small cute mouse with ${fur ? `${fur} fur` : "soft fur"}`;
  const clothing = job ? `dressed as a ${job}` : null;
  const feature = detail ? `distinguishing feature: ${detail}` : null;

  return [subject, clothing, feature, STYLE].filter(Boolean).join(", ");
}
