import { useTranslations } from "next-intl";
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
  const t = useTranslations("sheet.mausritter");
  const stats = useTranslations("stats");

  return (
    <div className={styles.wrapper}>
      <div className={styles.columns} aria-hidden="true">
        <span>{t("max")}</span>
        <span>{t("current")}</span>
      </div>
      <div className={styles.block}>
        <Row label={stats("str")} max={attributes?.str ?? null} />
        <Row label={stats("dex")} max={attributes?.dex ?? null} />
        <Row label={stats("wil")} max={attributes?.wil ?? null} />
      </div>
      <div className={styles.block}>
        <Row label={stats("hp")} max={hp} />
      </div>
    </div>
  );
}
