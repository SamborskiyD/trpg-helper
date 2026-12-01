import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/features/auth/actions";
import { getProfile } from "@/features/profile/get-profile";
import { Avatar, BrandMark, Button } from "@/components/ui";
import { APP_NAME } from "@/lib/app";
import styles from "./AppHeader.module.css";
import { NavLinks } from "./NavLinks";

async function AccountControls() {
  const profile = await getProfile();
  if (!profile) return null;

  return (
    <div className={styles.account}>
      <Link aria-label="Your profile" className={styles.profile} href="/profile">
        <Avatar name={profile.displayName} size={36} src={profile.avatarUrl} />
        <span className={styles.name}>{profile.displayName}</span>
      </Link>
      <form action={signOut}>
        <Button type="submit" variant="ghost">
          Sign out
        </Button>
      </form>
    </div>
  );
}

/** Top bar shown on every signed-in page: brand on the left, profile + sign out on the right. */
export function AppHeader() {
  return (
    <header className={styles.header}>
      <Link aria-label={`${APP_NAME} — home`} className={styles.brand} href="/">
        <BrandMark />
        {APP_NAME}
      </Link>
      <Suspense fallback={<nav aria-label="Main" className={styles.nav} />}>
        <NavLinks />
      </Suspense>
      <Suspense fallback={<div className={styles.account} />}>
        <AccountControls />
      </Suspense>
    </header>
  );
}
