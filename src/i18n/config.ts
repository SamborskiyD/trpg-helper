export const LOCALES = ["en", "uk"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "locale";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Each language under its own name, so it can be found whatever the current one is. */
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", uk: "Українська" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** The first supported language in an Accept-Language header, by the browser's own priority. */
function fromAcceptLanguage(header: string | null | undefined): Locale | undefined {
  return (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const quality = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { language: tag.split("-")[0].toLowerCase(), q: quality ? Number(quality.slice(2)) : 1 };
    })
    .filter((entry) => entry.q > 0)
    .sort((a, b) => b.q - a.q)
    .map((entry) => entry.language)
    .find(isLocale);
}

/**
 * Which language to show: the choice made on this device, else the one saved on the account,
 * else what the browser asks for. All three come from the client, so each is checked.
 */
export function resolveLocale({
  cookie,
  preference,
  acceptLanguage,
}: {
  cookie?: unknown;
  preference?: unknown;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(cookie)) return cookie;
  if (isLocale(preference)) return preference;
  return fromAcceptLanguage(acceptLanguage) ?? DEFAULT_LOCALE;
}

/** Removes the internal locale segment the proxy adds, e.g. "/uk/rooms" -> "/rooms". */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  return isLocale(first) ? `/${rest.join("/")}` : pathname;
}
