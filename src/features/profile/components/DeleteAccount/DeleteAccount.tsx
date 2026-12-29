"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Alert, Button } from "@/components/ui";
import { deleteAccount } from "../../actions";
import styles from "./DeleteAccount.module.css";

export function DeleteAccount() {
  const t = useTranslations("profile");
  const common = useTranslations("common");
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <Button onClick={() => setConfirming(true)} variant="danger">
        {t("deleteTitle")}
      </Button>
    );
  }

  return (
    <div className={styles.confirm}>
      <Alert tone="error">{t("deleteWarning")}</Alert>
      <div className={styles.actions}>
        <Button
          loading={pending}
          onClick={() => startTransition(() => deleteAccount())}
          variant="danger"
        >
          {t("deleteConfirm")}
        </Button>
        <Button disabled={pending} onClick={() => setConfirming(false)} variant="ghost">
          {common("cancel")}
        </Button>
      </div>
    </div>
  );
}
