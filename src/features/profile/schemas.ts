import * as yup from "yup";
import { displayName, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/features/auth/schemas";
import { msg, type MessageKey } from "@/i18n/messages";

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const AVATAR_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const displayNameSchema = yup.object({ name: displayName });

export const changePasswordSchema = yup.object({
  currentPassword: yup.string().required(msg("errors.currentPasswordRequired")),
  password: yup
    .string()
    .min(PASSWORD_MIN_LENGTH, msg("errors.passwordMin"))
    .max(PASSWORD_MAX_LENGTH, msg("errors.passwordMax"))
    .required(msg("errors.newPasswordRequired")),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], msg("errors.passwordMismatch"))
    .required(msg("errors.newPasswordConfirm")),
});

/** Client-side check for a picked avatar file. Returns an error message key or null. */
export function validateAvatarFile(file: File): MessageKey | null {
  if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) {
    return "errors.imageType";
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return "errors.imageSize";
  }
  return null;
}
