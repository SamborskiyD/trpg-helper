import * as yup from "yup";
import type { CallOfCthulhuSheet } from "./types";

const characteristic = yup.number().integer().min(0).max(199).required();
const text = yup.string().trim().min(1).max(200).required();

export const callOfCthulhuSheetSchema = yup.object({
  system: yup.string().oneOf(["call-of-cthulhu"]).required(),
  age: yup.number().integer().min(15).max(90).required(),
  gender: yup.string().oneOf(["male", "female"]).required(),
  characteristics: yup
    .object({
      str: characteristic,
      con: characteristic,
      siz: characteristic,
      dex: characteristic,
      app: characteristic,
      int: characteristic,
      pow: characteristic,
      edu: characteristic,
    })
    .required(),
  luck: yup.number().integer().min(0).max(100).required(),
  derived: yup
    .object({
      hp: yup.number().integer().min(0).max(50).required(),
      mp: yup.number().integer().min(0).max(40).required(),
      san: yup.number().integer().min(0).max(99).required(),
      damageBonus: text,
      build: yup.number().integer().min(-2).max(10).required(),
      move: yup.number().integer().min(0).max(15).required(),
    })
    .required(),
  occupation: yup.object({ name: text, creditRating: yup.number().integer().min(0).max(99).required() }).required(),
  skills: yup.lazy((value: unknown) =>
    yup
      .object(
        Object.fromEntries(
          Object.keys(value as Record<string, unknown>).map((key) => [
            key,
            yup.number().min(0).max(199).required(),
          ]),
        ),
      )
      .required(),
  ),
  backstory: yup
    .object({
      description: text,
      ideology: text,
      significantPeopleWho: text,
      significantPeopleWhy: text,
      meaningfulLocation: text,
      treasuredPossession: text,
      trait: text,
      keyConnection: yup
        .string()
        .oneOf(["description", "ideology", "significantPerson", "meaningfulLocation", "treasuredPossession", "trait"])
        .required(),
    })
    .required(),
});

/** Validates stored/untrusted JSON and returns a typed sheet, or null if it is invalid. */
export function parseCallOfCthulhuSheet(value: unknown): CallOfCthulhuSheet | null {
  try {
    return callOfCthulhuSheetSchema.validateSync(value, { stripUnknown: true }) as CallOfCthulhuSheet;
  } catch {
    return null;
  }
}
