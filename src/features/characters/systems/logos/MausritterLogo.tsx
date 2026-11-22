/** Original mouse-head mark used for the Mausritter entry (not the official game logo). */
export function MausritterLogo({ size = 40 }: { size?: number }) {
  return (
    <svg aria-hidden="true" height={size} viewBox="0 0 40 40" width={size}>
      <rect fill="var(--green)" height="40" rx="12" width="40" />
      <circle cx="12.5" cy="13.5" fill="var(--orange)" r="6" />
      <circle cx="27.5" cy="13.5" fill="var(--orange)" r="6" />
      <circle cx="12.5" cy="13.5" fill="#fff4e2" r="3.2" />
      <circle cx="27.5" cy="13.5" fill="#fff4e2" r="3.2" />
      <ellipse cx="20" cy="23.5" fill="#fff4e2" rx="10" ry="9.5" />
      <circle cx="16.2" cy="21.5" fill="var(--ink)" r="1.4" />
      <circle cx="23.8" cy="21.5" fill="var(--ink)" r="1.4" />
      <ellipse cx="20" cy="26" fill="var(--orange-deep)" rx="1.8" ry="1.3" />
      <path d="M20 27.3v1.6M17.6 29.6c1 .8 1.8 1 2.4 1s1.4-.2 2.4-1" fill="none" stroke="var(--ink)" strokeLinecap="round" strokeWidth="1" />
    </svg>
  );
}
