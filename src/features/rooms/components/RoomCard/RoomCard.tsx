import Link from "next/link";
import { useTranslations } from "next-intl";
import type { OwnedRoom } from "../../queries";
import styles from "./RoomCard.module.css";

export function RoomCard({ room }: { room: OwnedRoom }) {
  const t = useTranslations("rooms");
  const systems = useTranslations("systems");

  return (
    <Link className={styles.card} data-system={room.system} href={`/rooms/${room.id}`}>
      <div className={styles.head}>
        <h3 className={styles.name}>{room.name}</h3>
        <p className={styles.system}>{systems(`${room.system}.name`)}</p>
      </div>
      <p className={styles.code}>{room.code}</p>
      <p className={styles.meta}>{t("playerCount", { count: room.memberCount })}</p>
    </Link>
  );
}
