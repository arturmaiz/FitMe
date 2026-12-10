import { type ReactNode } from 'react';

interface SkeletonRegionProps {
  /** Announced once to screen readers, e.g. "Loading…". */
  label: string;
  className?: string;
  children: ReactNode;
}

/** Wraps a skeleton layout so assistive tech hears one "loading" message, not every block. */
export const SkeletonRegion = ({ label, className, children }: SkeletonRegionProps) => (
  <div role="status" aria-busy aria-label={label} className={className}>
    {children}
  </div>
);
