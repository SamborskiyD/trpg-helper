import type { ReactNode } from "react";
import { Card, CardTitle } from "@/components/ui";
import { STARTING_DEATH_CHECKS } from "../../systems/kobolds-ate-my-baby/tables";
import type { KoboldsSheet as Sheet } from "../../systems/kobolds-ate-my-baby/types";
import styles from "./KoboldsSheet.module.css";

type Props = {
  /** `null` renders the empty (not yet rolled) sheet. */
  sheet: Sheet | null;
  name?: string;
  /** Replaces the printed name, e.g. with an input while the character is being created. */
  nameSlot?: ReactNode;
};

const DASH = "—";

/**
 * Kobolds Ate My Baby! character sheet. This system's printed sheet has no portrait slot (it's a
 * fixed mascot illustration instead) — see SYSTEMS["kobolds-ate-my-baby"].hasPortrait.
 */
export function KoboldsSheet({ sheet, name, nameSlot }: Props) {
  return (
    <div className={styles.sheet}>
      <div className={styles.top}>
        <Card className={styles.identity}>
          <div className={styles.field}>
            <span className={styles.caption}>Name</span>
            {nameSlot ?? <p className={styles.name}>{name || DASH}</p>}
          </div>
          <div className={styles.field}>
            <span className={styles.caption}>Job</span>
            <p className={styles.job}>{sheet ? sheet.job.name : DASH}</p>
          </div>
        </Card>

        <Card className={styles.look}>
          <dl className={styles.facts}>
            <div>
              <dt>Role</dt>
              <dd>{sheet ? `${sheet.role.name} — shines at ${sheet.role.shines}` : DASH}</dd>
            </div>
            <div>
              <dt>Flavor</dt>
              <dd>{sheet ? `${sheet.flavor.name}: ${sheet.flavor.advantage}` : DASH}</dd>
            </div>
            <div>
              <dt>Death Checks</dt>
              <dd>{sheet ? `0 / ${STARTING_DEATH_CHECKS}` : DASH}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <div className={styles.middle}>
        <Card aria-labelledby="wrong-paw-title">
          <CardTitle id="wrong-paw-title">Wrong Paw</CardTitle>
          <p className={styles.item}>{sheet ? sheet.wrongPaw : DASH}</p>
        </Card>

        <Card aria-labelledby="left-paw-title">
          <CardTitle id="left-paw-title">Left Paw</CardTitle>
          <p className={styles.item}>{sheet ? sheet.leftPaw : DASH}</p>
        </Card>
      </div>

      <div className={styles.bottom}>
        <Card aria-labelledby="words-title">
          <CardTitle id="words-title">Human Words</CardTitle>
          <p className={styles.item}>{sheet && sheet.humanWords.length > 0 ? sheet.humanWords.join(", ") : DASH}</p>
        </Card>

        <Card aria-labelledby="treats-title">
          <CardTitle id="treats-title">Treats</CardTitle>
          <p className={styles.item}>{sheet ? sheet.job.treat : DASH}</p>
        </Card>
      </div>
    </div>
  );
}
