"use server";

import { randomUUID } from "node:crypto";
import { generateImage, ImageGenerationError, type ImageGenerationErrorCode } from "@/lib/image-generation";
import { requireUser } from "@/lib/supabase/authed";
import type { ActionResult } from "@/lib/validation";
import { PORTRAIT_BUCKET, PORTRAITS_PER_CHARACTER } from "./portraits";
import { characterIdSchema } from "./schemas";
import { buildAvatarPrompt } from "./systems/avatar";
import { isSystemId } from "./systems/meta";

/** Portraits per user per rolling 24h. Image generation is billed per image, so this caps the cost per user. */
const DAILY_LIMIT = Math.max(1, Number.parseInt(process.env.PORTRAIT_DAILY_LIMIT ?? "", 10) || 5);

const FAILED = "We couldn't paint a portrait right now. Please try again.";

/** What the user sees for each provider failure (details stay in the server log). */
const PROVIDER_MESSAGES: Partial<Record<ImageGenerationErrorCode, string>> = {
  not_configured: "Portrait painting isn't set up on this server yet.",
  billing: "Portrait painting needs a paid plan with the image provider, and this server's account is still on the free tier.",
  capacity: "The painter is out of paint for today. Please try again later.",
  blocked: "The painter couldn't paint this one. Try again for a different result.",
};

const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

/**
 * Generates an AI portrait from a character's sheet and stores it.
 * The prompt is built on the server from stored, validated sheet data only.
 */
export async function generatePortrait(characterId: unknown): Promise<ActionResult> {
  const { supabase, user } = await requireUser("/");

  if (!(await characterIdSchema.isValid(characterId))) {
    return { ok: false, message: "Character not found." };
  }

  const { data: row } = await supabase
    .from("character_sheets")
    .select("system_type, stats_json, avatar_path")
    .eq("id", characterId as string)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!row || !isSystemId(row.system_type)) return { ok: false, message: "Character not found." };

  const prompt = buildAvatarPrompt(row.system_type, row.stats_json);
  if (!prompt) return { ok: false, message: "This character sheet can't be turned into a portrait." };

  // Reserve a slot (per-character and daily limits) before spending any image quota.
  const { data: slotId, error: slotError } = await supabase.rpc("reserve_portrait_slot", {
    p_character_id: characterId as string,
    p_character_limit: PORTRAITS_PER_CHARACTER,
    p_daily_limit: DAILY_LIMIT,
  });
  if (slotError || typeof slotId !== "string") {
    const reason = slotError?.message ?? "";
    // Check the per-character error first: its name contains the daily-limit one.
    if (reason.includes("character_portrait_limit_reached")) {
      return {
        ok: false,
        message: `This character has used all ${PORTRAITS_PER_CHARACTER} of its portraits.`,
      };
    }
    if (reason.includes("portrait_limit_reached")) {
      return { ok: false, message: `You can paint ${DAILY_LIMIT} portraits a day. Try again tomorrow.` };
    }
    if (reason.includes("character_not_found")) return { ok: false, message: "Character not found." };
    return { ok: false, message: FAILED };
  }
  const refund = () => supabase.rpc("refund_portrait_slot", { p_id: slotId });

  let image;
  try {
    image = await generateImage(prompt);
  } catch (error) {
    await refund(); // not the user's fault: give the slot back
    if (error instanceof ImageGenerationError) {
      const message = PROVIDER_MESSAGES[error.code];
      if (message) return { ok: false, message };
    }
    return { ok: false, message: FAILED };
  }

  const path = `${user.id}/${randomUUID()}.${EXTENSIONS[image.mimeType]}`;
  const { error: uploadError } = await supabase.storage
    .from(PORTRAIT_BUCKET)
    .upload(path, image.bytes, { contentType: image.mimeType, cacheControl: "31536000" });
  if (uploadError) {
    await refund();
    return { ok: false, message: FAILED };
  }

  const { error: saveError } = await supabase
    .from("character_sheets")
    .update({ avatar_path: path })
    .eq("id", characterId as string)
    .eq("user_id", user.id);
  if (saveError) {
    await supabase.storage.from(PORTRAIT_BUCKET).remove([path]);
    await refund();
    return { ok: false, message: FAILED };
  }

  // Replace the previous portrait file, if any.
  if (row.avatar_path) {
    await supabase.storage.from(PORTRAIT_BUCKET).remove([row.avatar_path]);
  }

  return { ok: true, message: "Portrait ready." };
}
