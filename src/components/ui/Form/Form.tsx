"use client";

import { Form as FormikForm } from "formik";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import styles from "./Form.module.css";

/** Formik <Form> with the project's standard vertical layout. */
export function Form({ className, ...rest }: ComponentProps<typeof FormikForm>) {
  return <FormikForm noValidate {...rest} className={cx(styles.form, className)} />;
}
