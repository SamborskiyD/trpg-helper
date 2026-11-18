"use client";

import { Formik } from "formik";
import { useRouter } from "next/navigation";
import { Alert, Button, Form, FormikInput } from "@/components/ui";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { signUpWithPassword } from "../../actions";
import { PASSWORD_MIN_LENGTH, signupSchema } from "../../schemas";

export function SignupForm() {
  const router = useRouter();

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
          return <Alert tone="success">{banner.message}</Alert>;
        }

        return (
          <Form>
            <FormikInput autoComplete="nickname" label="Name" name="name" />
            <FormikInput autoComplete="email" label="Email" name="email" type="email" />
            <FormikInput
              autoComplete="new-password"
              hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
              label="Password"
              name="password"
              type="password"
            />
            <FormikInput
              autoComplete="new-password"
              label="Confirm password"
              name="confirmPassword"
              type="password"
            />
            {banner ? <Alert tone="error">{banner.message}</Alert> : null}
            <Button fullWidth loading={isSubmitting} type="submit">
              {isSubmitting ? "Creating account…" : "Create account"}
            </Button>
          </Form>
        );
      }}
    </Formik>
  );
}
