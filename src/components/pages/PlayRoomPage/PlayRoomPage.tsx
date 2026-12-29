import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/widgets";
import { EmptyState, Loading, PageHeader } from "@/components/ui";
import { CreateRoomForm, JoinedRooms, JoinRoomForm, RoomCard } from "@/features/rooms/components";
import { listJoinedRooms, listOwnedRooms } from "@/features/rooms/queries";
import styles from "./PlayRoomPage.module.css";

/** One page for everything room-related: create or join at the top, then both lists of rooms. */
export function PlayRoomPage() {
  const t = useTranslations("rooms");

  return (
    <AppShell>
      <PageHeader title={t("title")} />
      <div className={styles.layout}>
        <div className={styles.forms}>
          <CreateRoomForm />
          <JoinRoomForm />
        </div>

        <section aria-labelledby="my-rooms-title" className={styles.section}>
          <h2 className={styles.title} id="my-rooms-title">
            {t("myRooms")}
          </h2>
          <Suspense fallback={<Loading>{t("loadingMine")}</Loading>}>
            <MyRooms />
          </Suspense>
        </section>

        <section aria-labelledby="joined-rooms-title" className={styles.section}>
          <h2 className={styles.title} id="joined-rooms-title">
            {t("joinedRooms")}
          </h2>
          <Suspense fallback={<Loading>{t("loadingJoined")}</Loading>}>
            <JoinedRoomsSection />
          </Suspense>
        </section>
      </div>
    </AppShell>
  );
}

async function MyRooms() {
  const rooms = await listOwnedRooms();

  if (rooms.length === 0) {
    const t = await getTranslations("rooms");
    return <EmptyState title={t("noRoomsTitle")}>{t("noRoomsText")}</EmptyState>;
  }

  return (
    <ul className={styles.grid}>
      {rooms.map((room) => (
        <li key={room.id}>
          <RoomCard room={room} />
        </li>
      ))}
    </ul>
  );
}

async function JoinedRoomsSection() {
  const rooms = await listJoinedRooms();

  if (rooms.length === 0) {
    const t = await getTranslations("rooms");
    return <EmptyState title={t("noJoinedTitle")}>{t("noJoinedText")}</EmptyState>;
  }

  return <JoinedRooms rooms={rooms} />;
}
