import { cn } from '@shared/utils/cn';

interface SpinnerProps {
  /** Announced to screen readers. Pass an empty string when a parent already announces it. */
  label: string;
  size?: number;
  className?: string;
}

/** Rotating arc. Rotation is a transform, so it stays on the compositor. */
export const Spinner = ({ label, size = 20, className }: SpinnerProps) => (
  <span role={label === '' ? undefined : 'status'} className={cn('inline-grid', className)}>
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="animate-spin [animation-duration:800ms]"
      aria-hidden
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.25}
        strokeWidth={3}
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
    {label !== '' && <span className="sr-only">{label}</span>}
  </span>
);
