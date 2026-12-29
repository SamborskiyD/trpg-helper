import Link from "next/link";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Alert } from "@/components/ui";
import { AuthCard, LoginForm } from "@/features/auth/components";
import { safeRedirectPath } from "@/lib/validation";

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
  const t = await getTranslations("auth.signIn");
  const errorMessage = error === "callback" ? t("callbackError") : undefined;

  return (
    <AuthCard
      footer={t.rich("footer", { link: (chunks) => <Link href="/signup">{chunks}</Link> })}
      subtitle={t("subtitle")}
      title={t("title")}
    >
      {deleted ? <Alert tone="success">{t("deleted")}</Alert> : null}
      {errorMessage ? <Alert tone="error">{errorMessage}</Alert> : null}
      <LoginForm next={safeRedirectPath(next)} />
    </AuthCard>
  );
}
