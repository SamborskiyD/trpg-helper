import Link from "next/link";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Avatar } from "@/components/ui";
import { summarizeSheet } from "../../systems/summary";
import type { CharacterRecord } from "../../queries";
import styles from "./CharacterCard.module.css";

export function CharacterCard({ character }: { character: CharacterRecord }) {
  const locale = useLocale();
  const format = useFormatter();
  const t = useTranslations("characters");
  const stats = useTranslations("stats");
  const summary = summarizeSheet(character.system, character.sheet, locale);

  return (
    <Link className={styles.card} data-system={character.system} href={`/characters/${character.id}`}>
      <div className={styles.head}>
        <span className={styles.logo}>
          {character.portraitUrl ? (
            <Avatar name={character.name} size={48} src={character.portraitUrl} />
          ) : null}
        </span>
        <div className={styles.titles}>
          <h3 className={styles.name}>{character.name || t("unnamed")}</h3>
          {summary ? <p className={styles.subtitle}>{summary.subtitle}</p> : null}
        </div>
      </div>

      {summary ? (
        <dl className={styles.stats} style={{ "--stat-count": summary.stats.length } as React.CSSProperties}>
          {summary.stats.map((stat) => (
            <div key={stat.key}>
              <dt>{stats(stat.key)}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={styles.broken}>{t("unavailable")}</p>
      )}

      <p className={styles.date}>
        {t("created", { date: format.dateTime(new Date(character.createdAt), { dateStyle: "medium" }) })}
      </p>
    </Link>
  );
}
