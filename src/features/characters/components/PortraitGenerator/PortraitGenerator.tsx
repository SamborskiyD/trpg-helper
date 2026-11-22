"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { Alert, Button } from "@/components/ui";
import { generatePortrait } from "../../portrait-actions";
import styles from "./PortraitGenerator.module.css";

/** Button that asks the server to paint an AI portrait for a saved character. */
export function PortraitGenerator({
  characterId,
  hasPortrait,
  used,
  limit,
}: {
  characterId: string;
  hasPortrait: boolean;
  /** Portraits this character has already used, and the most it may ever use. */
  used: number;
  limit: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Next keeps visited pages alive (hidden); don't show a stale error when coming back.
  useLayoutEffect(
    () => () => {
      setBusy(false);
      setError(null);
    },
    [],
  );

  async function paint() {
    setBusy(true);
    setError(null);
    try {
      const result = await generatePortrait(characterId);
      if (result.ok) router.refresh();
      else setError(result.message ?? "Couldn't paint a portrait.");
    } catch {
      setError("Couldn't paint a portrait. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const remaining = Math.max(0, limit - used);

  return (
    <div className={styles.wrapper}>
      <Button disabled={remaining === 0} loading={busy} onClick={paint} variant="secondary">
        {busy ? "Painting… (can take a few seconds)" : hasPortrait ? "Paint a new portrait" : "Paint a portrait"}
      </Button>
      <p className={styles.usage}>
        {remaining === 0
          ? `All ${limit} portraits used for this character.`
          : `${used} of ${limit} portraits used.`}
      </p>
      {error ? <Alert tone="error">{error}</Alert> : null}
    </div>
  );
}
