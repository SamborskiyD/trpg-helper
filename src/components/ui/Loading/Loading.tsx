import styles from "./Loading.module.css";

/** Suspense fallback text, consistent across pages. */
export function Loading({ children = "Loading…" }: { children?: React.ReactNode }) {
  return (
    <p className={styles.loading} role="status">
      {children}
    </p>
  );
}
