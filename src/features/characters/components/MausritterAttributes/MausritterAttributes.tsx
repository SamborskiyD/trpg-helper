import styles from "./MausritterAttributes.module.css";

type Props = {
  /** `null` renders the empty (not yet rolled) layout. */
  attributes: { str: number; dex: number; wil: number } | null;
  hp: number | null;
};

function Row({ label, max }: { label: string; max: number | null }) {
  // A fresh character starts at full strength, so Current equals Max.
  const value = max === null ? "—" : max;
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      <span className={styles.value}>{value}</span>
    </div>
  );
}

/** STR / DEX / WIL and HP blocks with Max and Current columns, like the printed sheet. */
export function MausritterAttributes({ attributes, hp }: Props) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.columns} aria-hidden="true">
        <span>Max</span>
        <span>Current</span>
      </div>
      <div className={styles.block}>
        <Row label="STR" max={attributes?.str ?? null} />
        <Row label="DEX" max={attributes?.dex ?? null} />
        <Row label="WIL" max={attributes?.wil ?? null} />
      </div>
      <div className={styles.block}>
        <Row label="HP" max={hp} />
      </div>
    </div>
  );
}
