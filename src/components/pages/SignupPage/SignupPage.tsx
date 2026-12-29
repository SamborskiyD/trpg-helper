import Link from "next/link";
import { useTranslations } from "next-intl";
import { AuthCard, SignupForm } from "@/features/auth/components";

export function SignupPage() {
  const t = useTranslations("auth.signUp");

  return (
    <AuthCard
      footer={t.rich("footer", { link: (chunks) => <Link href="/login">{chunks}</Link> })}
      subtitle={t("subtitle")}
      title={t("title")}
    >
      <SignupForm />
    </AuthCard>
  );
}
