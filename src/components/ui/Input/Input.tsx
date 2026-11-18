import { useId, type InputHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import styles from "./Input.module.css";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  error?: string;
  hint?: string;
  id?: string;
  /** Hide the label visually (it stays available to screen readers). */
  hideLabel?: boolean;
};

/** Labelled text input. Borderless and outline-free; focus shows as a soft ring. */
export function Input({ label, error, hint, id, hideLabel, className, ...rest }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  return (
    <div className={cx(styles.field, className)}>
      <label className={cx(styles.label, hideLabel && styles.srOnly)} htmlFor={inputId}>
        {label}
      </label>
      <input
        {...rest}
        aria-describedby={error || hint ? messageId : undefined}
        aria-invalid={error ? true : undefined}
        className={cx(styles.input, error && styles.invalid)}
        id={inputId}
      />
      {error ? (
        <p className={styles.error} id={messageId}>
          {error}
        </p>
      ) : hint ? (
        <p className={styles.hint} id={messageId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
