"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { stripLocale } from "@/i18n/config";
import styles from "./AppHeader.module.css";

const LINKS = [
  { href: "/", label: "characters", matches: (path: string) => path === "/" || path.startsWith("/characters") },
  { href: "/rooms", label: "playRoom", matches: (path: string) => path.startsWith("/rooms") },
] as const;

/** Main navigation; the current section is underlined and announced via aria-current. */
export function NavLinks() {
  const t = useTranslations("nav");
  // During server rendering the path still has the locale segment the proxy added.
  const pathname = stripLocale(usePathname());
  return (
    <nav aria-label={t("main")} className={styles.nav}>
      {LINKS.map((link) => {
        const active = link.matches(pathname);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={active ? `${styles.navLink} ${styles.current}` : styles.navLink}
            href={link.href}
            key={link.href}
          >
            {t(link.label)}
          </Link>
        );
      })}
    </nav>
  );
}
