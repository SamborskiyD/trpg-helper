"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Alert, Button } from "@/components/ui";
import type { MessageKey } from "@/i18n/messages";
import { useMessageText } from "@/i18n/use-message-text";
import { deleteCharacter } from "../../actions";
import styles from "./DeleteCharacterButton.module.css";

export function DeleteCharacterButton({ id }: { id: string }) {
  const t = useTranslations("characters");
  const common = useTranslations("common");
  const messageText = useMessageText();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const [pending, startTransition] = useTransition();

  function remove() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteCharacter(id); // redirects on success
        if (result && !result.ok) setError(result.message ?? "errors.deleteCharacterFailed");
      } catch (caught) {
        unstable_rethrow(caught); // let Next's redirect()/notFound() pass through
        setError("errors.deleteCharacterFailed");
      }
    });
  }

  if (!confirming) {
    return (
      <Button onClick={() => setConfirming(true)} variant="danger">
        {t("delete")}
      </Button>
    );
  }

  return (
    <span className={styles.confirm}>
      <Button loading={pending} onClick={remove} variant="danger">
        {t("deleteConfirm")}
      </Button>
      <Button disabled={pending} onClick={() => setConfirming(false)} variant="ghost">
        {common("cancel")}
      </Button>
      {error ? <Alert tone="error">{messageText(error)}</Alert> : null}
    </span>
  );
}
