import { cn } from '@shared/utils/cn';

interface SkeletonProps {
  className?: string;
  shape?: 'rect' | 'circle' | 'text';
}

/**
 * Placeholder block with a CSS-only shimmer (a translated highlight, so it stays on the
 * compositor). Size it with classes that match the real content to avoid layout shift.
 */
export const Skeleton = ({ className, shape = 'rect' }: SkeletonProps) => (
  <span
    aria-hidden
    className={cn(
      'relative block overflow-hidden bg-surface-2',
      shape === 'circle' && 'rounded-full',
      shape === 'rect' && 'rounded-md',
      shape === 'text' && 'h-[1em] rounded-sm',
      className,
    )}
  >
    <span className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-surface-3/70 to-transparent" />
  </span>
);
