import Link from "next/link";
import { SYSTEM_IDS, SYSTEMS, type SystemId } from "../../systems/meta";
import styles from "./SystemSelect.module.css";

/** Game-system tabs. Each tab is a link, so the chosen system lives in the URL and can be shared. */
export function SystemSelect({ value, basePath = "/" }: { value: SystemId; basePath?: string }) {
  return (
    <nav aria-label="Game system" className={styles.tabs}>
      {SYSTEM_IDS.map((id) => (
        <Link
          aria-current={id === value ? "page" : undefined}
          className={styles.tab}
          data-system={id}
          href={`${basePath}?system=${id}`}
          key={id}
        >
          <span aria-hidden="true" className={styles.dot} />
          {SYSTEMS[id].name}
        </Link>
      ))}
    </nav>
  );
}
