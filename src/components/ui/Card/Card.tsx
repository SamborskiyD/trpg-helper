import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import styles from "./Card.module.css";

type CardProps = HTMLAttributes<HTMLElement> & {
  tone?: "default" | "danger";
};

export function Card({ tone = "default", className, ...rest }: CardProps) {
  return <section {...rest} className={cx(styles.card, tone === "danger" && styles.danger, className)} />;
}

export function CardTitle({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 className={styles.title} id={id}>
      {children}
    </h2>
  );
}

export function CardText({ children }: { children: React.ReactNode }) {
  return <p className={styles.text}>{children}</p>;
}
