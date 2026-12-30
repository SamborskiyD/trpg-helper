/** What each race brings (p.22-24) and what social standing costs or gives (p.21). */
import type { Race } from "../types";

export const RACE_TRAITS: Record<Race, { name: string; text: string }[]> = {
  Human: [
    { name: "Trust", text: "+1 Charisma, Seduction and Persuasion with other humans." },
    { name: "Ingenuity", text: "+1 Deduction." },
    { name: "Stubbornness", text: "Reroll a failed Resist Coercion or Courage check, up to 3 times a session." },
  ],
  Elf: [
    { name: "Sense of Beauty", text: "+1 Fine Arts." },
    { name: "Born Archer", text: "+2 Archery, and drawing a bow takes no action." },
    { name: "Bond with Nature", text: "Animals are friendly to you, and you find common plant substances automatically." },
  ],
  Dwarf: [
    { name: "Tough", text: "2 points of natural armour everywhere, added to any armour." },
    { name: "Strong", text: "+1 Physique and +25 encumbrance." },
    { name: "Keen Eye", text: "+1 Business." },
  ],
  Witcher: [
    { name: "Heightened Senses", text: "No penalties in dim light, +1 Awareness, and you can track by scent." },
    { name: "Mutant Resilience", text: "Immune to disease and able to use mutagens." },
    { name: "Dulled Emotions", text: "-4 Empathy (at least 1, at most 6); no Courage checks against Intimidation." },
    { name: "Lightning Reflexes", text: "+1 REF and DEX, which may go above 10." },
  ],
};

export const STATUS_EFFECTS: Record<string, string> = {
  Equality: "No modifiers.",
  Tolerance: "-1 Seduction, Charisma, Persuasion and Leadership.",
  Hatred: "-2 Seduction, Charisma, Persuasion and Leadership.",
  Fear: "+1 Intimidation, -1 Charisma.",
};

/** Natural armour of dwarves, added at every location. */
export const DWARF_ARMOUR = 2;
