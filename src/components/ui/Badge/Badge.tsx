import { cx } from "@/lib/cx";
import styles from "./Badge.module.css";

export function Badge({
  tone = "blue",
  children,
}: {
  tone?: "blue" | "orange" | "green";
  children: React.ReactNode;
}) {
  return <span className={cx(styles.badge, styles[tone])}>{children}</span>;
}
