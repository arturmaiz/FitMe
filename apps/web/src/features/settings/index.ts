import { lazy } from 'react';

// Public API of the `settings` feature. Other layers import from here only.

/** Route page, code-split: it loads when the route is first visited. */
export const ProfilePage = lazy(() => import('./pages/ProfilePage/ProfilePage'));
