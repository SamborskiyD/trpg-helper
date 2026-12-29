"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Alert, Button, CheckIcon, CopyIcon } from "@/components/ui";
import { useMessageText } from "@/i18n/use-message-text";
import type { ActionResult } from "@/lib/validation";
import { deleteRoom, leaveRoom, removeMember } from "../../actions";
import styles from "./RoomControls.module.css";

const POLL_MS = 10_000;

/** Re-fetches the page on an interval while the tab is visible, so new players show up on their own. */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}

/** The room code, big, with a button that copies it. */
export function CopyCode({ code }: { code: string }) {
  const t = useTranslations("rooms");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 3000);
    } catch {
      // Clipboard blocked: the code is still on screen to read out.
    }
  }

  return (
    <div className={styles.code}>
      <span aria-label={t("codeAria", { code: code.split("").join(" ") })} className={styles.tiles} role="img">
        {code.split("").map((character, index) => (
          <span aria-hidden="true" className={styles.tile} key={index}>
            {character}
          </span>
        ))}
      </span>
      <Button onClick={copy} variant="secondary">
        {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
        {copied ? t("copied") : t("copyCode")}
      </Button>
    </div>
  );
}

function ConfirmActionButton({
  label,
  confirmLabel,
  run,
  variant = "danger",
}: {
  label: string;
  confirmLabel: string;
  /** May redirect (e.g. after deleting); otherwise returns a result. */
  run: () => Promise<ActionResult | void>;
  variant?: "danger" | "secondary" | "ghost";
}) {
  const router = useRouter();
  const common = useTranslations("common");
  const messageText = useMessageText();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirm() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await run();
        if (result && !result.ok) {
          setError(result.message ?? "errors.generic");
          return;
        }
        setConfirming(false);
        router.refresh();
      } catch (caught) {
        unstable_rethrow(caught); // let Next's redirect()/notFound() pass through
        setError("errors.generic");
      }
    });
  }

  if (!confirming) {
    return (
      <Button onClick={() => setConfirming(true)} variant={variant}>
        {label}
      </Button>
    );
  }

  return (
    <span className={styles.confirm}>
      <Button loading={pending} onClick={confirm} variant="danger">
        {confirmLabel}
      </Button>
      <Button disabled={pending} onClick={() => setConfirming(false)} variant="ghost">
        {common("cancel")}
      </Button>
      {error ? <Alert tone="error">{messageText(error)}</Alert> : null}
    </span>
  );
}

export function DeleteRoomButton({ id }: { id: string }) {
  const t = useTranslations("rooms");

  return (
    <ConfirmActionButton confirmLabel={t("deleteRoomConfirm")} label={t("deleteRoom")} run={() => deleteRoom(id)} />
  );
}

export function RemovePlayerButton({ roomId, userId }: { roomId: string; userId: string }) {
  const t = useTranslations("rooms");

  return (
    <ConfirmActionButton
      confirmLabel={t("removeConfirm")}
      label={t("removePlayer")}
      run={() => removeMember(roomId, userId)}
      variant="ghost"
    />
  );
}

export function LeaveRoomButton({ roomId }: { roomId: string }) {
  const t = useTranslations("rooms");

  return (
    <ConfirmActionButton
      confirmLabel={t("leaveConfirm")}
      label={t("leave")}
      run={() => leaveRoom(roomId)}
      variant="ghost"
    />
  );
}
