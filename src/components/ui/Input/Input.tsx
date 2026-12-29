"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { useTranslations } from "next-intl";
import { cx } from "@/lib/cx";
import { EyeIcon, EyeOffIcon } from "../Icons/Icons";
import styles from "./Input.module.css";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  error?: string;
  hint?: string;
  id?: string;
  /** Hide the label visually (it stays available to screen readers). */
  hideLabel?: boolean;
};

/** Labelled text input. Password fields get a button that shows or hides what's typed. */
export function Input({ label, error, hint, id, hideLabel, className, type, ...rest }: InputProps) {
  const t = useTranslations("common");
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const isPassword = type === "password";
  const [revealed, setRevealed] = useState(false);

  const input = (
    <input
      {...rest}
      aria-describedby={error || hint ? messageId : undefined}
      aria-invalid={error ? true : undefined}
      className={cx(styles.input, isPassword && styles.withToggle, error && styles.invalid)}
      id={inputId}
      type={isPassword && revealed ? "text" : type}
    />
  );

  return (
    <div className={cx(styles.field, className)}>
      <label className={cx(styles.label, hideLabel && styles.srOnly)} htmlFor={inputId}>
        {label}
      </label>
      {isPassword ? (
        <div className={styles.control}>
          {input}
          <button
            aria-label={revealed ? t("hidePassword") : t("showPassword")}
            aria-pressed={revealed}
            className={styles.toggle}
            onClick={() => setRevealed((value) => !value)}
            type="button"
          >
            {revealed ? <EyeIcon size={18} /> : <EyeOffIcon size={18} />}
          </button>
        </div>
      ) : (
        input
      )}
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
