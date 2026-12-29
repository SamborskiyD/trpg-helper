import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, type PDFFont, type PDFForm } from "pdf-lib";
import type { Locale } from "@/i18n/config";
import { translatorFor } from "@/i18n/translator";
import { financesForCreditRating } from "./finances";
import { localizeCallOfCthulhu, localizeNone, localizeSkillName, localizeSpecialization } from "./localize";
import { baseChanceFor } from "./skills";
import { embedSheetFont } from "../pdf-fonts";
import { fitLine, needsUnicodeFont, textFor, wrapText } from "../pdf-text";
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
function placeSkills(skills: CallOfCthulhuSheet["skills"], locale: Locale): Array<{ slot: Slot | { value: string; name?: undefined }; label: string | null; value: number }> {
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
      placed.push({ slot: familySlot, label: localizeSpecialization(option, locale), value });
      used.add(familySlot.value);
      continue;
    }

    const custom = take(CUSTOM_SLOTS);
    if (custom) {
      placed.push({ slot: custom, label: localizeSkillName(skillName, locale), value });
      used.add(custom.value);
    }
  }
  return placed;
}

/** Writes into the form's fields with one font, which also decides what text survives. */
function formWriter(form: PDFForm, font: PDFFont) {
  const rectOf = (field: string) => form.getTextField(field).acroField.getWidgets()[0].getRectangle();

  const text = (field: string, value: string | number, fontSize?: number) => {
    const textField = form.getTextField(field);
    if (fontSize) textField.setFontSize(fontSize);
    textField.setText(textFor(font, String(value)));
  };

  return {
    text,
    /** A value box plus its half and fifth boxes (the sheet's own script isn't run when we fill it). */
    rated(field: string, value: number) {
      text(field, value);
      text(`${field}_half`, Math.floor(value / 2));
      text(`${field}_fifth`, Math.floor(value / 5));
    },
    /** A one-line entry, shrunk until it fits its box. */
    line(field: string, value: string, size: number, boxWidth = rectOf(field).width) {
      text(field, value, fitLine(font, value, { size, minSize: 6, maxWidth: boxWidth - 6 }).size);
    },
    /** A multi-line note, shrunk until it fits its box (translations tend to run longer). */
    note(field: string, value: string) {
      const { width, height } = rectOf(field);
      let size = 9;
      while (size > 6 && wrapText(font, value, size, width - 6).length * size * 1.2 > height - 2) size -= 0.5;
      text(field, value, size);
    },
  };
}

/**
 * Fills the standard Call of Cthulhu 7th Edition investigator sheet (an editable PDF form) with
 * this investigator, in the given language, and returns it, still editable so players can keep
 * adjusting it. The labels printed on the sheet itself stay English.
 */
export async function buildCallOfCthulhuCharacterSheetPdf(
  sheet: CallOfCthulhuSheet,
  name: string,
  locale: Locale,
): Promise<Uint8Array> {
  const t = translatorFor(locale);
  // Numbers and field placement come from the stored (English) sheet; words from this copy.
  const localized = localizeCallOfCthulhu(sheet, locale);
  const unicode = needsUnicodeFont(name + JSON.stringify(localized));

  const templateBytes = await readFile(TEMPLATE_PATH);
  const pdfDoc = await PDFDocument.load(templateBytes);
  const form = pdfDoc.getForm();
  const font = await embedSheetFont(pdfDoc, "helveticaRegular", unicode);
  const write = formWriter(form, font);

  const { characteristics, derived } = sheet;

  // Fixed sizes keep the header boxes consistent (auto-size picks a different size per box); the
  // two free-text ones shrink to fit their printed widths (125pt and 94pt).
  write.line("investigator_name", name || t("pdf.unnamedInvestigator"), 12, 125);
  write.line("investigator_occupation", localized.occupation.name, 12, 94);
  write.text("investigator_age", sheet.age, 12);
  write.text("investigator_gender", t(`sheet.cthulhu.${sheet.gender}`), 12);

  for (const key of CHARACTERISTICS) write.rated(`characteristic_${key}`, characteristics[key]);

  write.text("attribute_hit_point_max", derived.hp);
  write.text("attribute_hit_point_current", derived.hp);
  write.text("attribute_magic_points_max", derived.mp);
  write.text("attribute_magic_points_current", derived.mp);
  write.text("attribute_luck_starting", sheet.luck);
  write.text("attribute_luck_current", sheet.luck);
  write.text("attribute_sanity_starting", derived.san);
  write.text("attribute_sanity_current", derived.san);
  write.text("attribute_sanity_insane", Math.floor(derived.san / 5));
  write.text("attribute_sanity_max", 99 - (sheet.skills["Cthulhu Mythos"] ?? 0));
  write.text("attribute_move", derived.move);
  write.text("attribute_build", derived.build);
  write.text("attribute_damage_bonus", localized.derived.damageBonus);

  // Every printed skill shows a number: the investigator's value, or the base chance if untouched.
  const fallback: Record<string, number> = { Dodge: Math.floor(characteristics.dex / 2), "Language (Own)": characteristics.edu };
  for (const [skillName, field] of Object.entries(FIXED_SKILL_FIELDS)) {
    const value = sheet.skills[skillName] ?? fallback[skillName] ?? baseChanceFor(skillName);
    write.rated(field, value);
  }
  for (const { slot, label, value } of placeSkills(sheet.skills, locale)) {
    write.rated(slot.value, value);
    if (slot.name && label) write.line(slot.name, label, 10);
  }

  const { backstory } = localized;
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
  for (const [field, text] of notes) write.note(field, text);

  const finances = financesForCreditRating(sheet.occupation.creditRating);
  write.text("resources_spending_level", finances.spendingLevel);
  write.text("resources_cash", finances.cash);
  write.text("resources_assets", localizeNone(finances.assets, locale));

  form.updateFieldAppearances(font);
  return pdfDoc.save();
}
