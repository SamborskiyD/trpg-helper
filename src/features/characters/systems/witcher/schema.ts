import * as yup from "yup";
import { PROFESSION_NAMES, RACES, STAT_KEYS, type WitcherSheet } from "./types";

const name = yup.string().trim().min(1).max(80).required();
const sentence = yup.string().trim().min(1).max(300).required();
const count = (min: number, max: number) => yup.number().integer().min(min).max(max).required();
const list = <T extends yup.Schema>(item: T, max: number) => yup.array().of(item).max(max).required();

const detail = yup.object({
  label: yup.string().max(60),
  values: list(sentence, 6),
  amount: yup.number().integer().min(0).max(100000),
  gender: yup.string().oneOf(["male", "female"]),
});

const stats = yup.object(Object.fromEntries(STAT_KEYS.map((key) => [key, count(0, 20)]))).required();

const dice = yup.string().max(10).required();

/** Shape and range checks used to validate a sheet before it is saved or shown. */
export const witcherSheetSchema = yup.object({
  system: yup.string().oneOf(["witcher"]).required(),
  race: yup.string().oneOf([...RACES]).required(),
  gender: yup.string().oneOf(["male", "female"]).required(),
  age: count(15, 300),
  profession: yup.string().oneOf([...PROFESSION_NAMES]).required(),
  socialStatus: list(name, 3),
  stats,
  derived: yup
    .object({
      hp: count(0, 200),
      sta: count(0, 200),
      recovery: count(0, 30),
      stun: count(0, 10),
      run: count(0, 90),
      leap: count(0, 30),
      encumbrance: count(0, 300),
      punch: dice,
      kick: dice,
      meleeBonus: count(-10, 20),
    })
    .required(),
  vigor: count(0, 30),
  skills: yup.lazy((value: unknown) =>
    yup
      .object(
        Object.fromEntries(Object.keys((value ?? {}) as Record<string, unknown>).map((key) => [key, count(0, 20)])),
      )
      .required(),
  ),
  professionSkills: list(name, 20),
  reputation: count(0, 30),
  crowns: count(0, 100000),
  gear: list(yup.object({ name, quantity: count(1, 1000) }), 60),
  formulae: list(yup.object({ kind: yup.string().oneOf(["Elixir", "Oil", "Decoction"]).required(), name }), 30),
  signs: list(name, 10),
  spells: list(name, 20),
  invocations: list(name, 20),
  rituals: list(name, 10),
  hexes: list(name, 10),
  style: yup
    .object({
      clothing: name,
      personality: name,
      hairstyle: name,
      accessory: name,
      valuedPerson: name,
      value: name,
      feelings: sentence,
    })
    .required(),
  childhood: list(detail, 20),
  lifeEvents: list(yup.object({ decade: count(10, 300), title: name, details: list(detail, 12) }), 40),
});

/** Validates stored/untrusted JSON and returns a typed sheet, or null if it is invalid. */
export function parseWitcherSheet(value: unknown): WitcherSheet | null {
  try {
    return witcherSheetSchema.validateSync(value, { stripUnknown: true }) as WitcherSheet;
  } catch {
    return null;
  }
}
