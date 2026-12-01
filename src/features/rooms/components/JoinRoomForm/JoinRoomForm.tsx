"use client";

import { Formik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Badge, Button, ButtonLink, Card, CardText, CardTitle, Dropdown, Form, FormikInput } from "@/components/ui";
import { SYSTEMS } from "@/features/characters/systems/meta";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { findRoom, joinRoom, type FindRoomResult } from "../../actions";
import { ROOM_CODE_LENGTH, roomCodeSchema } from "../../schemas";
import styles from "./JoinRoomForm.module.css";

type Found = Extract<FindRoomResult, { ok: true }> & { code: string };

/** Step 1: type the code. Step 2: pick which of your characters (of the room's system) joins. */
export function JoinRoomForm() {
  const router = useRouter();
  const [found, setFound] = useState<Found | null>(null);
  const [characterId, setCharacterId] = useState("");
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joinedRoom, setJoinedRoom] = useState<string | null>(null);
  const [session, setSession] = useState(0); // bumping this remounts step 1 (clears the code)

  async function join() {
    if (!found) return;
    setJoining(true);
    setError(null);
    try {
      const result = await joinRoom({ code: found.code, characterId });
      if (result.ok) {
        setJoinedRoom(found.room.name);
        setFound(null);
        setSession((n) => n + 1);
        router.refresh();
      } else {
        setError(result.message ?? result.fieldErrors?.characterId ?? "We couldn't join this room.");
      }
    } catch {
      setError("We couldn't join this room. Please try again.");
    } finally {
      setJoining(false);
    }
  }

  return (
    <Card aria-labelledby="join-room-title">
      <CardTitle id="join-room-title">Join a room</CardTitle>
      <CardText>Enter the code your game master sent you.</CardText>

      {joinedRoom ? (
        <Alert tone="success">
          You joined &ldquo;{joinedRoom}&rdquo;. Your game master can now see your character.
        </Alert>
      ) : null}

      {found ? (
        <div className={styles.step}>
          <div className={styles.room}>
            <strong className={styles.roomName}>{found.room.name}</strong>
            <Badge tone="blue">{SYSTEMS[found.room.system].name}</Badge>
          </div>

          {found.characters.length === 0 ? (
            <>
              <Alert tone="info">
                You don&apos;t have a {SYSTEMS[found.room.system].name} character yet. Create one, then come back
                with the same code.
              </Alert>
              <div className={styles.actions}>
                <ButtonLink href={`/characters/new?system=${found.room.system}`}>Create a character</ButtonLink>
                <Button onClick={() => setFound(null)} variant="ghost">
                  Use a different code
                </Button>
              </div>
            </>
          ) : (
            <>
              {error ? <Alert tone="error">{error}</Alert> : null}
              <div className={styles.pick}>
                <span className={styles.caption}>Your character</span>
                <Dropdown
                  label="Character"
                  onChange={setCharacterId}
                  options={found.characters.map((c) => ({ value: c.id, label: c.label }))}
                  value={characterId}
                />
              </div>
              <div className={styles.actions}>
                <Button loading={joining} onClick={join}>
                  Join room
                </Button>
                <Button disabled={joining} onClick={() => setFound(null)} variant="ghost">
                  Use a different code
                </Button>
              </div>
            </>
          )}
        </div>
      ) : (
        <Formik<{ code: string }>
          initialValues={{ code: "" }}
          key={session}
          onSubmit={async (values, helpers) => {
            setJoinedRoom(null);
            setError(null);
            const result = await findRoom(values);
            if (result.ok) {
              setFound({ ...result, code: values.code.trim().toUpperCase() });
              setCharacterId(result.characters[0]?.id ?? "");
            } else {
              applyActionResult(result, helpers);
            }
          }}
          validationSchema={roomCodeSchema}
        >
          {({ isSubmitting, status }) => {
            const banner = status as FormStatus;
            return (
              <Form>
                {banner && !banner.ok ? <Alert tone="error">{banner.message}</Alert> : null}
                <FormikInput
                  autoCapitalize="characters"
                  autoComplete="off"
                  label="Room code"
                  maxLength={ROOM_CODE_LENGTH}
                  name="code"
                  placeholder="ABC123"
                  spellCheck={false}
                />
                <Button loading={isSubmitting} type="submit">
                  Find room
                </Button>
              </Form>
            );
          }}
        </Formik>
      )}
    </Card>
  );
}
