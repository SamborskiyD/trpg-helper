import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, resolveLocale } from "@/i18n/config";
import { getSupabaseEnv } from "@/lib/supabase/env";

/** Route handlers live outside `app/[locale]`, so their paths are never rewritten. */
const isRouteHandler = (pathname: string) =>
  pathname.startsWith("/auth/") || /^\/characters\/[^/]+\/export$/.test(pathname);

export async function proxy(request: NextRequest) {
  const { url, key } = getSupabaseEnv();

  // Session cookies and cache headers Supabase wants on whichever response goes out.
  let pendingCookies: Array<{ name: string; value: string; options: CookieOptions }> = [];
  let pendingHeaders: Record<string, string> = {};

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        pendingCookies = [...pendingCookies, ...cookiesToSet];
        pendingHeaders = { ...pendingHeaders, ...headers };
      },
    },
  });

  const withSession = (response: NextResponse) => {
    for (const { name, value, options } of pendingCookies) {
      response.cookies.set(name, value, options);
    }
    for (const [name, value] of Object.entries(pendingHeaders)) {
      response.headers.set(name, value);
    }
    return response;
  };

  // Optimistic check only (JWT claims). Pages still verify with getUser().
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const { pathname, search } = request.nextUrl;

  const isProtected =
    pathname === "/" ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/characters") ||
    pathname.startsWith("/rooms");

  if (!signedIn && isProtected) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("next", pathname + search);
    return withSession(NextResponse.redirect(loginUrl));
  }

  if (signedIn && (pathname === "/login" || pathname === "/signup")) {
    return withSession(NextResponse.redirect(new URL("/", request.url)));
  }

  if (isRouteHandler(pathname)) return withSession(NextResponse.next({ request }));

  // URLs carry no locale; the matching `app/[locale]` tree is picked here.
  const locale = resolveLocale({
    cookie: request.cookies.get(LOCALE_COOKIE)?.value,
    preference: data?.claims.user_metadata?.locale,
    acceptLanguage: request.headers.get("accept-language"),
  });
  const localized = request.nextUrl.clone();
  localized.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;

  return withSession(NextResponse.rewrite(localized, { request }));
}

export const config = {
  matcher: ["/((?!_next/|__nextjs|favicon.ico|manifest.webmanifest|sw.js|offline.html|icons/).*)"],
};
