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
};
