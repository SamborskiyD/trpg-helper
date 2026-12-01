import type { ReactNode } from "react";
import { Card, CardTitle } from "@/components/ui";
import type { CallOfCthulhuSheet as Sheet } from "../../systems/call-of-cthulhu/types";
import styles from "./CallOfCthulhuSheet.module.css";

type Props = {
  /** `null` renders the empty (not yet rolled) sheet. */
  sheet: Sheet | null;
  name?: string;
  /** Replaces the printed name, e.g. with an input while the character is being created. */
  nameSlot?: ReactNode;
};

const DASH = "—";

const CHARACTERISTICS: Array<[key: keyof Sheet["characteristics"], label: string]> = [
  ["str", "STR"], ["con", "CON"], ["siz", "SIZ"], ["dex", "DEX"],
  ["app", "APP"], ["int", "INT"], ["pow", "POW"], ["edu", "EDU"],
];

const BACKSTORY_FIELDS: Array<[key: Sheet["backstory"]["keyConnection"], label: string]> = [
  ["description", "Personal Description"],
  ["ideology", "Ideology/Beliefs"],
  ["significantPerson", "Significant Person"],
  ["meaningfulLocation", "Meaningful Location"],
  ["treasuredPossession", "Treasured Possession"],
  ["trait", "Trait"],
];

function backstoryValue(sheet: Sheet, key: Sheet["backstory"]["keyConnection"]): string {
  switch (key) {
    case "description":
      return sheet.backstory.description;
    case "ideology":
      return sheet.backstory.ideology;
    case "significantPerson":
      return `${sheet.backstory.significantPeopleWho} — ${sheet.backstory.significantPeopleWhy}`;
    case "meaningfulLocation":
      return sheet.backstory.meaningfulLocation;
    case "treasuredPossession":
      return sheet.backstory.treasuredPossession;
    case "trait":
      return sheet.backstory.trait;
  }
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Call of Cthulhu 7th Edition investigator sheet. This system has no portrait slot (see
 * SYSTEMS["call-of-cthulhu"].hasPortrait) and no PDF export yet (no official sheet template on
 * file) — this is the web display only.
 */
export function CallOfCthulhuSheet({ sheet, name, nameSlot }: Props) {
  const skillEntries = sheet ? Object.entries(sheet.skills).sort((a, b) => b[1] - a[1]) : [];

  return (
    <div className={styles.sheet}>
      <div className={styles.top}>
        <Card className={styles.identity}>
          <div className={styles.field}>
            <span className={styles.caption}>Name</span>
            {nameSlot ?? <p className={styles.name}>{name || DASH}</p>}
          </div>
          <div className={styles.field}>
            <span className={styles.caption}>Occupation</span>
            <p className={styles.occupation}>{sheet ? sheet.occupation.name : DASH}</p>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>Age</dt>
              <dd>{sheet ? sheet.age : DASH}</dd>
            </div>
            <div>
              <dt>Gender</dt>
              <dd>{sheet ? capitalize(sheet.gender) : DASH}</dd>
            </div>
            <div>
              <dt>Credit Rating</dt>
              <dd>{sheet ? sheet.occupation.creditRating : DASH}</dd>
            </div>
          </dl>
        </Card>

        <Card aria-labelledby="derived-title">
          <CardTitle id="derived-title">Derived Attributes</CardTitle>
          <dl className={styles.derivedGrid}>
            <div>
              <dt>HP</dt>
              <dd>{sheet ? sheet.derived.hp : DASH}</dd>
            </div>
            <div>
              <dt>MP</dt>
              <dd>{sheet ? sheet.derived.mp : DASH}</dd>
            </div>
            <div>
              <dt>SAN</dt>
              <dd>{sheet ? sheet.derived.san : DASH}</dd>
            </div>
            <div>
              <dt>Luck</dt>
              <dd>{sheet ? sheet.luck : DASH}</dd>
            </div>
            <div>
              <dt>Move</dt>
              <dd>{sheet ? sheet.derived.move : DASH}</dd>
            </div>
            <div>
              <dt>Damage Bonus</dt>
              <dd>{sheet ? sheet.derived.damageBonus : DASH}</dd>
            </div>
            <div>
              <dt>Build</dt>
              <dd>{sheet ? sheet.derived.build : DASH}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card aria-labelledby="characteristics-title">
        <CardTitle id="characteristics-title">Characteristics</CardTitle>
        <div className={styles.charGrid}>
          {CHARACTERISTICS.map(([key, label]) => (
            <div className={styles.charBox} key={key}>
              <span className={styles.charLabel}>{label}</span>
              <span className={styles.charValue}>{sheet ? sheet.characteristics[key] : DASH}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card aria-labelledby="skills-title">
        <CardTitle id="skills-title">Skills</CardTitle>
        {skillEntries.length > 0 ? (
          <dl className={styles.skillsGrid}>
            {skillEntries.map(([skillName, value]) => (
              <div key={skillName}>
                <dt>{skillName}</dt>
                <dd>{value}%</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className={styles.hint}>Nothing rolled yet.</p>
        )}
      </Card>

      <Card aria-labelledby="backstory-title">
        <CardTitle id="backstory-title">Backstory</CardTitle>
        <dl className={styles.backstoryList}>
          {BACKSTORY_FIELDS.map(([key, label]) => (
            <div className={sheet?.backstory.keyConnection === key ? styles.keyConnection : undefined} key={key}>
              <dt>
                {label}
                {sheet?.backstory.keyConnection === key ? <span className={styles.star}> {"★"}</span> : null}
              </dt>
              <dd>{sheet ? backstoryValue(sheet, key) : DASH}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
