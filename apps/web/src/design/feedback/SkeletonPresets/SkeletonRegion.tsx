import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import type { ReactNode } from 'react';

interface SkeletonRegionProps {
  children: ReactNode;
  className?: string;
}

/** Wraps a skeleton layout: announces loading once and hides the shapes from assistive tech. */
export const SkeletonRegion = ({ children, className }: SkeletonRegionProps) => (
  <div role="status" aria-live="polite" className={cn('w-full', className)}>
    <span className="sr-only">{t('common.loading')}</span>
    {children}
  </div>
);
