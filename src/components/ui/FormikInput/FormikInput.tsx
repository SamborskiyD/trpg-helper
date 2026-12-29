"use client";

import { useField } from "formik";
import { useMessageText } from "@/i18n/use-message-text";
import { Input, type InputProps } from "../Input/Input";

/** Input wired to the surrounding Formik form; shows its error (a message key) once touched. */
export function FormikInput({
  name,
  ...rest
}: Omit<InputProps, "name" | "value" | "onChange" | "onBlur" | "error"> & { name: string }) {
  const [field, meta] = useField(name);
  const messageText = useMessageText();
  return <Input {...rest} {...field} error={meta.touched ? messageText(meta.error) : undefined} />;
}
