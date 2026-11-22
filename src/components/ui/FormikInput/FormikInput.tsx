"use client";

import { useField } from "formik";
import { Input, type InputProps } from "../Input/Input";

/** Input wired to the surrounding Formik form; shows its error once touched. */
export function FormikInput({
  name,
  ...rest
}: Omit<InputProps, "name" | "value" | "onChange" | "onBlur" | "error"> & { name: string }) {
  const [field, meta] = useField(name);
  return <Input {...rest} {...field} error={meta.touched ? meta.error : undefined} />;
}
