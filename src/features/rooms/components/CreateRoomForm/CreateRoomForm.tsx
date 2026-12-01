"use client";

import { Formik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button, Card, CardText, CardTitle, Dropdown, Form, FormikInput, type DropdownOption } from "@/components/ui";
import { DEFAULT_SYSTEM, SYSTEM_IDS, SYSTEMS, isSystemId } from "@/features/characters/systems/meta";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { createRoom } from "../../actions";
import { createRoomSchema } from "../../schemas";
import styles from "./CreateRoomForm.module.css";

type Values = { name: string; system: string };

const OPTIONS: DropdownOption[] = SYSTEM_IDS.map((id) => ({
  value: id,
  label: SYSTEMS[id].name,
  description: SYSTEMS[id].tagline,
}));

/** Name + game system; creating a room opens it so the code can be shared right away. */
export function CreateRoomForm() {
  const router = useRouter();
  const [created, setCreated] = useState(false); // keeps the button busy while navigating

  return (
    <Card aria-labelledby="create-room-title">
      <CardTitle id="create-room-title">New room</CardTitle>
      <CardText>Pick a game system and name your table. You&apos;ll get a code to share with your players.</CardText>
      <Formik<Values>
        initialValues={{ name: "", system: DEFAULT_SYSTEM }}
        onSubmit={async (values, helpers) => {
          const result = await createRoom(values);
          if (result.ok && result.id) {
            setCreated(true);
            router.push(`/rooms/${result.id}`);
          } else {
            applyActionResult(result, helpers);
          }
        }}
        validationSchema={createRoomSchema}
      >
        {({ isSubmitting, status, values, setFieldValue }) => {
          const banner = status as FormStatus;
          return (
            <Form>
              {banner && !banner.ok ? <Alert tone="error">{banner.message}</Alert> : null}
              <FormikInput autoComplete="off" label="Room name" name="name" placeholder="Friday night campaign" />
              <div className={styles.system}>
                <span className={styles.caption}>Game system</span>
                <Dropdown
                  label="Game system"
                  onChange={(next) => isSystemId(next) && setFieldValue("system", next)}
                  options={OPTIONS}
                  value={values.system}
                />
              </div>
              <Button loading={isSubmitting || created} type="submit">
                Create room
              </Button>
            </Form>
          );
        }}
      </Formik>
    </Card>
  );
}
