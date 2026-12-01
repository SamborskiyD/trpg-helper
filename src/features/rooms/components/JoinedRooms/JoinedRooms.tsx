import { SYSTEMS } from "@/features/characters/systems/meta";
import type { JoinedRoom } from "../../queries";
import { LeaveRoomButton } from "../RoomControls";
import styles from "./JoinedRooms.module.css";

/** Rooms the signed-in user has joined as a player. */
export function JoinedRooms({ rooms }: { rooms: JoinedRoom[] }) {
  return (
    <ul className={styles.list}>
      {rooms.map((room) => (
        <li className={styles.item} data-system={room.system} key={room.roomId}>
          <div className={styles.info}>
            <strong className={styles.name}>{room.roomName}</strong>
            <span className={styles.character}>
              {SYSTEMS[room.system].name}, playing {room.characterName}
            </span>
          </div>
          <LeaveRoomButton roomId={room.roomId} />
        </li>
      ))}
    </ul>
  );
}
