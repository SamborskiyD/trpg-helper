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

export const PORTRAIT_MAX_BYTES = 2 * 1024 * 1024;
export const PORTRAIT_FILE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const PORTRAIT_FILE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Client-side check for a picked portrait image. Returns an error message or null. */
export function validatePortraitFile(file: File): string | null {
  if (!(PORTRAIT_FILE_TYPES as readonly string[]).includes(file.type)) {
    return "Use a JPG, PNG or WebP image.";
  }
  if (file.size > PORTRAIT_MAX_BYTES) {
    return "Image must be 2 MB or smaller.";
  }
  return null;
}
