"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Alert, CopyIcon, IconButton, SparkleIcon, UploadIcon } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { generatePortrait, getCharacterAvatarPrompt, uploadCharacterPortrait } from "../../portrait-actions";
import { AI_PORTRAIT_GENERATION_ENABLED, PORTRAIT_BUCKET } from "../../portraits";
import { PORTRAIT_FILE_EXTENSIONS, validatePortraitFile } from "../../schemas";
import styles from "./PortraitPanel.module.css";

type Notice = { tone: "error" | "success"; text: string } | null;
type Busy = "generate" | "upload" | "copy" | null;

/**
 * The character's portrait: an image, or a placeholder when there isn't one yet.
 *  - No image: the three actions are always visible (there's nothing underneath to hide them).
 *  - An image: the actions float over it, hidden until hovered or focused, so the picture stays clear.
 * Actions: paint one AI portrait (once per character), upload a custom image, or copy the same AI
 * prompt to use with another image tool before uploading the result.
 */
export function PortraitPanel({
  characterId,
  name,
  portraitUrl,
  used,
  limit,
}: {
  characterId: string;
  name: string;
  portraitUrl: string | null;
  /** AI portraits this character has already used, and the most it may ever use. */
  used: number;
  limit: number;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [notice, setNotice] = useState<Notice>(null);

  // Next keeps visited pages alive (hidden); don't show stale state when coming back.
  useLayoutEffect(
    () => () => {
      setBusy(null);
      setNotice(null);
    },
    [],
  );

  // Each notice gets its own 5s on screen, then clears itself.
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const hasPortrait = portraitUrl !== null;
  // The one free AI portrait is only offered while the character has neither used it nor has a
  // picture yet. After that, the icon stays visible but disabled — upload (optionally guided by
  // the same prompt copied for another AI tool) is how the picture changes from then on.
  const canGenerateAi = !hasPortrait && used < limit;
  const busyWithAnything = busy !== null;

  async function generate() {
    setBusy("generate");
    setNotice(null);
    try {
      const result = await generatePortrait(characterId);
      if (result.ok) router.refresh();
      else setNotice({ tone: "error", text: result.message ?? "Couldn't paint a portrait." });
    } catch {
      setNotice({ tone: "error", text: "Couldn't paint a portrait. Please try again." });
    } finally {
      setBusy(null);
    }
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-picking the same file
    if (!file) return;

    const problem = validatePortraitFile(file);
    if (problem) {
      setNotice({ tone: "error", text: problem });
      return;
    }

    setBusy("upload");
    setNotice(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");

      const path = `${user.id}/${crypto.randomUUID()}.${PORTRAIT_FILE_EXTENSIONS[file.type]}`;
      const { error } = await supabase.storage
        .from(PORTRAIT_BUCKET)
        .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (error) throw error;

      const result = await uploadCharacterPortrait(characterId, path);
      if (result.ok) {
        router.refresh();
      } else {
        await supabase.storage.from(PORTRAIT_BUCKET).remove([path]);
        setNotice({ tone: "error", text: result.message ?? "Upload failed." });
      }
    } catch {
      setNotice({ tone: "error", text: "Upload failed. Please try again." });
    } finally {
      setBusy(null);
    }
  }

  async function copyPrompt() {
    setBusy("copy");
    setNotice(null);
    try {
      const result = await getCharacterAvatarPrompt(characterId);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      await navigator.clipboard.writeText(result.prompt);
      setNotice({ tone: "success", text: "Prompt copied — paste it into any AI image tool." });
    } catch {
      setNotice({ tone: "error", text: "Couldn't copy the prompt. Please try again." });
    } finally {
      setBusy(null);
    }
  }

  // The AI button always shows the sparkle mark — while generating, the big spinner in the
  // placeholder (or the disabled state once there's a picture) already carries the "busy" signal.
  const actions = (
    <>
      {AI_PORTRAIT_GENERATION_ENABLED ? (
        <IconButton
          aria-busy={busy === "generate" || undefined}
          disabled={!canGenerateAi || busyWithAnything}
          label="Generate avatar"
          onClick={generate}
        >
          <SparkleIcon size={18} />
        </IconButton>
      ) : null}
      <IconButton
        aria-busy={busy === "upload" || undefined}
        disabled={busyWithAnything}
        label="Upload image"
        onClick={() => inputRef.current?.click()}
      >
        {busy === "upload" ? <span className={styles.spinner} /> : <UploadIcon size={18} />}
      </IconButton>
      <IconButton
        aria-busy={busy === "copy" || undefined}
        disabled={busyWithAnything}
        label="Copy AI prompt"
        onClick={copyPrompt}
      >
        {busy === "copy" ? <span className={styles.spinner} /> : <CopyIcon size={18} />}
      </IconButton>
    </>
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.frame}>
        {hasPortrait ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- user/AI image from Supabase Storage */}
            <img alt={`Portrait of ${name || "the character"}`} className={styles.image} src={portraitUrl} />
            <div className={styles.overlay}>{actions}</div>
          </>
        ) : (
          <div className={styles.placeholder}>
            {busy === "generate" ? (
              <span aria-hidden="true" className={styles.bigSpinner} />
            ) : null}
            <div className={styles.actions}>{actions}</div>
          </div>
        )}
      </div>

      <input
        accept="image/jpeg,image/png,image/webp"
        aria-label="Upload a portrait image"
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
