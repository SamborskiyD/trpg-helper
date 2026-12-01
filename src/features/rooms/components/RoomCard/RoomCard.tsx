import Link from "next/link";
import { SYSTEMS } from "@/features/characters/systems/meta";
import type { OwnedRoom } from "../../queries";
import styles from "./RoomCard.module.css";

export function RoomCard({ room }: { room: OwnedRoom }) {
  return (
    <Link className={styles.card} data-system={room.system} href={`/rooms/${room.id}`}>
      <div className={styles.head}>
        <h3 className={styles.name}>{room.name}</h3>
        <p className={styles.system}>{SYSTEMS[room.system].name}</p>
      </div>
      <p className={styles.code}>{room.code}</p>
      <p className={styles.meta}>
        {room.memberCount} {room.memberCount === 1 ? "player" : "players"}
      </p>
    </Link>
  );
}
