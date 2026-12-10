import { z } from 'zod';

import { workoutLogInputSchema, type WorkoutLogInput } from '@hayde/domain';

import { createStorageStore } from '@shared/utils/storageStore';

import { saveWorkoutLog } from './workout.api';

/**
 * Finished workouts wait here until the server has them. Each entry keeps its client-generated
 * id, so sending it twice (a retry after a lost response) updates the same row instead of
 * duplicating it. Entries are per user: another account signing in on this device never sends
 * them.
 */
const outboxEntrySchema = z.object({
  id: z.uuid(),
  userId: z.string(),
  input: workoutLogInputSchema,
  queuedAt: z.number(),
  attempts: z.number().int().min(0),
});

export type OutboxEntry = z.infer<typeof outboxEntrySchema>;

const EMPTY: OutboxEntry[] = [];

export const outboxStore = createStorageStore(
  'hayde.workoutOutbox.v1',
  z.array(outboxEntrySchema),
  EMPTY,
);

const without = (id: string) => outboxStore.get().filter((entry) => entry.id !== id);

export const enqueueWorkout = (id: string, userId: string, input: WorkoutLogInput): void => {
  outboxStore.set([...without(id), { id, userId, input, queuedAt: Date.now(), attempts: 0 }]);
};

let running: Promise<number> | null = null;

/**
 * Sends the user's queued workouts, oldest first. Resolves with how many were saved. Concurrent
 * calls share one run. A failed entry stays queued (with its attempt count) for the next run.
 */
export const flushOutbox = (userId: string): Promise<number> => {
  running ??= (async () => {
    let saved = 0;
    try {
      const mine = outboxStore
        .get()
        .filter((entry) => entry.userId === userId)
        .sort((a, b) => a.queuedAt - b.queuedAt);
      for (const entry of mine) {
        try {
          await saveWorkoutLog(entry.id, entry.input);
          outboxStore.set(without(entry.id));
          saved += 1;
        } catch {
          outboxStore.set(
            outboxStore
              .get()
              .map((queued) =>
                queued.id === entry.id ? { ...queued, attempts: queued.attempts + 1 } : queued,
              ),
          );
          if (!navigator.onLine) break;
        }
      }
    } finally {
      running = null;
    }
    return saved;
  })();
  return running;
};
