"use client";

import { Form, Formik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, CheckIcon, CloseIcon, FormikInput, IconButton, PencilIcon } from "@/components/ui";
import { applyActionResult, type FormStatus } from "@/lib/formik-helpers";
import { updateDisplayName } from "../../actions";
import { displayNameSchema } from "../../schemas";
import styles from "./NameEditor.module.css";

/** Shows the user's name with a pencil; clicking it swaps in an inline edit form. */
export function NameEditor({ name }: { name: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  if (!editing) {
    return (
      <div className={styles.view}>
        <p className={styles.name}>{name}</p>
        <IconButton label="Edit name" onClick={() => setEditing(true)}>
          <PencilIcon size={18} />
        </IconButton>
      </div>
    );
  }

  return (
    <Formik
      initialValues={{ name }}
      onSubmit={async (values, helpers) => {
        const result = await updateDisplayName(values);
        applyActionResult(result, helpers);
        if (result.ok) {
          setEditing(false);
          router.refresh();
        }
      }}
      validationSchema={displayNameSchema}
    >
      {({ isSubmitting, status, resetForm }) => {
        const banner = status as FormStatus;
        return (
          <Form className={styles.form} noValidate>
            <div className={styles.row}>
              <FormikInput
                autoComplete="nickname"
                autoFocus
                className={styles.input}
                hideLabel
                label="Display name"
                name="name"
              />
              <IconButton disabled={isSubmitting} label="Save name" tone="primary" type="submit">
                <CheckIcon size={18} />
              </IconButton>
              <IconButton
                disabled={isSubmitting}
                label="Cancel"
                onClick={() => {
                  resetForm();
                  setEditing(false);
                }}
              >
                <CloseIcon size={18} />
              </IconButton>
            </div>
            {banner && !banner.ok ? <Alert tone="error">{banner.message}</Alert> : null}
          </Form>
        );
      }}
    </Formik>
  );
}
