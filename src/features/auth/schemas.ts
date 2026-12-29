import * as yup from "yup";
import { msg } from "@/i18n/messages";

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72; // bcrypt limit used by Supabase
export const NAME_MAX_LENGTH = 60;

const email = yup
  .string()
  .trim()
  .max(254, msg("errors.emailTooLong"))
  .email(msg("errors.emailInvalid"))
  .required(msg("errors.emailRequired"));

const newPassword = yup
  .string()
  .min(PASSWORD_MIN_LENGTH, msg("errors.passwordMin"))
  .max(PASSWORD_MAX_LENGTH, msg("errors.passwordMax"))
  .required(msg("errors.passwordCreate"));

const confirmPassword = yup
  .string()
  .oneOf([yup.ref("password")], msg("errors.passwordMismatch"))
  .required(msg("errors.passwordConfirm"));

export const displayName = yup
  .string()
  .trim()
  .min(1, msg("errors.nameRequired"))
  .max(NAME_MAX_LENGTH, msg("errors.nameMax"))
  .required(msg("errors.nameRequired"));

export const loginSchema = yup.object({
  email,
  password: yup.string().required(msg("errors.passwordRequired")),
  next: yup.string().default("/"),
});

export const signupSchema = yup.object({
  name: displayName,
  email,
  password: newPassword,
  confirmPassword,
});
