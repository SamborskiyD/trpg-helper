import * as yup from "yup";
import type { KoboldsSheet } from "./types";

const shortText = yup.string().trim().min(1).max(60).required();
const itemText = yup.string().trim().min(1).max(160).required();
const treatText = yup.string().trim().min(1).max(400).required();

/** Range/shape checks derived from the rulebook, used to validate a sheet before it is saved. */
export const koboldsSheetSchema = yup.object({
  system: yup.string().oneOf(["kobolds-ate-my-baby"]).required(),
  role: yup.object({ name: shortText, shines: shortText }).required(),
  flavor: yup.object({ name: shortText, advantage: shortText }).required(),
  job: yup.object({ name: shortText, treat: treatText }).required(),
  wrongPaw: itemText,
  leftPaw: itemText,
  humanWords: yup.array().of(shortText).min(0).max(6).required(),
});

/** Validates stored/untrusted JSON and returns a typed sheet, or null if it is invalid. */
export function parseKoboldsSheet(value: unknown): KoboldsSheet | null {
  try {
    return koboldsSheetSchema.validateSync(value, { stripUnknown: true }) as KoboldsSheet;
  } catch {
    return null;
  }
}
