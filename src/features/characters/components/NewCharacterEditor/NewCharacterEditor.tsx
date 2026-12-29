"use client";

import { Formik, type FormikHelpers } from "formik";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Alert, Button, Form, FormikInput, PageHeader } from "@/components/ui";
import type { MessageKey } from "@/i18n/messages";
import { useMessageText } from "@/i18n/use-message-text";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { generateCharacter, saveCharacter } from "../../actions";
import { characterNameSchema } from "../../schemas";
import type { SystemId } from "../../systems/meta";
import type { GeneratedCharacter } from "../../systems/server";
import { CharacterSheetView } from "../CharacterSheetView";

type Values = { name: string };

/** Empty character page: Generate rolls a character, then the user can Save it or roll again. */
export function NewCharacterEditor({ system }: { system: SystemId }) {
  const router = useRouter();
  const t = useTranslations("characters");
  const tSheet = useTranslations("sheet");
  const systems = useTranslations("systems");
  const messageText = useMessageText();
  const [draft, setDraft] = useState<GeneratedCharacter | null>(null);
  const [generating, setGenerating] = useState(false);
  const [saved, setSaved] = useState(false); // blocks a second Save while navigating
  const [error, setError] = useState<MessageKey | null>(null);
  const [session, setSession] = useState(0); // bumping this remounts the form (clears name/touched)

  // Next keeps a visited page alive (hidden) so its state survives navigation. This page is a
  // "new item" flow, so every visit must start empty: reset when the page is hidden/unmounted.
  useLayoutEffect(
    () => () => {
      setDraft(null);
      setGenerating(false);
      setSaved(false);
      setError(null);
      setSession((n) => n + 1);
    },
    [],
  );

  async function generate(nameTouched: boolean, resetForm: FormikHelpers<Values>["resetForm"]) {
    setGenerating(true);
    setError(null);
    try {
      const result = await generateCharacter(system);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setDraft(result.character);
      // Keep a name the user typed; otherwise show the freshly rolled one.
      if (!nameTouched) resetForm({ values: { name: result.character.name } });
    } catch {
      setError("errors.rollFailed");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Formik<Values>
      initialValues={{ name: "" }}
      key={session}
      onSubmit={async (values, helpers) => {
        const result = await saveCharacter({ system, name: values.name, sheet: draft?.sheet });
        if (result.ok && result.id) {
          setSaved(true);
          router.push(`/characters/${result.id}`);
        } else {
          applyActionResult(result, helpers);
        }
      }}
      validationSchema={characterNameSchema}
    >
      {({ isSubmitting, status, touched, resetForm }) => {
        const banner = status as FormStatus;
        const busy = isSubmitting || saved;
        return (
          <Form>
            <PageHeader
              actions={
                draft ? (
                  <>
                    <Button
                      disabled={busy}
                      loading={generating}
                      onClick={() => generate(Boolean(touched.name), resetForm)}
                      variant="secondary"
                    >
                      {t("generateAgain")}
                    </Button>
                    <Button disabled={generating} loading={busy} type="submit">
                      {t("save")}
                    </Button>
                  </>
                ) : (
                  <Button loading={generating} onClick={() => generate(false, resetForm)}>
                    {t("generate")}
                  </Button>
                )
              }
              eyebrow={<Link href={`/?system=${system}`}>← {systems(`${system}.name`)}</Link>}
              title={t("new")}
            />

            {error ? <Alert tone="error">{messageText(error)}</Alert> : null}
            {banner && !banner.ok ? <Alert tone="error">{messageText(banner.message)}</Alert> : null}
            {!draft && !error ? (
              <Alert tone="info">{t("generateHint")}</Alert>
            ) : null}

            <CharacterSheetView
              nameSlot={draft ? <FormikInput autoComplete="off" hideLabel label={tSheet("name")} name="name" /> : undefined}
              sheet={draft?.sheet ?? null}
              system={system}
            />
          </Form>
        );
      }}
    </Formik>
  );
}
