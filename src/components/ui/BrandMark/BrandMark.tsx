/** The app mark: a die face. Decorative; always paired with the app name. */
export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg aria-hidden="true" height={size} viewBox="0 0 40 40" width={size}>
      <rect fill="var(--ink)" height="36" rx="8" width="36" x="2" y="2" />
      <circle cx="12.5" cy="12.5" fill="#fff" r="3.2" />
      <circle cx="20" cy="20" fill="#fff" r="3.2" />
      <circle cx="27.5" cy="27.5" fill="#fff" r="3.2" />
    </svg>
  );
}
