import { AppHeader } from "../AppHeader/AppHeader";
import styles from "./AppShell.module.css";

/** Page frame for signed-in pages: header on top, centred content column below. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.shell}>
      <AppHeader />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
