"use client";

import { Formik } from "formik";
import { useTranslations } from "next-intl";
import { Alert, Button, Form, FormikInput } from "@/components/ui";
import { PASSWORD_MIN_LENGTH } from "@/features/auth/schemas";
import { useMessageText } from "@/i18n/use-message-text";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { updatePassword } from "../../actions";
import { changePasswordSchema } from "../../schemas";

const initialValues = { currentPassword: "", password: "", confirmPassword: "" };

export function PasswordForm() {
  const t = useTranslations("profile");
  const auth = useTranslations("auth");
  const messageText = useMessageText();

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
              label={t("currentPassword")}
              name="currentPassword"
              type="password"
            />
            <FormikInput
              autoComplete="new-password"
              hint={auth("passwordHint", { min: PASSWORD_MIN_LENGTH })}
              label={t("newPassword")}
              name="password"
              type="password"
            />
            <FormikInput
              autoComplete="new-password"
              label={t("confirmNewPassword")}
              name="confirmPassword"
              type="password"
            />
            {banner ? <Alert tone={banner.ok ? "success" : "error"}>{messageText(banner.message)}</Alert> : null}
            <Button loading={isSubmitting} type="submit">
              {isSubmitting ? t("saving") : t("updatePassword")}
            </Button>
          </Form>
        );
      }}
    </Formik>
  );
}
