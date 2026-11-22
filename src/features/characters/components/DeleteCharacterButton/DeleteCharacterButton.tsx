"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { Alert, Button } from "@/components/ui";
import { deleteCharacter } from "../../actions";
import styles from "./DeleteCharacterButton.module.css";

export function DeleteCharacterButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function remove() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteCharacter(id); // redirects on success
        if (result && !result.ok) setError(result.message ?? "Couldn't delete this character.");
      } catch (caught) {
        unstable_rethrow(caught); // let Next's redirect()/notFound() pass through
        setError("Couldn't delete this character. Please try again.");
      }
    });
  }

  if (!confirming) {
    return (
      <Button onClick={() => setConfirming(true)} variant="danger">
        Delete
      </Button>
    );
  }

  return (
    <span className={styles.confirm}>
      <Button loading={pending} onClick={remove} variant="danger">
        Yes, delete
      </Button>
      <Button disabled={pending} onClick={() => setConfirming(false)} variant="ghost">
        Cancel
      </Button>
      {error ? <Alert tone="error">{error}</Alert> : null}
    </span>
  );
}
