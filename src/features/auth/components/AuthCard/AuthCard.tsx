import Link from "next/link";
import { Card } from "@/components/ui";
import styles from "./AuthCard.module.css";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className={styles.page}>
      <Link aria-label="Back to home" className={styles.brand} href="/">
        <span aria-hidden="true" className={styles.mark}>
          <svg fill="none" viewBox="0 0 40 40">
            <path d="M20 3.5 35 12v16L20 36.5 5 28V12L20 3.5Z" stroke="currentColor" strokeWidth="2" />
            <path d="m5.5 12.5 14.5 8 14.5-8M20 21v15" stroke="currentColor" strokeWidth="2" />
            <circle cx="20" cy="12" fill="currentColor" r="2.4" />
          </svg>
        </span>
        Mouse Archive
      </Link>
      <Card className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
        <div className={styles.body}>{children}</div>
        <p className={styles.footer}>{footer}</p>
      </Card>
    </main>
  );
}
