import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "./server";

/**
 * Supabase client for the signed-in user, or a redirect to /login.
 *
 * `connection()` marks the call as request-time: validating the session reads
 * the current time, which Cache Components does not allow during prerender.
 */
export async function requireUser(nextPath = "/") {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return { supabase, user };
}
