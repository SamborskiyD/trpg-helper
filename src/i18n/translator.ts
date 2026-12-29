import { createTranslator } from "next-intl";
import en from "../../messages/en.json";
import uk from "../../messages/uk.json";
import type { Locale } from "./config";

const MESSAGES: Record<Locale, typeof en> = { en, uk };

/** Translator for code that runs outside a page render (route handlers, PDF builders). */
export const translatorFor = (locale: Locale) => createTranslator({ locale, messages: MESSAGES[locale] });
