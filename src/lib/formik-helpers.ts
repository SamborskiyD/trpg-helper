import type { FormikErrors, FormikHelpers } from "formik";
import type { MessageKey } from "@/i18n/messages";
import type { ActionResult } from "./validation";

export type FormStatus = { ok: boolean; message: MessageKey } | undefined;

/** Copies a server action's result into Formik state (field errors + banner message). */
export function applyActionResult<V>(result: ActionResult, helpers: FormikHelpers<V>): void {
  if (result.fieldErrors) {
    helpers.setErrors(result.fieldErrors as FormikErrors<V>);
  }
  const status: FormStatus = result.message
    ? { ok: result.ok, message: result.message }
    : undefined;
  helpers.setStatus(status);
}
