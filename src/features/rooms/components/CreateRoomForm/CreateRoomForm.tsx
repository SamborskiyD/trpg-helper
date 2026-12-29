"use client";

import { Formik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Alert, Button, Card, CardText, CardTitle, Dropdown, Form, FormikInput, type DropdownOption } from "@/components/ui";
import { DEFAULT_SYSTEM, SYSTEM_IDS, isSystemId } from "@/features/characters/systems/meta";
import { useMessageText } from "@/i18n/use-message-text";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { createRoom } from "../../actions";
import { createRoomSchema } from "../../schemas";
import styles from "./CreateRoomForm.module.css";

type Values = { name: string; system: string };

/** Name + game system; creating a room opens it so the code can be shared right away. */
export function CreateRoomForm() {
  const router = useRouter();
  const t = useTranslations("rooms");
  const systems = useTranslations("systems");
  const messageText = useMessageText();
  const [created, setCreated] = useState(false); // keeps the button busy while navigating
  const options: DropdownOption[] = SYSTEM_IDS.map((id) => ({
    value: id,
    label: systems(`${id}.name`),
    description: systems(`${id}.tagline`),
  }));

  return (
    <Card aria-labelledby="create-room-title">
      <CardTitle id="create-room-title">{t("newTitle")}</CardTitle>
      <CardText>{t("newText")}</CardText>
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
              {banner && !banner.ok ? <Alert tone="error">{messageText(banner.message)}</Alert> : null}
              <FormikInput autoComplete="off" label={t("roomName")} name="name" placeholder={t("roomNamePlaceholder")} />
              <div className={styles.system}>
                <span className={styles.caption}>{systems("label")}</span>
                <Dropdown
                  label={systems("label")}
                  onChange={(next) => isSystemId(next) && setFieldValue("system", next)}
                  options={options}
                  value={values.system}
                />
              </div>
              <Button loading={isSubmitting || created} type="submit">
                {t("create")}
              </Button>
            </Form>
          );
        }}
      </Formik>
    </Card>
  );
}
