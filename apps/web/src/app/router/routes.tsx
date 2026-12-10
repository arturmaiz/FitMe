import { createBrowserRouter, type RouteObject } from 'react-router';

import { SplashLoader } from '@design/loaders';
import { LibraryPage } from '@features/library';
import { PlanPage } from '@features/plan';
import { ProgressPage } from '@features/progress';
import { ProfilePage } from '@features/settings';
import { HomePage } from '@features/today';

import { AppShell } from '../layouts/AppShell';
import { NotFound } from './NotFound';
import { RouteError } from './RouteError';

/** Dev-only design system showcase. `import.meta.env.DEV` is false in builds, so it is dropped. */
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/design',
        hydrateFallbackElement: <SplashLoader />,
        lazy: async () => {
          const { DesignShowcasePage } = await import('@design/showcase/DesignShowcasePage');
          return { Component: DesignShowcasePage };
        },
      },
    ]
  : [];

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/plan', element: <PlanPage /> },
      { path: '/progress', element: <ProgressPage /> },
      { path: '/library', element: <LibraryPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  ...devRoutes,
]);
