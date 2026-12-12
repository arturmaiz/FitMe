import { createBrowserRouter, Navigate } from 'react-router';

import { SignInPage, SignUpPage } from '@features/auth';

import { AppShell } from '../layouts/AppShell';
import { RedirectIfSignedIn, RequireAuth } from './guards/RequireAuth';

// Signed-in pages load on demand, so the sign-in screen ships only the code it needs.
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
        path: 'onboarding',
        lazy: async () => ({ Component: (await import('@features/onboarding')).OnboardingPage }),
      },
      {
        // Lazy, so the profile feature it reads stays out of the entry chunk.
        lazy: async () => ({
          Component: (await import('./guards/RequireOnboarding')).RequireOnboarding,
        }),
        children: [
          {
            element: <AppShell />,
            children: [
              {
                index: true,
                lazy: async () => ({ Component: (await import('@features/today')).HomePage }),
              },
              {
                path: 'plan',
                lazy: async () => ({ Component: (await import('@features/plan')).PlanPage }),
              },
              {
                path: 'plan/building/:jobId',
                lazy: async () => ({
                  Component: (await import('@features/plan')).PlanBuildingPage,
                }),
              },
              {
                path: 'train/:sessionId',
                lazy: async () => ({
                  Component: (await import('@features/workout')).GuidedWorkoutPage,
                }),
              },
              {
                path: 'workouts',
                lazy: async () => ({ Component: (await import('@features/workout')).WorkoutsPage }),
              },
              {
                path: 'workouts/new',
                lazy: async () => ({
                  Component: (await import('@features/workout')).WorkoutEditorPage,
                }),
              },
              {
                path: 'workouts/:workoutId',
                lazy: async () => ({
                  Component: (await import('@features/workout')).WorkoutEditorPage,
                }),
              },
              {
                path: 'library',
                lazy: async () => ({ Component: (await import('@features/library')).LibraryPage }),
              },
              {
                path: 'library/:exerciseId',
                lazy: async () => ({ Component: (await import('@features/library')).ExercisePage }),
              },
              {
                path: 'progress',
                lazy: async () => ({
                  Component: (await import('@features/progress')).ProgressPage,
                }),
              },
              {
                path: 'coach',
                lazy: async () => ({ Component: (await import('@features/coach')).CoachPage }),
              },
              {
                path: 'nutrition',
                lazy: async () => ({
                  Component: (await import('@features/nutrition')).NutritionPage,
                }),
              },
              {
                path: 'goals',
                lazy: async () => ({ Component: (await import('@features/goals')).GoalsPage }),
              },
              {
                path: 'injuries',
                lazy: async () => ({
                  Component: (await import('@features/injuries')).InjuriesPage,
                }),
              },
              {
                path: 'profile',
                lazy: async () => ({ Component: (await import('@features/profile')).ProfilePage }),
              },
            ],
          },
        ],
      },
    ],
  },
  // Dev-only design system showcase; open to signed-out users so it works without a backend.
  ...(import.meta.env.DEV
    ? [
        {
          path: '/design',
          lazy: async () => ({
            Component: (await import('@features/design-showcase')).DesignShowcasePage,
          }),
        },
        {
          path: '/dev/pose-editor',
          lazy: async () => ({
            Component: (await import('@modules/exercise-player')).LazyPoseEditor,
          }),
        },
      ]
    : []),
  { path: '*', element: <Navigate to="/" replace /> },
]);
