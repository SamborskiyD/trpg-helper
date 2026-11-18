import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import styles from "./IconButton.module.css";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  /** Required: icon-only buttons need an accessible name. */
  label: string;
  tone?: "neutral" | "primary";
};

export function IconButton({
  label,
  tone = "neutral",
  className,
  type = "button",
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      aria-label={label}
      className={cx(styles.button, tone === "primary" && styles.primary, className)}
      title={label}
      type={type}
    >
      {children}
    </button>
  );
}
