import * as yup from "yup";
import { SYSTEM_IDS } from "./systems/meta";

export const CHARACTER_NAME_MAX = 60;

export const characterNameSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(1, "Give your character a name.")
    .max(CHARACTER_NAME_MAX, `Name must be ${CHARACTER_NAME_MAX} characters or fewer.`)
    .required("Give your character a name."),
});

/** Envelope for saving; the `sheet` is validated by the chosen system's own schema. */
export const saveCharacterSchema = yup.object({
  system: yup.string().oneOf([...SYSTEM_IDS]).required(),
  name: characterNameSchema.fields.name,
  sheet: yup.mixed().required(),
});

export const characterIdSchema = yup.string().uuid().required();
