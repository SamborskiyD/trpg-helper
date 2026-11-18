import { cx } from "@/lib/cx";
import styles from "./Alert.module.css";

export function Alert({
  tone,
  children,
}: {
  tone: "error" | "success" | "info";
  children: React.ReactNode;
}) {
  if (!children) return null;
  return (
    <p className={cx(styles.alert, styles[tone])} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}
