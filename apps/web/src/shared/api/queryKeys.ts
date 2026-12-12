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
  /** Prefix of every nutrition query. */
  /** Which opt-in features are on (the navigation reads it). */
  optIns: ['opt-ins'] as const,
  nutrition: ['nutrition'] as const,
  nutritionSettings: ['nutrition', 'settings'] as const,
  foodLogs: (day: string) => ['nutrition', 'logs', day] as const,
  water: (day: string) => ['nutrition', 'water', day] as const,
  foodSearch: (query: string) => ['nutrition', 'search', query] as const,
  recentFoods: ['nutrition', 'recent'] as const,
  favoriteFoods: ['nutrition', 'favorites'] as const,
  userFoods: ['nutrition', 'user-foods'] as const,
  savedMeals: ['nutrition', 'meals'] as const,
  nutritionTrends: (days: number) => ['nutrition', 'trends', days] as const,
};
