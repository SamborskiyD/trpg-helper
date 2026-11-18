"use client";

import { Formik } from "formik";
import { useRouter } from "next/navigation";
import { Alert, Button, Form, FormikInput } from "@/components/ui";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { signInWithPassword } from "../../actions";
import { loginSchema } from "../../schemas";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();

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
            <FormikInput autoComplete="email" label="Email" name="email" type="email" />
            <FormikInput
              autoComplete="current-password"
              label="Password"
              name="password"
              type="password"
            />
            {banner ? <Alert tone={banner.ok ? "success" : "error"}>{banner.message}</Alert> : null}
            <Button fullWidth loading={isSubmitting} type="submit">
              {isSubmitting ? "Signing in…" : "Sign in"}
            </Button>
          </Form>
        );
      }}
    </Formik>
  );
}
