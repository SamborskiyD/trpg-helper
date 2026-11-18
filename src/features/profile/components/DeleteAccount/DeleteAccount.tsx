"use client";

import { useState, useTransition } from "react";
import { Alert, Button } from "@/components/ui";
import { deleteAccount } from "../../actions";
import styles from "./DeleteAccount.module.css";

export function DeleteAccount() {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <Button onClick={() => setConfirming(true)} variant="danger">
        Delete account
      </Button>
    );
  }

  return (
    <div className={styles.confirm}>
      <Alert tone="error">
        This permanently deletes your account and all saved characters. It cannot be undone.
      </Alert>
      <div className={styles.actions}>
        <Button
          loading={pending}
          onClick={() => startTransition(() => deleteAccount())}
          variant="danger"
        >
          Yes, delete everything
        </Button>
        <Button disabled={pending} onClick={() => setConfirming(false)} variant="ghost">
          Cancel
        </Button>
      </div>
    </div>
  );
}
