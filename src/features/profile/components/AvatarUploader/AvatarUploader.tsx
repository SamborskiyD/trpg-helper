"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Avatar, UploadIcon } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { saveAvatar } from "../../actions";
import { AVATAR_BUCKET } from "../../avatar-path";
import { AVATAR_EXTENSIONS, validateAvatarFile } from "../../schemas";
import styles from "./AvatarUploader.module.css";

type Notice = { tone: "error" | "success"; text: string } | null;

/** Avatar that doubles as the upload button: an upload icon appears on hover/focus. */
export function AvatarUploader({
  userId,
  name,
  avatarUrl,
}: {
  userId: string;
  name: string;
  avatarUrl: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-picking the same file
    if (!file) return;

    const problem = validateAvatarFile(file);
    if (problem) {
      setNotice({ tone: "error", text: problem });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const supabase = createClient();
      const path = `${userId}/${crypto.randomUUID()}.${AVATAR_EXTENSIONS[file.type]}`;
      const { error } = await supabase.storage
        .from(AVATAR_BUCKET)
        .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (error) throw error;

      const result = await saveAvatar(path);
      if (result.ok) {
        router.refresh();
      } else {
        setNotice({ tone: "error", text: result.message ?? "Upload failed." });
      }
    } catch {
      setNotice({ tone: "error", text: "Upload failed. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <button
        aria-busy={busy || undefined}
        aria-label="Upload a new profile photo"
        className={styles.trigger}
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        type="button"
      >
        <Avatar name={name} size={136} src={avatarUrl} />
        <span aria-hidden="true" className={styles.overlay} data-busy={busy || undefined}>
          {busy ? <span className={styles.spinner} /> : <UploadIcon size={30} />}
        </span>
      </button>
      <input
        accept="image/jpeg,image/png,image/webp"
        className={styles.file}
        onChange={handleFile}
        ref={inputRef}
        tabIndex={-1}
        type="file"
      />
      {notice ? <Alert tone={notice.tone}>{notice.text}</Alert> : null}
    </div>
  );
}
