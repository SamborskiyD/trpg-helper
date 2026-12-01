import { Suspense } from "react";
import { AppShell } from "@/components/widgets";
import { EmptyState, Loading, PageHeader } from "@/components/ui";
import { CreateRoomForm, JoinedRooms, JoinRoomForm, RoomCard } from "@/features/rooms/components";
import { listJoinedRooms, listOwnedRooms } from "@/features/rooms/queries";
import styles from "./PlayRoomPage.module.css";

/** One page for everything room-related: create or join at the top, then both lists of rooms. */
export function PlayRoomPage() {
  return (
    <AppShell>
      <PageHeader title="Play Room" />
      <div className={styles.layout}>
        <div className={styles.forms}>
          <CreateRoomForm />
          <JoinRoomForm />
        </div>

        <section aria-labelledby="my-rooms-title" className={styles.section}>
          <h2 className={styles.title} id="my-rooms-title">
            My rooms
          </h2>
          <Suspense fallback={<Loading>Loading your rooms…</Loading>}>
            <MyRooms />
          </Suspense>
        </section>

        <section aria-labelledby="joined-rooms-title" className={styles.section}>
          <h2 className={styles.title} id="joined-rooms-title">
            Joined rooms
          </h2>
          <Suspense fallback={<Loading>Loading joined rooms…</Loading>}>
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
    return <EmptyState title="No rooms yet">Create a room above, then send its code to your players.</EmptyState>;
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
    return <EmptyState title="No joined rooms">Enter a code from your game master above to join a room.</EmptyState>;
  }

  return <JoinedRooms rooms={rooms} />;
}
