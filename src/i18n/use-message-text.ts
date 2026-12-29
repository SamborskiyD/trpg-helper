import { useTranslations } from "next-intl";
import { NAME_MAX_LENGTH, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/features/auth/schemas";
import { PORTRAITS_PER_CHARACTER } from "@/features/characters/portraits";
import { CHARACTER_NAME_MAX } from "@/features/characters/schemas";
import { ROOM_CODE_LENGTH, ROOM_NAME_MAX } from "@/features/rooms/schemas";
import type { MessageKey } from "./messages";

/** Limits that messages mention; kept here so the JSON files never repeat a number. */
const VALUES = {
  passwordMin: PASSWORD_MIN_LENGTH,
  passwordMax: PASSWORD_MAX_LENGTH,
  nameMax: NAME_MAX_LENGTH,
  characterNameMax: CHARACTER_NAME_MAX,
  roomNameMax: ROOM_NAME_MAX,
  codeLength: ROOM_CODE_LENGTH,
  portraits: PORTRAITS_PER_CHARACTER,
};

/** Turns a message key from a server action or schema into text in the current language. */
export function useMessageText() {
  const t = useTranslations();

  return (key: string | undefined): string | undefined => {
    if (!key) return undefined;
    // Anything that isn't one of our keys (e.g. a default Yup message) gets a generic error.
    const known = key as MessageKey;
    return t.has(known) ? t(known, VALUES) : t("errors.generic");
  };
}
