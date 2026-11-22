import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/widgets";
import { Alert, Card, CardText, CardTitle, Loading } from "@/components/ui";
import {
  AvatarUploader,
  DeleteAccount,
  NameEditor,
  PasswordForm,
} from "@/features/profile/components";
import { getProfile } from "@/features/profile/get-profile";
import styles from "./ProfilePage.module.css";

type SearchParams = Promise<{ error?: string }>;

export function ProfilePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AppShell>
      <Suspense fallback={<Loading>Loading your profile…</Loading>}>
        <ProfileContent searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}

async function ProfileContent({ searchParams }: { searchParams: SearchParams }) {
  const profile = await getProfile();
  if (!profile) redirect("/login?next=/profile");

  const { error } = await searchParams;

  return (
    <>
      <h1 className={styles.srOnly}>Profile</h1>

      <Card aria-label="Your profile" className={styles.identity}>
        <AvatarUploader
          avatarUrl={profile.avatarUrl}
          name={profile.displayName}
          userId={profile.id}
        />
        <NameEditor name={profile.displayName} />
      </Card>

      <div className={styles.grid}>
        <Card aria-labelledby="password-title">
          <CardTitle id="password-title">Update password</CardTitle>
          <PasswordForm />
        </Card>

        <Card aria-labelledby="danger-title" tone="danger">
          <CardTitle id="danger-title">Delete account</CardTitle>
          <CardText>Permanently remove your account and every character you have saved.</CardText>
          {error === "delete" ? (
            <Alert tone="error">We couldn&apos;t delete your account. Please try again.</Alert>
          ) : null}
          <DeleteAccount />
        </Card>
      </div>
    </>
  );
}
