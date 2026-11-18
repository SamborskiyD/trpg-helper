import { connection } from "next/server";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { AVATAR_BUCKET } from "./avatar-path";

export type Profile = {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
};

/** Returns the signed-in user's profile, or null when signed out. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  // Session validation reads the current time, so this must run at request time,
  // never during prerender (Cache Components rejects Date.now() otherwise).
  await connection();

  const supabase = await createClient();
  // getUser() validates the JWT with the auth server — safe for authorization.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: row } = await supabase
    .from("users")
    .select("display_name, avatar_path")
    .eq("id", user.id)
    .maybeSingle();

  const email = user.email ?? "";
  const avatarUrl = row?.avatar_path
    ? supabase.storage.from(AVATAR_BUCKET).getPublicUrl(row.avatar_path).data.publicUrl
    : null;

  return {
    id: user.id,
    email,
    displayName: row?.display_name?.trim() || email.split("@")[0] || "Traveller",
    avatarUrl,
  };
});
