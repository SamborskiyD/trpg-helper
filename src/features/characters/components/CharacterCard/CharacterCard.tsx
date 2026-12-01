import Link from "next/link";
import { Avatar } from "@/components/ui";
import { summarizeSheet } from "../../systems/summary";
import type { CharacterRecord } from "../../queries";
import styles from "./CharacterCard.module.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function CharacterCard({ character }: { character: CharacterRecord }) {
  const summary = summarizeSheet(character.system, character.sheet);

  return (
    <Link className={styles.card} data-system={character.system} href={`/characters/${character.id}`}>
      <div className={styles.head}>
        <span className={styles.logo}>
          {character.portraitUrl ? (
            <Avatar name={character.name} size={48} src={character.portraitUrl} />
          ) : null}
        </span>
        <div className={styles.titles}>
          <h3 className={styles.name}>{character.name || "Unnamed character"}</h3>
          {summary ? <p className={styles.subtitle}>{summary.subtitle}</p> : null}
        </div>
      </div>

      {summary ? (
        <dl className={styles.stats} style={{ "--stat-count": summary.stats.length } as React.CSSProperties}>
          {summary.stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={styles.broken}>Sheet unavailable</p>
      )}

      <p className={styles.date}>Created {dateFormat.format(new Date(character.createdAt))}</p>
    </Link>
  );
}
