"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/authed";
import { validateInput, type ActionResult } from "@/lib/validation";
import { PORTRAIT_BUCKET } from "./portraits";
import { characterIdSchema, saveCharacterSchema } from "./schemas";
import { generateForSystem, validateSheet, type GeneratedCharacter } from "./systems/server";
import { isSystemId, type SystemId } from "./systems/meta";

export type GenerateResult =
  | { ok: true; character: GeneratedCharacter }
  | { ok: false; message: string };

/** Rolls a new character on the server. Nothing is stored until the user saves. */
export async function generateCharacter(system: unknown): Promise<GenerateResult> {
  await requireUser("/characters/new");
  if (!isSystemId(system)) return { ok: false, message: "Unknown game system." };
  return { ok: true, character: generateForSystem(system) };
}

export type SaveResult = ActionResult & { id?: string };

export async function saveCharacter(input: unknown): Promise<SaveResult> {
  const { supabase, user } = await requireUser("/characters/new");

  const parsed = await validateInput(saveCharacterSchema, input);
  if ("fieldErrors" in parsed) {
    // Only the name has a visible field; anything else is a problem with the roll itself.
    const { name: nameError, ...others } = parsed.fieldErrors;
    return {
      ok: false,
      fieldErrors: nameError ? { name: nameError } : undefined,
      message: Object.keys(others).length ? "This character sheet is not valid. Generate it again." : undefined,
    };
  }

  const { system, name, sheet } = parsed.values;
  const cleanSheet = validateSheet(system as SystemId, sheet);
  if (!cleanSheet) return { ok: false, message: "This character sheet is not valid. Generate it again." };

  const { data, error } = await supabase
    .from("character_sheets")
    .insert({ user_id: user.id, system_type: system, name, stats_json: cleanSheet })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, message: "We couldn't save your character. Please try again." };
  }
  return { ok: true, id: data.id };
}

/** Redirects home on success; returns a failure result if the delete didn't go through. */
export async function deleteCharacter(id: unknown): Promise<ActionResult | void> {
  const { supabase, user } = await requireUser("/");

  const valid = await characterIdSchema.isValid(id);
  if (!valid) redirect("/");

  const { data, error } = await supabase
    .from("character_sheets")
    .delete()
    .eq("id", id as string)
    .eq("user_id", user.id)
    .select("system_type, avatar_path")
    .maybeSingle();

  if (error) return { ok: false, message: "We couldn't delete this character. Please try again." };

  // Storage files are not removed by the row delete.
  if (data?.avatar_path) {
    await supabase.storage.from(PORTRAIT_BUCKET).remove([data.avatar_path]);
  }

  redirect(data?.system_type ? `/?system=${data.system_type}` : "/");
}
