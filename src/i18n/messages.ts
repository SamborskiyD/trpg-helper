import type messages from "../../messages/en.json";

/**
 * What server actions and validation schemas return instead of text: the key of a message,
 * translated by whoever displays it.
 */
export type MessageKey =
  | `errors.${keyof typeof messages.errors}`
  | `status.${keyof typeof messages.status}`;

/** Type-checks a message key where the target only expects a string (e.g. Yup messages). */
export const msg = (key: MessageKey) => key;
