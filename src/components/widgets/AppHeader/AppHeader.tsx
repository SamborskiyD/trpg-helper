import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/features/auth/actions";
import { getProfile } from "@/features/profile/get-profile";
import { Avatar, Button } from "@/components/ui";
import styles from "./AppHeader.module.css";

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
      <Link aria-label="Mouse Archive — home" className={styles.brand} href="/">
        <span aria-hidden="true" className={styles.mark}>
          <svg fill="none" viewBox="0 0 40 40">
            <path d="M20 3.5 35 12v16L20 36.5 5 28V12L20 3.5Z" stroke="currentColor" strokeWidth="2" />
            <path d="m5.5 12.5 14.5 8 14.5-8M20 21v15" stroke="currentColor" strokeWidth="2" />
            <circle cx="20" cy="12" fill="currentColor" r="2.4" />
          </svg>
        </span>
        Mouse Archive
      </Link>
      <Suspense fallback={<div className={styles.account} />}>
        <AccountControls />
      </Suspense>
    </header>
  );
}
