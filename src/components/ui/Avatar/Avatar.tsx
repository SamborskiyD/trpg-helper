import { cx } from "@/lib/cx";
import styles from "./Avatar.module.css";

export function Avatar({
  name,
  src,
  size = 40,
  className,
}: {
  name: string;
  src: string | null;
  size?: number;
  className?: string;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const style = { width: size, height: size, fontSize: size * 0.42 };

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- user-uploaded image served from Supabase Storage
      <img
        alt=""
        className={cx(styles.avatar, className)}
        height={size}
        src={src}
        style={style}
        width={size}
      />
    );
  }

  return (
    <span aria-hidden="true" className={cx(styles.avatar, styles.fallback, className)} style={style}>
      {initial}
    </span>
  );
}
