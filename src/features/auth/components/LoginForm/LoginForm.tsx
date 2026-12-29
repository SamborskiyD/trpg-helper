"use client";

import { Formik } from "formik";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Alert, Button, Form, FormikInput } from "@/components/ui";
import { useMessageText } from "@/i18n/use-message-text";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { signInWithPassword } from "../../actions";
import { loginSchema } from "../../schemas";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const t = useTranslations("auth");
  const messageText = useMessageText();

  return (
    <Formik
      initialValues={{ email: "", password: "", next }}
      onSubmit={async (values, helpers) => {
        const result = await signInWithPassword(values);
        applyActionResult(result, helpers);
        if (result.ok && result.redirectTo) {
          router.push(result.redirectTo);
          router.refresh();
        }
      }}
      validationSchema={loginSchema}
    >
      {({ isSubmitting, status }) => {
        const banner = status as FormStatus;
        return (
          <Form>
            <FormikInput autoComplete="email" label={t("email")} name="email" type="email" />
            <FormikInput
              autoComplete="current-password"
              label={t("password")}
              name="password"
              type="password"
            />
            {banner ? <Alert tone={banner.ok ? "success" : "error"}>{messageText(banner.message)}</Alert> : null}
            <Button fullWidth loading={isSubmitting} type="submit">
              {isSubmitting ? t("signIn.submitting") : t("signIn.submit")}
            </Button>
          </Form>
        );
      }}
    </Formik>
  );
}
