import { useTranslations } from "next-intl";
import { Card, CardTitle } from "@/components/ui";
import type { WitcherData } from "./WitcherSheet";
import styles from "./WitcherSheet.module.css";

/** The skill blocks, one per statistic, and the profession's skill tree. */
export function WitcherSkills({ data }: { data: WitcherData | null }) {
  const t = useTranslations("sheet.witcher");
  if (!data) return null;
  const { view } = data;

  return (
    <>
      <Card aria-labelledby="witcher-skills" className={styles.stack}>
        <CardTitle id="witcher-skills">{t("skills")}</CardTitle>
        <p className={styles.defining}>
          <span className={styles.caption}>{t("definingSkill")}</span>
          <span className={styles.accent}>
            {view.definingSkill.name} ({t(`statShort.${view.definingSkill.stat}`)}) {view.definingSkill.level}
          </span>
        </p>
        <div className={styles.skillBlocks}>
          {view.skillGroups.map(({ stat, skills }) => (
            <section key={stat}>
              <h3>{t(`statName.${stat}`)}</h3>
              <dl>
                {skills.map((skill) => (
                  <div className={skill.level > 0 ? undefined : styles.untrained} key={skill.name}>
                    <dt>
                      {skill.name}
                      {skill.inPackage ? <span className={styles.star}> ★</span> : null}
                    </dt>
                    <dd>{skill.level > 0 ? skill.level : ""}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <p className={styles.hint}>{t("packageNote")}</p>
      </Card>

      <Card aria-labelledby="witcher-abilities" className={styles.stack}>
        <CardTitle id="witcher-abilities">{t("abilities")}</CardTitle>
        <dl className={styles.grid}>
          {view.abilities.map(({ branch, names }) => (
            <div key={branch}>
              <dt>{branch}</dt>
              <dd>{names.join(" → ")}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.hint}>{t("abilitiesNote")}</p>
      </Card>
    </>
  );
}
