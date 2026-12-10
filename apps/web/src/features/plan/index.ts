import { lazy } from 'react';

// Public API of the `plan` feature. Other layers import from here only.

/** Route page, code-split: it loads when the route is first visited. */
export const PlanPage = lazy(() => import('./pages/PlanPage/PlanPage'));
