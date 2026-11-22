import Link from "next/link";
import { Avatar, Badge } from "@/components/ui";
import { SYSTEMS } from "../../systems/meta";
import { summarizeSheet } from "../../systems/summary";
import type { CharacterRecord } from "../../queries";
import styles from "./CharacterCard.module.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function CharacterCard({ character }: { character: CharacterRecord }) {
  const summary = summarizeSheet(character.system, character.sheet);
  const system = SYSTEMS[character.system];

  return (
    <Link className={styles.card} href={`/characters/${character.id}`}>
      <div className={styles.head}>
        <span className={styles.logo}>
          {character.portraitUrl ? (
            <Avatar name={character.name} size={48} src={character.portraitUrl} />
          ) : (
            system.logo(36)
          )}
        </span>
        <div className={styles.titles}>
          <h3 className={styles.name}>{character.name || "Unnamed mouse"}</h3>
          {summary ? <Badge tone="green">{summary.subtitle}</Badge> : null}
        </div>
      </div>

      {summary ? (
        <dl className={styles.stats}>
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
