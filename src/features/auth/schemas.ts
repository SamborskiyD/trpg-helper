import * as yup from "yup";

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72; // bcrypt limit used by Supabase
export const NAME_MAX_LENGTH = 60;

const email = yup
  .string()
  .trim()
  .max(254, "Email is too long.")
  .email("Enter a valid email address.")
  .required("Enter your email.");

const newPassword = yup
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(PASSWORD_MAX_LENGTH, `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`)
  .required("Enter a password.");

const confirmPassword = yup
  .string()
  .oneOf([yup.ref("password")], "Passwords do not match.")
  .required("Confirm your password.");

export const displayName = yup
  .string()
  .trim()
  .min(1, "Enter a name.")
  .max(NAME_MAX_LENGTH, `Name must be ${NAME_MAX_LENGTH} characters or fewer.`)
  .required("Enter a name.");

export const loginSchema = yup.object({
  email,
  password: yup.string().required("Enter your password."),
  next: yup.string().default("/profile"),
});

export const signupSchema = yup.object({
  name: displayName,
  email,
  password: newPassword,
  confirmPassword,
});
