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
  /** Public URL of the AI portrait, if there is one. */
  portraitUrl?: string | null;
  /** Controls shown under the portrait (e.g. the "Paint a portrait" button). */
  portraitAction?: ReactNode;
};

const DASH = "—";

/** One-sentence portrait text built from the rolled appearance. */
function describe(sheet: Sheet): string {
  const coat = `${sheet.coat.color.toLowerCase()} ${sheet.coat.pattern.toLowerCase()}-coated`;
  return `A ${coat} ${sheet.background.name.toLowerCase()}, born under the ${sheet.birthsign.sign}. ${sheet.detail}.`;
}

/**
 * Mausritter character sheet laid out like the official printed sheet:
 * name/background and birthsign/coat/look on top, portrait + attributes in the
 * middle, then inventory, and level / grit / banked items at the bottom.
 */
export function MausritterSheet({ sheet, name, nameSlot, portraitUrl, portraitAction }: Props) {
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
        <Card aria-labelledby="portrait-title" className={styles.portrait}>
          <CardTitle id="portrait-title">Portrait / description</CardTitle>
          {portraitUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- generated image from Supabase Storage
            <img alt={`Portrait of ${name || "the mouse"}`} className={styles.portraitImage} src={portraitUrl} />
          ) : null}
          <p className={styles.description}>{sheet ? describe(sheet) : "Roll the dice to reveal your mouse."}</p>
          {sheet && sheet.weapon ? (
            <p className={styles.weapon}>
              Armed with a <strong>{sheet.weapon.name.toLowerCase()}</strong> ({sheet.weapon.kind.toLowerCase()},{" "}
              {sheet.weapon.damage}).
            </p>
          ) : null}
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
