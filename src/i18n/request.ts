import { getRequestConfig } from "next-intl/server";
import * as rootParams from "next/root-params";
import { DEFAULT_LOCALE, isLocale } from "./config";

/**
 * The locale comes from the [locale] root segment that the proxy adds, not from a cookie read
 * during rendering, so page shells can still be prerendered once per language.
 */
export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());
  const resolved = isLocale(requested) ? requested : DEFAULT_LOCALE;

  return {
    locale: resolved,
    messages: (await import(`../../messages/${resolved}.json`)).default,
    timeZone: "UTC",
  };
});
