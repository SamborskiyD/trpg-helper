import { cx } from "@/lib/cx";
import styles from "./Stat.module.css";

/** A labelled number tile (attributes, HP, currency...). Shows a dash while empty. */
export function Stat({
  label,
  value,
  tone = "blue",
}: {
  label: string;
  value: number | string | null | undefined;
  tone?: "blue" | "orange" | "green";
}) {
  const empty = value === null || value === undefined;
  return (
    <div className={cx(styles.stat, styles[tone])}>
      <span className={styles.label}>{label}</span>
      <span className={cx(styles.value, empty && styles.empty)}>{empty ? "—" : value}</span>
    </div>
  );
}
