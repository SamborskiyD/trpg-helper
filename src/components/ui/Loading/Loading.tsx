import { useTranslations } from "next-intl";
import styles from "./Loading.module.css";

/** Suspense fallback text, consistent across pages. */
export function Loading({ children }: { children?: React.ReactNode }) {
  const t = useTranslations("common");

  return (
    <p className={styles.loading} role="status">
      {children ?? t("loading")}
    </p>
  );
}
