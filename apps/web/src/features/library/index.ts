import { lazy } from 'react';

// Public API of the `library` feature. Other layers import from here only.

/** Route page, code-split: it loads when the route is first visited. */
export const LibraryPage = lazy(() => import('./pages/LibraryPage/LibraryPage'));
