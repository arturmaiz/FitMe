import { lazy } from 'react';

// Public API of the `progress` feature. Other layers import from here only.

/** Route page, code-split: it loads when the route is first visited. */
export const ProgressPage = lazy(() => import('./pages/ProgressPage/ProgressPage'));
