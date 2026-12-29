import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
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

const CHARACTERISTICS = ["str", "con", "siz", "dex", "app", "int", "pow", "edu"] as const;

/** Each key is also the name of its heading in the `sheet.cthulhu` messages. */
const BACKSTORY_FIELDS = [
  "description",
  "ideology",
  "significantPerson",
  "meaningfulLocation",
  "treasuredPossession",
  "trait",
] as const;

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

/**
 * Call of Cthulhu 7th Edition investigator sheet. This system has no portrait slot (see
 * SYSTEMS["call-of-cthulhu"].hasPortrait) and no PDF export yet (no official sheet template on
 * file) — this is the web display only.
 */
export function CallOfCthulhuSheet({ sheet, name, nameSlot }: Props) {
  const t = useTranslations("sheet.cthulhu");
  const tSheet = useTranslations("sheet");
  const stats = useTranslations("stats");
  const skillEntries = sheet ? Object.entries(sheet.skills).sort((a, b) => b[1] - a[1]) : [];

  return (
    <div className={styles.sheet}>
      <div className={styles.top}>
        <Card className={styles.identity}>
          <div className={styles.field}>
            <span className={styles.caption}>{tSheet("name")}</span>
            {nameSlot ?? <p className={styles.name}>{name || DASH}</p>}
          </div>
          <div className={styles.field}>
            <span className={styles.caption}>{t("occupation")}</span>
            <p className={styles.occupation}>{sheet ? sheet.occupation.name : DASH}</p>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>{t("age")}</dt>
              <dd>{sheet ? sheet.age : DASH}</dd>
            </div>
            <div>
              <dt>{t("gender")}</dt>
              <dd>{sheet ? t(sheet.gender) : DASH}</dd>
            </div>
            <div>
              <dt>{t("creditRating")}</dt>
              <dd>{sheet ? sheet.occupation.creditRating : DASH}</dd>
            </div>
          </dl>
        </Card>

        <Card aria-labelledby="derived-title">
          <CardTitle id="derived-title">{t("derived")}</CardTitle>
          <dl className={styles.derivedGrid}>
            <div>
              <dt>{stats("hp")}</dt>
              <dd>{sheet ? sheet.derived.hp : DASH}</dd>
            </div>
            <div>
              <dt>{stats("mp")}</dt>
              <dd>{sheet ? sheet.derived.mp : DASH}</dd>
            </div>
            <div>
              <dt>{stats("san")}</dt>
              <dd>{sheet ? sheet.derived.san : DASH}</dd>
            </div>
            <div>
              <dt>{stats("luck")}</dt>
              <dd>{sheet ? sheet.luck : DASH}</dd>
            </div>
            <div>
              <dt>{t("move")}</dt>
              <dd>{sheet ? sheet.derived.move : DASH}</dd>
            </div>
            <div>
              <dt>{t("damageBonus")}</dt>
              <dd>{sheet ? sheet.derived.damageBonus : DASH}</dd>
            </div>
            <div>
              <dt>{t("build")}</dt>
              <dd>{sheet ? sheet.derived.build : DASH}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card aria-labelledby="characteristics-title">
        <CardTitle id="characteristics-title">{t("characteristics")}</CardTitle>
        <div className={styles.charGrid}>
          {CHARACTERISTICS.map((key) => (
            <div className={styles.charBox} key={key}>
              <span className={styles.charLabel}>{stats(key)}</span>
              <span className={styles.charValue}>{sheet ? sheet.characteristics[key] : DASH}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card aria-labelledby="skills-title">
        <CardTitle id="skills-title">{t("skills")}</CardTitle>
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
          <p className={styles.hint}>{t("noSkills")}</p>
        )}
      </Card>

      <Card aria-labelledby="backstory-title">
        <CardTitle id="backstory-title">{t("backstory")}</CardTitle>
        <dl className={styles.backstoryList}>
          {BACKSTORY_FIELDS.map((key) => (
            <div className={sheet?.backstory.keyConnection === key ? styles.keyConnection : undefined} key={key}>
              <dt>
                {t(key)}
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
