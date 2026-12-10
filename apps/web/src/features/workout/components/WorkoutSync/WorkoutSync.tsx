import { useWorkoutSync } from '../../hooks/useWorkoutSync';

/** Renders nothing; keeps finished workouts flowing from the offline outbox to the server. */
export const WorkoutSync = () => {
  useWorkoutSync();
  return null;
};
