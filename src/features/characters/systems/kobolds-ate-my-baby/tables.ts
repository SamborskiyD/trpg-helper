/**
 * Rules data from Kobolds Ate My Baby! (polymorph™ edition), "Creating a Kobold!" chapter.
 */

/** The four ROLES are a player choice, not rolled — but the generator still has to pick one. */
export type RoleOption = { name: string; shines: string };

export const ROLES: readonly RoleOption[] = [
  { name: "The Six-Sider", shines: "FEET" },
  { name: "The Die Six", shines: "BEAT" },
  { name: "The Dee 6", shines: "EAT" },
  { name: "The Regular Die", shines: "MEAT" },
];

/** How many Death Checks every Kobold starts with, regardless of ROLE, JOB or FLAVOR. */
export const STARTING_DEATH_CHECKS = 12;

export type FlavorOption = { name: string; advantage: string };

/** Flavor Country (roll 1d6). */
export const FLAVORS: readonly FlavorOption[] = [
  { name: "Bitter", advantage: "Advantage on EAT rolls." },
  { name: "Sour", advantage: "Advantage on FEET rolls." },
  { name: "Salty", advantage: "Advantage on BEAT rolls." },
  { name: "Umami", advantage: "Advantage on MEAT rolls." },
  { name: "Sweet", advantage: "Advantage on rolls to be cute and charming." },
  { name: "Spicy", advantage: "FIRE!" },
];

/** Example Kobold names given in the book's "What's in a Name?" sidebar. */
export const KOBOLD_NAMES = [
  "Burp", "Shod", "Slod", "Vosh", "Bail", "Soux", "Reginald the 16th", "Yeet", "Coky", "Worp", "Kris",
] as const;

/**
 * The book rolls 1d6 for how many Human words a Kobold knows, but leaves the words themselves to
 * the player — there's no word table in the rules. These are our own flavor pool, not SRD content,
 * just so a generated sheet shows something concrete (same idea as Mausritter's own MOUSE_NAMES).
 */
export const HUMAN_WORD_POOL = [
  "Hello", "Please", "Refund", "Tuesday", "Avocado", "Insurance", "Receipt", "Allegedly",
  "Warranty", "Discount", "Password", "Taxes", "Sir", "Emergency", "Gluten-free", "Parking",
] as const;
