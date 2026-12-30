import { useTranslations } from "next-intl";
import { Card, CardTitle } from "@/components/ui";
import type { WitcherData } from "./WitcherSheet";
import styles from "./WitcherSheet.module.css";

const DASH = "—";

/** Weapons, armour by location, and everything the character carries. */
export function WitcherCombat({ data }: { data: WitcherData | null }) {
  const t = useTranslations("sheet.witcher");
  if (!data) return null;
  const { sheet, view } = data;

  return (
    <>
      <Card aria-labelledby="witcher-weapons" className={styles.stack}>
        <CardTitle id="witcher-weapons">{t("weapons")}</CardTitle>
        {view.weapons.length === 0 ? <p className={styles.hint}>{t("noWeapons")}</p> : null}
        <div className={styles.grid}>
          {view.weapons.map((weapon) => (
            <section className={styles.entry} key={weapon.name}>
              <h3>
                {weapon.name}
                {weapon.quantity > 1 ? ` ×${weapon.quantity}` : ""}
              </h3>
              <dl className={styles.facts}>
                {(
                  [
                    ["type", weapon.type],
                    ["accuracy", weapon.accuracy],
                    ["damage", weapon.damage],
                    ["reliability", weapon.reliability],
                    ["hands", weapon.hands],
                    ["range", weapon.range],
                    ["enhancements", weapon.enhancements],
                    ["weight", weapon.weight],
                    ["concealment", weapon.conceal],
                  ] as const
                ).map(([key, value]) => (
                  <div key={key}>
                    <dt>{t(key)}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <p className={styles.hint}>
                {t("effect")}: {weapon.effects}
              </p>
            </section>
          ))}
        </div>
      </Card>

      <div className={styles.columns}>
        <Card aria-labelledby="witcher-armour" className={styles.stack}>
          <CardTitle id="witcher-armour">{t("armour")}</CardTitle>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t("location")}</th>
                <th scope="col">{t("stoppingPower")}</th>
                <th scope="col">{t("armourPieces")}</th>
              </tr>
            </thead>
            <tbody>
              {view.armour.map(({ location, sp, names }) => (
                <tr key={location}>
                  <th scope="row">{t(`locations.${location}`)}</th>
                  <td>{sp}</td>
                  <td>{names || DASH}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {t("stiffness")}: <strong>{view.encumbranceValue}</strong>
          </p>
          {view.shield ? (
            <p>
              {t("shield")}: <strong>{view.shield.name}</strong> ({t("reliability")} {view.shield.reliability})
            </p>
          ) : null}
        </Card>

        <Card aria-labelledby="witcher-gear" className={styles.stack}>
          <CardTitle id="witcher-gear">{t("gear")}</CardTitle>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t("item")}</th>
                <th scope="col">{t("quantity")}</th>
                <th scope="col">{t("weight")}</th>
              </tr>
            </thead>
            <tbody>
              {view.gear.map(({ name, quantity, weight }) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{quantity}</td>
                  <td>{weight ?? DASH}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {t("totalWeight")}: <strong>{view.totalWeight}</strong> / {sheet.derived.encumbrance}
          </p>
          {view.formulae.length > 0 ? (
            <>
              <CardTitle>{t("formulae")}</CardTitle>
              <ul className={styles.bullets}>
                {view.formulae.map((formula) => (
                  <li key={formula}>{formula}</li>
                ))}
              </ul>
            </>
          ) : null}
        </Card>
      </div>
    </>
  );
}
