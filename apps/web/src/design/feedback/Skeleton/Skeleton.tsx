import { type CSSProperties } from 'react';

import { cn } from '@shared/utils/cn';

interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
}

/**
 * A placeholder block with a CSS-only shimmer (a translating highlight, so it stays on the
 * compositor). Size and shape come from `className`; compose them to mirror the real layout.
 */
export const Skeleton = ({ className, style }: SkeletonProps) => (
  <span
    aria-hidden
    style={style}
    className={cn(
      'bg-surface-2 relative block overflow-hidden rounded-lg',
      'after:animate-shimmer after:absolute after:inset-0 after:bg-linear-to-r after:from-transparent after:via-[oklch(from_var(--color-content-primary)_l_c_h/0.06)] after:to-transparent',
      'motion-reduce:after:hidden',
      className,
    )}
  />
);
