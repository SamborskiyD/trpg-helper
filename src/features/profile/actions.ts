"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from "@/i18n/config";
import { msg } from "@/i18n/messages";
import { createClient } from "@/lib/supabase/server";
import { validateInput, type ActionResult } from "@/lib/validation";
import { PORTRAIT_BUCKET } from "@/features/characters/portraits";
import { AVATAR_BUCKET } from "./avatar-path";
import { changePasswordSchema, displayNameSchema } from "./schemas";

const AVATAR_FILE_PATTERN = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/;

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/profile");
  return { supabase, user };
}

export async function updateDisplayName(input: unknown): Promise<ActionResult> {
  const parsed = await validateInput(displayNameSchema, input);
  if ("fieldErrors" in parsed) return { ok: false, fieldErrors: parsed.fieldErrors };

  const { supabase, user } = await requireUser();
  const { name } = parsed.values;

  const { error } = await supabase.from("users").update({ display_name: name }).eq("id", user.id);
  if (error) return { ok: false, message: msg("errors.saveNameFailed") };

  // Keep auth metadata in step; non-critical if it fails.
  await supabase.auth.updateUser({ data: { display_name: name } });

  return { ok: true, message: msg("status.nameUpdated") };
}

/** Called after the browser has uploaded a new file to the user's own folder. */
export async function saveAvatar(path: unknown): Promise<ActionResult> {
  const { supabase, user } = await requireUser();

  if (
    typeof path !== "string" ||
    !AVATAR_FILE_PATTERN.test(path) ||
    !path.startsWith(`${user.id}/`)
  ) {
    return { ok: false, message: msg("errors.invalidImage") };
  }

  const { data: current } = await supabase
    .from("users")
    .select("avatar_path")
    .eq("id", user.id)
    .maybeSingle();

  const { error } = await supabase.from("users").update({ avatar_path: path }).eq("id", user.id);
  if (error) {
    await supabase.storage.from(AVATAR_BUCKET).remove([path]);
    return { ok: false, message: msg("errors.savePhotoFailed") };
  }

  if (current?.avatar_path && current.avatar_path !== path) {
    await supabase.storage.from(AVATAR_BUCKET).remove([current.avatar_path]);
  }

  return { ok: true, message: msg("status.photoUpdated") };
}

export async function updatePassword(input: unknown): Promise<ActionResult> {
  const parsed = await validateInput(changePasswordSchema, input);
  if ("fieldErrors" in parsed) return { ok: false, fieldErrors: parsed.fieldErrors };

  const { supabase, user } = await requireUser();
  const { currentPassword, password } = parsed.values;

  // Re-check the current password so a hijacked session can't silently change it.
  // Fail closed if the account has no email to verify against.
  if (!user.email) {
    return { ok: false, message: msg("errors.verifyAccountFailed") };
  }
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });
  if (verifyError) {
    return { ok: false, fieldErrors: { currentPassword: msg("errors.wrongCurrentPassword") } };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return {
      ok: false,
      message:
        error.code === "same_password"
          ? msg("errors.samePassword")
          : msg("errors.updatePasswordFailed"),
    };
  }

  return { ok: true, message: msg("status.passwordUpdated") };
}

/** Remembers the language on this device (cookie) and on the account (for other devices). */
export async function updateLocale(locale: unknown): Promise<ActionResult> {
  if (!isLocale(locale)) return { ok: false, message: msg("errors.generic") };

  const { supabase } = await requireUser();
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
  });
  // Non-critical: the cookie above already switches this device.
  await supabase.auth.updateUser({ data: { locale } });

  return { ok: true };
}

export async function deleteAccount(): Promise<void> {
  const { supabase, user } = await requireUser();

  // Clear the pointer first so a failed delete below can't leave it dangling,
  // then remove files (Storage objects are not removed by the database cascade).
  await supabase.from("users").update({ avatar_path: null }).eq("id", user.id);

  // list() is paged, so keep going until each folder is empty (bounded for safety).
  for (const bucket of [AVATAR_BUCKET, PORTRAIT_BUCKET]) {
    for (let page = 0; page < 20; page++) {
      const { data: files } = await supabase.storage.from(bucket).list(user.id, { limit: 100 });
      if (!files?.length) break;
      const { error: removeError } = await supabase.storage
        .from(bucket)
        .remove(files.map((f) => `${user.id}/${f.name}`));
      if (removeError) break;
    }
  }

  const { error } = await supabase.rpc("delete_my_account");
  if (error) redirect("/profile?error=delete");

  // The user no longer exists server-side; just clear the local session cookies.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?deleted=1");
}
