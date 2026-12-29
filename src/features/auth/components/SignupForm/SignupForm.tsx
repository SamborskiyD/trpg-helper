"use client";

import { Formik } from "formik";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Alert, Button, Form, FormikInput } from "@/components/ui";
import { useMessageText } from "@/i18n/use-message-text";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { signUpWithPassword } from "../../actions";
import { PASSWORD_MIN_LENGTH, signupSchema } from "../../schemas";

export function SignupForm() {
  const router = useRouter();
  const t = useTranslations("auth");
  const messageText = useMessageText();

  return (
    <Formik
      initialValues={{ name: "", email: "", password: "", confirmPassword: "" }}
      onSubmit={async (values, helpers) => {
        const result = await signUpWithPassword(values);
        applyActionResult(result, helpers);
        if (result.ok && result.redirectTo) {
          router.push(result.redirectTo);
          router.refresh();
        }
      }}
      validationSchema={signupSchema}
    >
      {({ isSubmitting, status }) => {
        const banner = status as FormStatus;

        // Email confirmation pending: replace the form with the instruction.
        if (banner?.ok) {
          return <Alert tone="success">{messageText(banner.message)}</Alert>;
        }

        return (
          <Form>
            <FormikInput autoComplete="nickname" label={t("name")} name="name" />
            <FormikInput autoComplete="email" label={t("email")} name="email" type="email" />
            <FormikInput
              autoComplete="new-password"
              hint={t("passwordHint", { min: PASSWORD_MIN_LENGTH })}
              label={t("password")}
              name="password"
              type="password"
            />
            <FormikInput
              autoComplete="new-password"
              label={t("confirmPassword")}
              name="confirmPassword"
              type="password"
            />
            {banner ? <Alert tone="error">{messageText(banner.message)}</Alert> : null}
            <Button fullWidth loading={isSubmitting} type="submit">
              {isSubmitting ? t("signUp.submitting") : t("signUp.submit")}
            </Button>
          </Form>
        );
      }}
    </Formik>
  );
}
