import * as yup from "yup";
import { msg, type MessageKey } from "@/i18n/messages";
import { SYSTEM_IDS } from "./systems/meta";

export const CHARACTER_NAME_MAX = 60;

export const characterNameSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(1, msg("errors.characterNameRequired"))
    .max(CHARACTER_NAME_MAX, msg("errors.characterNameMax"))
    .required(msg("errors.characterNameRequired")),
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

/** Client-side check for a picked portrait image. Returns an error message key or null. */
export function validatePortraitFile(file: File): MessageKey | null {
  if (!(PORTRAIT_FILE_TYPES as readonly string[]).includes(file.type)) {
    return "errors.imageType";
  }
  if (file.size > PORTRAIT_MAX_BYTES) {
    return "errors.imageSize";
  }
  return null;
}
