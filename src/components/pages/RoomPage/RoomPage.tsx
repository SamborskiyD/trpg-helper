import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/widgets";
import { Badge, Card, CardText, CardTitle, EmptyState, Loading, PageHeader } from "@/components/ui";
import { SYSTEMS } from "@/features/characters/systems/meta";
import { AutoRefresh, CopyCode, DeleteRoomButton, RoomRoster } from "@/features/rooms/components";
import { getOwnedRoom, getRoomRoster } from "@/features/rooms/queries";
import { uuidSchema } from "@/features/rooms/schemas";
import styles from "./RoomPage.module.css";

type Params = Promise<{ id: string }>;

export function RoomPage({ params }: { params: Params }) {
  return (
    <AppShell>
      <Suspense fallback={<Loading>Loading the room…</Loading>}>
        <RoomContent params={params} />
      </Suspense>
    </AppShell>
  );
}

async function RoomContent({ params }: { params: Params }) {
  const { id } = await params;
  if (!(await uuidSchema.isValid(id))) notFound();

  const room = await getOwnedRoom(id);
  if (!room) notFound();

  const roster = await getRoomRoster(room.id);

  return (
    <>
      <AutoRefresh />
      <PageHeader
        actions={<DeleteRoomButton id={room.id} />}
        eyebrow={<Link href="/rooms">← Play Room</Link>}
        title={room.name}
      />

      <div className={styles.layout}>
        <Card aria-labelledby="room-code-title">
          <CardTitle id="room-code-title">Room code</CardTitle>
          <CardText>Send this code to your players. They enter it on the Play Room page to join.</CardText>
          <div className={styles.codeRow}>
            <CopyCode code={room.code} />
            <Badge tone="blue">{SYSTEMS[room.system].name}</Badge>
          </div>
        </Card>

        <section aria-labelledby="players-title" className={styles.players}>
          <h2 className={styles.title} id="players-title">
            Players
            <span className={styles.count}>{roster.length}</span>
          </h2>
          {roster.length === 0 ? (
            <EmptyState title="Waiting for players">
              Nobody has joined yet. This list updates on its own when they do.
            </EmptyState>
          ) : (
            <RoomRoster entries={roster} roomId={room.id} />
          )}
        </section>
      </div>
    </>
  );
}
