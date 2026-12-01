"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./AppHeader.module.css";

const LINKS = [
  { href: "/", label: "Characters", matches: (path: string) => path === "/" || path.startsWith("/characters") },
  { href: "/rooms", label: "Play Room", matches: (path: string) => path.startsWith("/rooms") },
];

/** Main navigation; the current section is underlined and announced via aria-current. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className={styles.nav}>
      {LINKS.map((link) => {
        const active = link.matches(pathname);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={active ? `${styles.navLink} ${styles.current}` : styles.navLink}
            href={link.href}
            key={link.href}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
