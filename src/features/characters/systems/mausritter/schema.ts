import * as yup from "yup";
import type { MausritterSheet } from "./types";

const text = yup.string().trim().min(1).max(80).required();
const attribute = yup.number().integer().min(2).max(12).required();
const die = yup.number().integer().min(1).max(6).required();

const background = yup.object({
  name: text,
  items: yup.array().of(text).min(1).max(2).required(),
});

/** Range checks derived from the SRD, used to validate a sheet before it is saved. */
export const mausritterSheetSchema = yup.object({
  system: yup.string().oneOf(["mausritter"]).required(),
  attributes: yup.object({ str: attribute, dex: attribute, wil: attribute }).required(),
  hp: die,
  pips: die,
  background: background.required(),
  extraBackground: background.nullable().default(null),
  weapon: yup.object({ name: text, kind: text, damage: text }).required(),
  gear: yup.array().of(text).min(2).max(3).required(),
  birthsign: yup.object({ sign: text, disposition: text }).required(),
  coat: yup.object({ color: text, pattern: text }).required(),
  detail: text,
});

/** Validates stored/untrusted JSON and returns a typed sheet, or null if it is invalid. */
export function parseMausritterSheet(value: unknown): MausritterSheet | null {
  try {
    return mausritterSheetSchema.validateSync(value, { stripUnknown: true }) as MausritterSheet;
  } catch {
    return null;
  }
}
