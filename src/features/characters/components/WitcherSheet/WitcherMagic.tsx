import { useTranslations } from "next-intl";
import { Card, CardTitle } from "@/components/ui";
import type { WitcherData } from "./WitcherSheet";
import styles from "./WitcherSheet.module.css";

/** Signs, spells, invocations, rituals and hexes. Renders nothing for those without magic. */
export function WitcherMagic({ data }: { data: WitcherData | null }) {
  const t = useTranslations("sheet.witcher");
  if (!data) return null;
  const { spells, rituals, hexes } = data.view;
  if (spells.length + rituals.length + hexes.length === 0) return null;

  return (
    <Card aria-labelledby="witcher-magic" className={styles.stack}>
      <CardTitle id="witcher-magic">{t("magic")}</CardTitle>
      <div className={styles.grid}>
        {spells.map((spell) => (
          <section className={styles.entry} key={spell.name}>
            <h3>{spell.name}</h3>
            <p>{spell.effect}</p>
            <p className={styles.hint}>
              {t("cost")}: {spell.cost} · {t("range")}: {spell.range} · {t("duration")}: {spell.duration}
            </p>
          </section>
        ))}
      </div>

      {rituals.length > 0 ? (
        <>
          <CardTitle>{t("rituals")}</CardTitle>
          <div className={styles.grid}>
            {rituals.map((ritual) => (
              <section className={styles.entry} key={ritual.name}>
                <h3>{ritual.name}</h3>
                <p>{ritual.effect}</p>
                <p className={styles.hint}>
                  {t("cost")}: {ritual.cost} · {t("time")}: {ritual.time} · {t("dc")}: {ritual.dc} · {t("duration")}:{" "}
                  {ritual.duration}
                </p>
                <p className={styles.hint}>
                  {t("ingredients")}: {ritual.ingredients}
                </p>
              </section>
            ))}
          </div>
        </>
      ) : null}

      {hexes.length > 0 ? (
        <>
          <CardTitle>{t("hexes")}</CardTitle>
          <div className={styles.grid}>
            {hexes.map((hex) => (
              <section className={styles.entry} key={hex.name}>
                <h3>{hex.name}</h3>
                <p>{hex.effect}</p>
                <p className={styles.hint}>
                  {t("cost")}: {hex.cost} · {t("lifting")}: {hex.lifting}
                </p>
              </section>
            ))}
          </div>
        </>
      ) : null}
    </Card>
  );
}
