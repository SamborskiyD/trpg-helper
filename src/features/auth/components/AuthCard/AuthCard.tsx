import Link from "next/link";
import { useTranslations } from "next-intl";
import { BrandMark, Card } from "@/components/ui";
import { APP_NAME } from "@/lib/app";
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
  const t = useTranslations("nav");

  return (
    <main className={styles.page}>
      <Link aria-label={t("backHome")} className={styles.brand} href="/">
        <BrandMark />
        {APP_NAME}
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
