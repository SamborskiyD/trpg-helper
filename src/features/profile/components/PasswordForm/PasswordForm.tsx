"use client";

import { Formik } from "formik";
import { Alert, Button, Form, FormikInput } from "@/components/ui";
import { PASSWORD_MIN_LENGTH } from "@/features/auth/schemas";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { updatePassword } from "../../actions";
import { changePasswordSchema } from "../../schemas";

const initialValues = { currentPassword: "", password: "", confirmPassword: "" };

export function PasswordForm() {
  return (
    <Formik
      initialValues={initialValues}
      onSubmit={async (values, helpers) => {
        const result = await updatePassword(values);
        applyActionResult(result, helpers);
        // Clear the fields after success but keep the confirmation banner.
        if (result.ok) {
          helpers.resetForm({ values: initialValues, status: { ok: true, message: result.message } });
        }
      }}
      validationSchema={changePasswordSchema}
    >
      {({ isSubmitting, status }) => {
        const banner = status as FormStatus;
        return (
          <Form>
            <FormikInput
              autoComplete="current-password"
              label="Current password"
              name="currentPassword"
              type="password"
            />
            <FormikInput
              autoComplete="new-password"
              hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
              label="New password"
              name="password"
              type="password"
            />
            <FormikInput
              autoComplete="new-password"
              label="Confirm new password"
              name="confirmPassword"
              type="password"
            />
            {banner ? <Alert tone={banner.ok ? "success" : "error"}>{banner.message}</Alert> : null}
            <Button loading={isSubmitting} type="submit">
              {isSubmitting ? "Saving…" : "Update password"}
            </Button>
          </Form>
        );
      }}
    </Formik>
  );
}
