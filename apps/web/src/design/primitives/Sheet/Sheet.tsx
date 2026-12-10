import { lazy, Suspense } from 'react';

import type { SheetProps } from './SheetDrawer';

const SheetDrawer = lazy(() => import('./SheetDrawer'));

/**
 * Bottom sheet: drag to dismiss with velocity-based snapping (vaul). The overlay's opacity, and so
 * its blur, follows the drag. Focus is trapped while open. vaul loads on first use, so it stays out
 * of the initial bundle.
 */
export const Sheet = (props: SheetProps) => (
  <Suspense fallback={props.trigger ?? null}>
    <SheetDrawer {...props} />
  </Suspense>
);
