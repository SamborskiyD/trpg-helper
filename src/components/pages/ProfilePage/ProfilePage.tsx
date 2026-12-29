import { redirect } from "next/navigation";
import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/widgets";
import { Alert, Card, CardText, CardTitle, Loading } from "@/components/ui";
import {
  AvatarUploader,
  DeleteAccount,
  LanguageSwitcher,
  NameEditor,
  PasswordForm,
} from "@/features/profile/components";
import { getProfile } from "@/features/profile/get-profile";
import styles from "./ProfilePage.module.css";

type SearchParams = Promise<{ error?: string }>;

export function ProfilePage({ searchParams }: { searchParams: SearchParams }) {
  const t = useTranslations("profile");

  return (
    <AppShell>
      <Suspense fallback={<Loading>{t("loading")}</Loading>}>
        <ProfileContent searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}

async function ProfileContent({ searchParams }: { searchParams: SearchParams }) {
  const profile = await getProfile();
  if (!profile) redirect("/login?next=/profile");

  const { error } = await searchParams;
  const t = await getTranslations("profile");

  return (
    <>
      <h1 className={styles.srOnly}>{t("title")}</h1>

      <Card aria-label={t("card")} className={styles.identity}>
        <AvatarUploader
          avatarUrl={profile.avatarUrl}
          name={profile.displayName}
          userId={profile.id}
        />
        <NameEditor name={profile.displayName} />
      </Card>

      <div className={styles.grid}>
        <Card aria-labelledby="password-title">
          <CardTitle id="password-title">{t("updatePassword")}</CardTitle>
          <PasswordForm />
        </Card>

        <LanguageSwitcher />

        <Card aria-labelledby="danger-title" tone="danger">
          <CardTitle id="danger-title">{t("deleteTitle")}</CardTitle>
          <CardText>{t("deleteText")}</CardText>
          {error === "delete" ? <Alert tone="error">{t("deleteFailed")}</Alert> : null}
          <DeleteAccount />
        </Card>
      </div>
    </>
  );
}
