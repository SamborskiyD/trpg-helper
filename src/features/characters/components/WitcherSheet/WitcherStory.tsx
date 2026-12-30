import { useTranslations } from "next-intl";
import { Card, CardTitle } from "@/components/ui";
import type { WitcherData } from "./WitcherSheet";
import styles from "./WitcherSheet.module.css";

/** Personal style, childhood and the decade-by-decade life path. */
export function WitcherStory({ data }: { data: WitcherData | null }) {
  const t = useTranslations("sheet.witcher");
  if (!data) return null;
  const { style, childhood, lifePath } = data.view;

  return (
    <>
      <Card aria-labelledby="witcher-style" className={styles.stack}>
        <CardTitle id="witcher-style">{t("style")}</CardTitle>
        <dl className={styles.grid}>
          {style.map(({ key, value }) => (
            <div key={key}>
              <dt>{t(`styleKeys.${key}`)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card aria-labelledby="witcher-childhood" className={styles.stack}>
        <CardTitle id="witcher-childhood">{t("childhood")}</CardTitle>
        <dl className={styles.list}>
          {childhood.map(({ label, value }, index) => (
            // Two brothers share a label, so the position is part of the key.
            <div key={`${index}-${label}`}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card aria-labelledby="witcher-life" className={styles.stack}>
        <CardTitle id="witcher-life">{t("lifePath")}</CardTitle>
        {lifePath.length === 0 ? <p className={styles.hint}>{t("noEvents")}</p> : null}
        {lifePath.map(({ decade, entries }) => (
          <section className={styles.decade} key={decade}>
            <h3>{t("decade", { decade })}</h3>
            <dl className={styles.list}>
              {entries.map(({ title, text }, index) => (
                <div key={`${index}-${title}`}>
                  <dt>{title}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </Card>
    </>
  );
}
