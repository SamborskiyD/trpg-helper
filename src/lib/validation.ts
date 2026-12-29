import type { AnyObjectSchema, InferType, ValidationError } from "yup";
import type { MessageKey } from "@/i18n/messages";

/** Result every server action returns to a Formik form. Texts are message keys, not prose. */
export type ActionResult = {
  ok: boolean;
  message?: MessageKey;
  fieldErrors?: Record<string, string>;
  redirectTo?: string;
};

function toFieldErrors(error: ValidationError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const inner of error.inner) {
    if (inner.path && !(inner.path in fieldErrors)) {
      fieldErrors[inner.path] = inner.message;
    }
  }
  return fieldErrors;
}

/**
 * Validates untrusted input on the server with the same Yup schema the form
 * uses on the client. Returns cleaned values, or per-field errors.
 */
export async function validateInput<S extends AnyObjectSchema>(
  schema: S,
  input: unknown,
): Promise<{ values: InferType<S> } | { fieldErrors: Record<string, string> }> {
  try {
    const values = (await schema.validate(input, {
      abortEarly: false,
      stripUnknown: true,
    })) as InferType<S>;
    return { values };
  } catch (error) {
    if (error && typeof error === "object" && "inner" in error) {
      return { fieldErrors: toFieldErrors(error as ValidationError) };
    }
    throw error;
  }
}

/**
 * Only allow same-site relative redirects so a crafted `next` parameter
 * can never send the user to another origin.
 */
export function safeRedirectPath(value: string | null | undefined): string {
  const fallback = "/";
  // Control characters (tab/newline) are stripped by URL parsers, which can turn
  // "/<TAB>/evil.com" into "//evil.com". Reject them and backslashes outright.
  if (
    !value ||
    !value.startsWith("/") ||
    /[\u0000-\u001f\u007f]/.test(value) ||
    value.includes(String.fromCharCode(92)) // backslash
  ) {
    return fallback;
  }
  try {
    const parsed = new URL(value, "http://localhost");
    if (parsed.origin !== "http://localhost") return fallback;
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return fallback;
  }
}
