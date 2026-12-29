import type messages from "../messages/en.json";
import type { Locale as AppLocale } from "./i18n/config";

// Makes every translation key and locale type-checked.
declare module "next-intl" {
  interface AppConfig {
    Locale: AppLocale;
    Messages: typeof messages;
  }
}
