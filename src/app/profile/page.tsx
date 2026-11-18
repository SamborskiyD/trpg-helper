import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Alert, Button, Card, CardText, CardTitle } from "@/components/ui";
import { signOut } from "@/features/auth/actions";
import {
  AvatarUploader,
  DeleteAccount,
  NameEditor,
  PasswordForm,
} from "@/features/profile/components";
import { getProfile } from "@/features/profile/get-profile";
import styles from "./profile.module.css";

export const metadata: Metadata = { title: "Profile — Mouse Archive" };

type SearchParams = Promise<{ error?: string }>;

export default function ProfilePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link aria-label="Back to home" className={styles.brand} href="/">
          Mouse Archive
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="ghost">
            Sign out
          </Button>
        </form>
      </header>
      <Suspense fallback={<p className={styles.loading}>Loading your profile…</p>}>
        <ProfileContent searchParams={searchParams} />
      </Suspense>
    </main>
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
