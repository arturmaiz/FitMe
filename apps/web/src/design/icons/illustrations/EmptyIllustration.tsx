/** Code-drawn illustration for empty states: a mat with a resting dumbbell. */
export const EmptyIllustration = ({ size = 120 }: { size?: number }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden>
    <circle cx="60" cy="60" r="52" fill="var(--color-surface-2)" />
    <rect x="22" y="74" width="76" height="10" rx="5" fill="var(--color-surface-3)" />
    <rect x="34" y="56" width="52" height="6" rx="3" fill="var(--color-content-muted)" />
    <rect x="28" y="46" width="12" height="26" rx="4" fill="var(--color-accent)" />
    <rect x="80" y="46" width="12" height="26" rx="4" fill="var(--color-accent)" />
    <circle cx="86" cy="30" r="3" fill="var(--color-content-muted)" opacity="0.6" />
    <circle cx="96" cy="38" r="2" fill="var(--color-content-muted)" opacity="0.4" />
  </svg>
);
