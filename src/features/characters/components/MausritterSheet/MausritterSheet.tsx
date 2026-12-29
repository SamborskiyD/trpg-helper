import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Card, CardTitle } from "@/components/ui";
import type { MausritterInventory as Inventory } from "../../systems/mausritter/inventory";
import type { MausritterSheet as Sheet } from "../../systems/mausritter/types";
import { MausritterAttributes } from "../MausritterAttributes";
import { MausritterInventory } from "../MausritterInventory";
import styles from "./MausritterSheet.module.css";

type Props = {
  /** `null` renders the empty (not yet rolled) sheet. */
  sheet: Sheet | null;
  /** The sheet's gear laid out in slots; `null` along with the sheet. */
  inventory: Inventory | null;
  name?: string;
  /** Replaces the printed name, e.g. with an input while the character is being created. */
  nameSlot?: ReactNode;
  /** The portrait image/placeholder and its controls (e.g. <PortraitPanel />). Nothing is shown
   *  in that spot when this is omitted, such as while a character is still being drafted. */
  portraitAction?: ReactNode;
};

const DASH = "—";

/**
 * Mausritter character sheet laid out like the official printed sheet:
 * name/background and birthsign/coat/look on top, portrait + attributes in the
 * middle, then inventory, and level / grit / banked items at the bottom.
 */
export function MausritterSheet({ sheet, inventory, name, nameSlot, portraitAction }: Props) {
  const t = useTranslations("sheet.mausritter");
  const tSheet = useTranslations("sheet");

  return (
    <div className={styles.sheet}>
      <div className={styles.top}>
        <Card className={styles.identity}>
          <div className={styles.field}>
            <span className={styles.caption}>{tSheet("name")}</span>
            {nameSlot ?? <p className={styles.name}>{name || DASH}</p>}
          </div>
          <div className={styles.field}>
            <span className={styles.caption}>{t("background")}</span>
            <p className={styles.background}>{sheet ? sheet.background.name : DASH}</p>
            {sheet?.extraBackground ? (
              <p className={styles.extra}>
                {t("alsoBackground", { background: sheet.extraBackground.name.toLowerCase() })}
              </p>
            ) : null}
          </div>
        </Card>

        <Card className={styles.look}>
          <dl className={styles.facts}>
            <div>
              <dt>{t("birthsign")}</dt>
              <dd>{sheet ? `${sheet.birthsign.sign} · ${sheet.birthsign.disposition}` : DASH}</dd>
            </div>
            <div>
              <dt>{t("coat")}</dt>
              <dd>{sheet ? `${sheet.coat.color}, ${sheet.coat.pattern.toLowerCase()}` : DASH}</dd>
            </div>
            <div>
              <dt>{t("look")}</dt>
              <dd>{sheet ? sheet.detail : DASH}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <div className={styles.middle}>
        <Card aria-label={t("portrait")} className={styles.portrait}>
          {portraitAction}
        </Card>

        <MausritterAttributes attributes={sheet?.attributes ?? null} hp={sheet?.hp ?? null} />
      </div>

      <MausritterInventory inventory={inventory} pips={sheet?.pips ?? null} />

      <div className={styles.bottom}>
        <Card aria-labelledby="level-title" className={styles.level}>
          <CardTitle id="level-title">{t("level")}</CardTitle>
          <p className={styles.bigNumber}>1</p>
          <div className={styles.xp}>
            <strong>{t("xp")}</strong> 0
            <span className={styles.hint}>{t("xpHint")}</span>
          </div>
        </Card>

        <Card aria-labelledby="grit-title" className={styles.grit}>
          <CardTitle id="grit-title">{t("grit")}</CardTitle>
          <p className={styles.bigNumber}>0</p>
          <p className={styles.hint}>
            <strong>{t("ignoredConditions")}</strong>
            <br />
            {t("gritHint")}
          </p>
        </Card>

        <Card aria-labelledby="bank-title" className={styles.bank}>
          <CardTitle id="bank-title">{t("bank")}</CardTitle>
          <p className={styles.hint}>{t("bankEmpty")}</p>
        </Card>
      </div>
    </div>
  );
}
