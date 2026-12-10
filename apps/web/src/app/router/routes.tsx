import { createBrowserRouter, Navigate } from 'react-router';

import { SignInPage, SignUpPage } from '@features/auth';
import { GoalsPage } from '@features/goals';
import { InjuriesPage } from '@features/injuries';
import { ProfilePage } from '@features/profile';
import { ProgressPage } from '@features/progress';
import { HomePage } from '@features/today';
import { WorkoutEditorPage, WorkoutsPage } from '@features/workout';

import { AppShell } from '../layouts/AppShell';
import { RedirectIfSignedIn, RequireAuth } from './guards/RequireAuth';

export const router = createBrowserRouter([
  {
    element: <RedirectIfSignedIn />,
    children: [
      { path: '/sign-in', element: <SignInPage /> },
      { path: '/sign-up', element: <SignUpPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'workouts', element: <WorkoutsPage /> },
          { path: 'workouts/new', element: <WorkoutEditorPage /> },
          { path: 'workouts/:workoutId', element: <WorkoutEditorPage /> },
          { path: 'progress', element: <ProgressPage /> },
          { path: 'goals', element: <GoalsPage /> },
          { path: 'injuries', element: <InjuriesPage /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
