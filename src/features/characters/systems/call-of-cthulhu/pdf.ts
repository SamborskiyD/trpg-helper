import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, type PDFForm } from "pdf-lib";
import { financesForCreditRating } from "./finances";
import { baseChanceFor } from "./skills";
import { safeText } from "../pdf-text";
import type { CallOfCthulhuSheet } from "./types";

const TEMPLATE_PATH = path.join(
  process.cwd(),
  "src/features/characters/systems/call-of-cthulhu/assets/character-sheet-template.pdf",
);

/** Skills with their own printed box on the sheet, keyed by the name the generator stores. */
const FIXED_SKILL_FIELDS: Record<string, string> = {
  Accounting: "skill_accounting",
  Anthropology: "skill_anthropology",
  Appraise: "skill_appraise",
  Archaeology: "skill_archaeology",
  Charm: "skill_charm",
  Climb: "skill_climb",
  "Credit Rating": "skill_credit_rating",
  "Cthulhu Mythos": "skill_cthulhu_mythos",
  Disguise: "skill_disguise",
  Dodge: "skill_dodge",
  "Drive Auto": "skill_drive_auto",
  "Electrical Repair": "skill_electrical_repair",
  "Fast Talk": "skill_fast_talk",
  "Fighting (Brawl)": "skill_fighting_brawl",
  "Firearms (Handgun)": "skill_firearms_handgun",
  "Firearms (Rifle/Shotgun)": "skill_firearms_rifle_shotgun",
  "First Aid": "skill_first_aid",
  History: "skill_history",
  Intimidate: "skill_intimidate",
  Jump: "skill_jump",
  "Language (Own)": "skill_language_own",
  Law: "skill_law",
  "Library Use": "skill_library_use",
  Listen: "skill_listen",
  Locksmith: "skill_locksmith",
  "Mechanical Repair": "skill_mechanical_repair",
  Medicine: "skill_medicine",
  "Natural World": "skill_natural_world",
  Navigate: "skill_navigate",
  Occult: "skill_occult",
  Persuade: "skill_persuade",
  Psychoanalysis: "skill_psychoanalysis",
  Psychology: "skill_psychology",
  Ride: "skill_ride",
  "Sleight of Hand": "skill_sleight_of_hand",
  "Spot Hidden": "skill_spot_hidden",
  Stealth: "skill_stealth",
  Swim: "skill_swim",
  Throw: "skill_throw",
  Track: "skill_track",
};

type Slot = { value: string; name: string };

const numbered = (prefix: string, count: number): Slot[] =>
  Array.from({ length: count }, (_, i) => ({ value: `${prefix}_${i + 1}`, name: `${prefix}_${i + 1}_name` }));

/** Specialized skills share a few write-in boxes, each with a name line next to its value. */
const FAMILY_SLOTS: Record<string, Slot[]> = {
  "Art/Craft": numbered("skill_art_craft", 2),
  Fighting: numbered("skill_fighting", 2),
  Firearms: numbered("skill_firearms", 1),
  "Language (Other)": numbered("skill_language_other", 3),
  Pilot: [{ value: "skill_pilot", name: "skill_pilot_name" }],
  Science: numbered("skill_science", 3),
  Survival: [{ value: "skill_survival", name: "skill_survival_name" }],
};

/** Anything else (Animal Handling, Computer Use, ...) goes in the sheet's four custom lines. */
const CUSTOM_SLOTS = numbered("skill_custom", 4);

const CHARACTERISTICS = ["str", "con", "dex", "int", "siz", "pow", "app", "edu"] as const;

/** Slot assignment: which printed box shows which stored skill, and under what label. */
function placeSkills(skills: CallOfCthulhuSheet["skills"]): Array<{ slot: Slot | { value: string; name?: undefined }; label: string | null; value: number }> {
  const placed: ReturnType<typeof placeSkills> = [];
  const used = new Set<string>();

  const take = (slots: Slot[]) => slots.find((slot) => !used.has(slot.value));

  for (const [skillName, value] of Object.entries(skills)) {
    const fixed = FIXED_SKILL_FIELDS[skillName];
    if (fixed) {
      placed.push({ slot: { value: fixed }, label: null, value });
      used.add(fixed);
      continue;
    }

    const specialized = /^(.+?) \((.+)\)$/.exec(skillName);
    // Every language but your own ("Language (Latin)", or just "Language (Other)") shares three lines.
    const isLanguage = specialized?.[1] === "Language" || skillName === "Language (Other)";
    const family = isLanguage ? "Language (Other)" : specialized?.[1];
    const option = isLanguage ? (specialized?.[2] === "Other" ? "" : (specialized?.[2] ?? "")) : (specialized?.[2] ?? "");

    const familySlot = family ? take(FAMILY_SLOTS[family] ?? []) : undefined;
    if (familySlot) {
      placed.push({ slot: familySlot, label: option, value });
      used.add(familySlot.value);
      continue;
    }

    const custom = take(CUSTOM_SLOTS);
    if (custom) {
      placed.push({ slot: custom, label: skillName, value });
      used.add(custom.value);
    }
  }
  return placed;
}

function fillText(form: PDFForm, field: string, value: string | number, fontSize?: number) {
  const textField = form.getTextField(field);
  if (fontSize) textField.setFontSize(fontSize);
  textField.setText(safeText(String(value)));
}

/** A value box plus its half and fifth boxes (the sheet's own script isn't run when we fill it). */
function fillRated(form: PDFForm, field: string, value: number) {
  fillText(form, field, value);
  fillText(form, `${field}_half`, Math.floor(value / 2));
  fillText(form, `${field}_fifth`, Math.floor(value / 5));
}

/**
 * Fills the standard Call of Cthulhu 7th Edition investigator sheet (an editable PDF form) with
 * this investigator and returns it, still editable so players can keep adjusting it.
 */
export async function buildCallOfCthulhuCharacterSheetPdf(sheet: CallOfCthulhuSheet, name: string): Promise<Uint8Array> {
  const templateBytes = await readFile(TEMPLATE_PATH);
  const pdfDoc = await PDFDocument.load(templateBytes);
  const form = pdfDoc.getForm();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const { characteristics, derived } = sheet;

  // Fixed sizes keep the header boxes consistent (auto-size picks a different size per box); the
  // two free-text ones shrink to fit their printed widths (125pt and 94pt).
  const fit = (text: string, boxWidth: number) => {
    let size = 12;
    while (size > 6 && font.widthOfTextAtSize(safeText(text), size) > boxWidth - 6) size -= 0.5;
    return size;
  };
  const investigatorName = name || "Unnamed investigator";
  fillText(form, "investigator_name", investigatorName, fit(investigatorName, 125));
  fillText(form, "investigator_occupation", sheet.occupation.name, fit(sheet.occupation.name, 94));
  fillText(form, "investigator_age", sheet.age, 12);
  fillText(form, "investigator_gender", sheet.gender === "male" ? "Male" : "Female", 12);

  for (const key of CHARACTERISTICS) fillRated(form, `characteristic_${key}`, characteristics[key]);

  fillText(form, "attribute_hit_point_max", derived.hp);
  fillText(form, "attribute_hit_point_current", derived.hp);
  fillText(form, "attribute_magic_points_max", derived.mp);
  fillText(form, "attribute_magic_points_current", derived.mp);
  fillText(form, "attribute_luck_starting", sheet.luck);
  fillText(form, "attribute_luck_current", sheet.luck);
  fillText(form, "attribute_sanity_starting", derived.san);
  fillText(form, "attribute_sanity_current", derived.san);
  fillText(form, "attribute_sanity_insane", Math.floor(derived.san / 5));
  fillText(form, "attribute_sanity_max", 99 - (sheet.skills["Cthulhu Mythos"] ?? 0));
  fillText(form, "attribute_move", derived.move);
  fillText(form, "attribute_build", derived.build);
  fillText(form, "attribute_damage_bonus", derived.damageBonus);

  // Every printed skill shows a number: the investigator's value, or the base chance if untouched.
  const fallback: Record<string, number> = { Dodge: Math.floor(characteristics.dex / 2), "Language (Own)": characteristics.edu };
  for (const [skillName, field] of Object.entries(FIXED_SKILL_FIELDS)) {
    const value = sheet.skills[skillName] ?? fallback[skillName] ?? baseChanceFor(skillName);
    fillRated(form, field, value);
  }
  for (const { slot, label, value } of placeSkills(sheet.skills)) {
    fillRated(form, slot.value, value);
    if (slot.name && label) fillText(form, slot.name, label, 10);
  }

  const { backstory } = sheet;
  const keyed = (key: CallOfCthulhuSheet["backstory"]["keyConnection"], text: string) =>
    backstory.keyConnection === key ? `* ${text}` : text;
  const notes: Array<[string, string]> = [
    ["background_personal_description", keyed("description", backstory.description)],
    ["background_ideology_beliefs", keyed("ideology", backstory.ideology)],
    ["background_significant_people", keyed("significantPerson", `${backstory.significantPeopleWho}: ${backstory.significantPeopleWhy}`)],
    ["background_meaningful_locations", keyed("meaningfulLocation", backstory.meaningfulLocation)],
    ["background_possessions", keyed("treasuredPossession", backstory.treasuredPossession)],
    ["background_traits", keyed("trait", backstory.trait)],
  ];
  for (const [field, text] of notes) {
    const textField = form.getTextField(field);
    textField.setFontSize(9);
    textField.setText(safeText(text));
  }

  const finances = financesForCreditRating(sheet.occupation.creditRating);
  fillText(form, "resources_spending_level", finances.spendingLevel);
  fillText(form, "resources_cash", finances.cash);
  fillText(form, "resources_assets", finances.assets);

  form.updateFieldAppearances(font);
  return pdfDoc.save();
}
