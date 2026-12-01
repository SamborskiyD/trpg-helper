import { Avatar, Badge } from "@/components/ui";
import { CharacterSheetView } from "@/features/characters/components";
import { SYSTEMS } from "@/features/characters/systems/meta";
import { summarizeSheet } from "@/features/characters/systems/summary";
import type { RosterEntry } from "../../queries";
import { RemovePlayerButton } from "../RoomControls";
import styles from "./RoomRoster.module.css";

/** One collapsible entry per player: summary line closed, the full character sheet open. */
export function RoomRoster({ roomId, entries }: { roomId: string; entries: RosterEntry[] }) {
  return (
    <ul className={styles.list}>
      {entries.map((entry) => {
        const characterName = entry.characterName || "Unnamed";
        const subtitle = summarizeSheet(entry.system, entry.sheet)?.subtitle;
        const showPortrait = SYSTEMS[entry.system].hasPortrait && entry.portraitUrl;

        return (
          <li key={entry.userId}>
            <details className={styles.entry} data-system={entry.system}>
              <summary className={styles.summary}>
                <Avatar name={characterName} size={44} src={entry.portraitUrl} />
                <span className={styles.titles}>
                  <span className={styles.character}>{characterName}</span>
                  <span className={styles.player}>played by {entry.playerName || "a player"}</span>
                </span>
                {subtitle ? <Badge tone="green">{subtitle}</Badge> : null}
              </summary>

              <div className={styles.body}>
                <div className={styles.tools}>
                  <RemovePlayerButton roomId={roomId} userId={entry.userId} />
                </div>
                <CharacterSheetView
                  name={characterName}
                  portraitAction={
                    showPortrait ? (
                      // eslint-disable-next-line @next/next/no-img-element -- user/AI image from Supabase Storage
                      <img alt={`Portrait of ${characterName}`} className={styles.portrait} src={entry.portraitUrl!} />
                    ) : undefined
                  }
                  sheet={entry.sheet}
                  system={entry.system}
                />
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
