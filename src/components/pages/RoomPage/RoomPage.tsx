import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/widgets";
import { Badge, Card, CardText, CardTitle, EmptyState, Loading, PageHeader } from "@/components/ui";
import { AutoRefresh, CopyCode, DeleteRoomButton, RoomRoster } from "@/features/rooms/components";
import { getOwnedRoom, getRoomRoster } from "@/features/rooms/queries";
import { uuidSchema } from "@/features/rooms/schemas";
import styles from "./RoomPage.module.css";

type Params = Promise<{ id: string }>;

export function RoomPage({ params }: { params: Params }) {
  const t = useTranslations("rooms");

  return (
    <AppShell>
      <Suspense fallback={<Loading>{t("loadingRoom")}</Loading>}>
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
  const t = await getTranslations("rooms");
  const systems = await getTranslations("systems");

  return (
    <>
      <AutoRefresh />
      <PageHeader
        actions={<DeleteRoomButton id={room.id} />}
        eyebrow={<Link href="/rooms">← {t("title")}</Link>}
        title={room.name}
      />

      <div className={styles.layout}>
        <Card aria-labelledby="room-code-title">
          <CardTitle id="room-code-title">{t("codeTitle")}</CardTitle>
          <CardText>{t("codeText")}</CardText>
          <div className={styles.codeRow}>
            <CopyCode code={room.code} />
            <Badge tone="blue">{systems(`${room.system}.name`)}</Badge>
          </div>
        </Card>

        <section aria-labelledby="players-title" className={styles.players}>
          <h2 className={styles.title} id="players-title">
            {t("players")}
            <span className={styles.count}>{roster.length}</span>
          </h2>
          {roster.length === 0 ? (
            <EmptyState title={t("waitingTitle")}>{t("waitingText")}</EmptyState>
          ) : (
            <RoomRoster entries={roster} roomId={room.id} />
          )}
        </section>
      </div>
    </>
  );
}
