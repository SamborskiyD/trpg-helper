import type { ReactNode } from "react";
import { Card, CardTitle } from "@/components/ui";
import type { MausritterSheet as Sheet } from "../../systems/mausritter/types";
import { MausritterAttributes } from "../MausritterAttributes";
import { MausritterInventory } from "../MausritterInventory";
import styles from "./MausritterSheet.module.css";

type Props = {
  /** `null` renders the empty (not yet rolled) sheet. */
  sheet: Sheet | null;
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
export function MausritterSheet({ sheet, name, nameSlot, portraitAction }: Props) {
  return (
    <div className={styles.sheet}>
      <div className={styles.top}>
        <Card className={styles.identity}>
          <div className={styles.field}>
            <span className={styles.caption}>Name</span>
            {nameSlot ?? <p className={styles.name}>{name || DASH}</p>}
          </div>
          <div className={styles.field}>
            <span className={styles.caption}>Background</span>
            <p className={styles.background}>{sheet ? sheet.background.name : DASH}</p>
            {sheet?.extraBackground ? (
              <p className={styles.extra}>Also {sheet.extraBackground.name.toLowerCase()} (low attributes)</p>
            ) : null}
          </div>
        </Card>

        <Card className={styles.look}>
          <dl className={styles.facts}>
            <div>
              <dt>Birthsign</dt>
              <dd>{sheet ? `${sheet.birthsign.sign} · ${sheet.birthsign.disposition}` : DASH}</dd>
            </div>
            <div>
              <dt>Coat</dt>
              <dd>{sheet ? `${sheet.coat.color}, ${sheet.coat.pattern.toLowerCase()}` : DASH}</dd>
            </div>
            <div>
              <dt>Look</dt>
              <dd>{sheet ? sheet.detail : DASH}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <div className={styles.middle}>
        <Card aria-label="Portrait" className={styles.portrait}>
          {portraitAction}
        </Card>

        <MausritterAttributes attributes={sheet?.attributes ?? null} hp={sheet?.hp ?? null} />
      </div>

      <MausritterInventory sheet={sheet} />

      <div className={styles.bottom}>
        <Card aria-labelledby="level-title" className={styles.level}>
          <CardTitle id="level-title">Level</CardTitle>
          <p className={styles.bigNumber}>1</p>
          <div className={styles.xp}>
            <strong>XP</strong> 0
            <span className={styles.hint}>Recovered treasure ► XP</span>
          </div>
        </Card>

        <Card aria-labelledby="grit-title" className={styles.grit}>
          <CardTitle id="grit-title">Grit</CardTitle>
          <p className={styles.bigNumber}>0</p>
          <p className={styles.hint}>
            <strong>Ignored conditions</strong>
            <br />
            Ignore a number of conditions equal to your Grit.
          </p>
        </Card>

        <Card aria-labelledby="bank-title" className={styles.bank}>
          <CardTitle id="bank-title">Banked items and pips</CardTitle>
          <p className={styles.hint}>Nothing stored yet.</p>
        </Card>
      </div>
    </div>
  );
}
