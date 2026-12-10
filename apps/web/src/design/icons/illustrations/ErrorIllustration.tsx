/** Code-drawn illustration for error states: a tangled resistance band. */
export const ErrorIllustration = ({ size = 120 }: { size?: number }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden>
    <circle cx="60" cy="60" r="52" fill="var(--color-surface-2)" />
    <path
      d="M30 70c10-30 30 10 40-16s20 18 22 4"
      fill="none"
      stroke="var(--color-danger)"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <circle cx="30" cy="70" r="7" fill="var(--color-content-muted)" />
    <circle cx="92" cy="58" r="7" fill="var(--color-content-muted)" />
    <path
      d="M58 30v10M58 46v2"
      stroke="var(--color-warning)"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);
