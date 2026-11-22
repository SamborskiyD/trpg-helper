import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import type { ButtonVariant } from "../Button/Button";
import buttonStyles from "../Button/Button.module.css";

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  fullWidth?: boolean;
};

/** A link that looks exactly like <Button>, for navigation actions. */
export function ButtonLink({ variant = "primary", fullWidth, className, ...rest }: ButtonLinkProps) {
  return (
    <Link
      {...rest}
      className={cx(buttonStyles.button, buttonStyles[variant], fullWidth && buttonStyles.full, className)}
    />
  );
}
