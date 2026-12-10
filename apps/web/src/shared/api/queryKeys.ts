/** Every TanStack Query key in one place, so invalidation stays consistent across features. */
export const queryKeys = {
  profile: ['profile'] as const,
  healthConditions: ['health-conditions'] as const,
  goals: ['goals'] as const,
  workouts: ['workouts'] as const,
  workout: (id: string) => ['workouts', id] as const,
  bodyMetrics: ['body-metrics'] as const,
  activePlan: ['plan', 'active'] as const,
  planJob: (id: string) => ['plan-jobs', id] as const,
  tier: ['tier'] as const,
  /** Prefix of every progress aggregate; invalidate it whenever a workout is saved. */
  progress: ['progress'] as const,
  progressSummary: ['progress', 'summary'] as const,
  progressDaily: (days: number) => ['progress', 'daily', days] as const,
  progressStrength: (days: number) => ['progress', 'strength', days] as const,
  progressRuns: (days: number) => ['progress', 'runs', days] as const,
  progressMuscles: (days: number) => ['progress', 'muscles', days] as const,
  progressPrs: ['progress', 'prs'] as const,
  milestones: ['progress', 'milestones'] as const,
  notificationPrefs: ['notification-prefs'] as const,
  /** This browser's push subscription (device state, not a table). */
  pushDevice: ['push-device'] as const,
};
