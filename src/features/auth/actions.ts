"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath, validateInput, type ActionResult } from "@/lib/validation";
import { loginSchema, signupSchema } from "./schemas";

/**
 * Base URL for links in emails. Prefer the configured site URL; request headers
 * are only a fallback for local development because they are client-controlled.
 */
async function getOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const protocol = headerList.get("x-forwarded-proto") ?? "http";
  return host ? `${protocol}://${host}` : "http://localhost:3000";
}

export async function signInWithPassword(input: unknown): Promise<ActionResult> {
  const parsed = await validateInput(loginSchema, input);
  if ("fieldErrors" in parsed) return { ok: false, fieldErrors: parsed.fieldErrors };

  const { email, password, next } = parsed.values;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Same message for unknown email and wrong password so accounts can't be probed.
    return {
      ok: false,
      message:
        error.code === "email_not_confirmed"
          ? "Confirm your email first — check your inbox for the link."
          : "Invalid email or password.",
    };
  }

  return { ok: true, redirectTo: safeRedirectPath(next) };
}

export async function signUpWithPassword(input: unknown): Promise<ActionResult> {
  const parsed = await validateInput(signupSchema, input);
  if ("fieldErrors" in parsed) return { ok: false, fieldErrors: parsed.fieldErrors };

  const { name, email, password } = parsed.values;
  const supabase = await createClient();
  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: name },
      emailRedirectTo: `${origin}/auth/callback?next=/profile`,
    },
  });

  if (error) {
    return { ok: false, message: "We couldn't create your account. Please try again." };
  }

  // With email confirmation enabled there is no session until the link is opened.
  if (!data.session) {
    return {
      ok: true,
      message: "Check your email — we sent a link to confirm your account.",
    };
  }

  return { ok: true, redirectTo: "/profile" };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
