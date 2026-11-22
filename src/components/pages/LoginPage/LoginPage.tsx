import Link from "next/link";
import { Suspense } from "react";
import { Alert } from "@/components/ui";
import { AuthCard, LoginForm } from "@/features/auth/components";
import { safeRedirectPath } from "@/lib/validation";

const ERRORS: Record<string, string> = {
  callback: "That sign-in link is invalid or has expired. Please try again.",
};

type SearchParams = Promise<{ next?: string; error?: string; deleted?: string }>;

export function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: { searchParams: SearchParams }) {
  const { next, error, deleted } = await searchParams;
  const errorMessage = error ? ERRORS[error] : undefined;

  return (
    <AuthCard
      footer={
        <>
          New here? <Link href="/signup">Create an account</Link>
        </>
      }
      subtitle="Welcome back. Sign in to reach your characters."
      title="Sign in"
    >
      {deleted ? <Alert tone="success">Your account has been deleted.</Alert> : null}
      {errorMessage ? <Alert tone="error">{errorMessage}</Alert> : null}
      <LoginForm next={safeRedirectPath(next)} />
    </AuthCard>
  );
}
