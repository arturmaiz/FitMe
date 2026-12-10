import { createStorageStore } from '@shared/utils/storageStore';

import { activeWorkoutSchema } from '../model/activeWorkout.schema';

/** The guided workout in progress on this device, if any. Survives reloads and closed tabs. */
export const activeWorkoutStore = createStorageStore(
  'hayde.activeWorkout.v1',
  activeWorkoutSchema.nullable(),
  null,
);
