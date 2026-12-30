import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Card, CardTitle } from "@/components/ui";
import type { WitcherView } from "../../systems/witcher/localize";
import { STAT_KEYS, type WitcherSheet as Sheet } from "../../systems/witcher/types";
import { WitcherCombat } from "./WitcherCombat";
import { WitcherMagic } from "./WitcherMagic";
import { WitcherSkills } from "./WitcherSkills";
import { WitcherStory } from "./WitcherStory";
import styles from "./WitcherSheet.module.css";

/** A sheet as stored (numbers) together with its words in the chosen language. */
export type WitcherData = { sheet: Sheet; view: WitcherView };

type Props = {
  /** `null` renders the empty (not yet rolled) sheet. */
  data: WitcherData | null;
  name?: string;
  /** Replaces the printed name, e.g. with an input while the character is being created. */
  nameSlot?: ReactNode;
};

const DASH = "—";

const DERIVED = ["stun", "run", "leap", "recovery", "encumbrance", "punch", "kick"] as const;

/** The Witcher TRPG character sheet, laid out like the one in the rulebook (p.326-329). */
export function WitcherSheet({ data, name, nameSlot }: Props) {
  const t = useTranslations("sheet.witcher");
  const tSheet = useTranslations("sheet");
  const stats = useTranslations("stats");
  const sheet = data?.sheet;
  const view = data?.view;

  const facts = [
    { label: t("race"), value: view?.race },
    { label: t("gender"), value: view?.gender },
    { label: t("age"), value: sheet?.age },
    { label: t("reputation"), value: sheet?.reputation },
    { label: t("vigor"), value: sheet?.vigor },
    { label: t("crowns"), value: sheet?.crowns },
  ];

  return (
    <div className={styles.sheet}>
      <div className={styles.columns}>
        <Card className={styles.stack}>
          <div className={styles.field}>
            <span className={styles.caption}>{tSheet("name")}</span>
            {nameSlot ?? <p className={styles.name}>{name || DASH}</p>}
          </div>
          <div className={styles.field}>
            <span className={styles.caption}>{t("profession")}</span>
            <p className={styles.accent}>{view?.profession ?? DASH}</p>
          </div>
          <dl className={styles.facts}>
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value ?? DASH}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.field}>
            <span className={styles.caption}>{t("socialStatus")}</span>
            <p>{view?.socialStatus ?? DASH}</p>
            {view ? <p className={styles.hint}>{view.statusEffects}</p> : null}
          </div>
        </Card>

        <Card aria-labelledby="witcher-traits" className={styles.stack}>
          <CardTitle id="witcher-traits">{t("traits")}</CardTitle>
          {view ? (
            <dl className={styles.list}>
              {view.traits.map((trait) => (
                <div key={trait.name}>
                  <dt>{trait.name}</dt>
                  <dd>{trait.text}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className={styles.hint}>{DASH}</p>
          )}
        </Card>
      </div>

      <Card aria-labelledby="witcher-stats" className={styles.stack}>
        <CardTitle id="witcher-stats">{t("stats")}</CardTitle>
        <div className={styles.statGrid}>
          {STAT_KEYS.map((key) => (
            <div className={styles.box} key={key}>
              <span className={styles.caption}>{t(`statShort.${key}`)}</span>
              <span className={styles.big}>{sheet ? sheet.stats[key] : DASH}</span>
            </div>
          ))}
        </div>

        <CardTitle>{t("derived")}</CardTitle>
        <dl className={styles.derivedGrid}>
          <div>
            <dt>{stats("hp")}</dt>
            <dd>{sheet ? sheet.derived.hp : DASH}</dd>
          </div>
          <div>
            <dt>{stats("sta")}</dt>
            <dd>{sheet ? sheet.derived.sta : DASH}</dd>
          </div>
          {DERIVED.map((key) => (
            <div key={key}>
              <dt>{t(key)}</dt>
              <dd>{sheet ? sheet.derived[key] : DASH}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <WitcherSkills data={data} />
      <WitcherCombat data={data} />
      <WitcherMagic data={data} />
      <WitcherStory data={data} />
    </div>
  );
}
