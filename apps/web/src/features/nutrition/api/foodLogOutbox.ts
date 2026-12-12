import { z } from 'zod';

import { foodLogInputSchema, type FoodLogInput } from '@hayde/domain';

import { createStorageStore } from '@shared/utils/storageStore';

import { saveFoodLog } from './nutrition.api';

/**
 * Food logged while offline waits here, like finished workouts do. Each entry keeps its
 * client-generated id, so sending it twice updates the same row. The snapshot lets the day view
 * show the entry (as pending) before the server has computed it.
 */
const outboxEntrySchema = z.object({
  id: z.uuid(),
  userId: z.string(),
  input: foodLogInputSchema,
  snapshot: z.object({
    food_name: z.string(),
    unit: z.string(),
    kcal: z.number(),
    protein_g: z.number(),
    carbs_g: z.number(),
    fat_g: z.number(),
  }),
  queuedAt: z.number(),
  attempts: z.number().int().min(0),
});

export type FoodLogOutboxEntry = z.infer<typeof outboxEntrySchema>;

const EMPTY: FoodLogOutboxEntry[] = [];

export const foodLogOutbox = createStorageStore(
  'hayde.foodLogOutbox.v1',
  z.array(outboxEntrySchema),
  EMPTY,
);

const without = (id: string) => foodLogOutbox.get().filter((entry) => entry.id !== id);

export const enqueueFoodLog = (
  userId: string,
  input: FoodLogInput,
  snapshot: FoodLogOutboxEntry['snapshot'],
): void => {
  foodLogOutbox.set([
    ...without(input.id),
    { id: input.id, userId, input, snapshot, queuedAt: Date.now(), attempts: 0 },
  ]);
};

export const dropQueuedFoodLog = (id: string): void => {
  foodLogOutbox.set(without(id));
};

let running: Promise<number> | null = null;

/** Sends the user's queued entries, oldest first. Resolves with how many were saved. */
export const flushFoodLogOutbox = (userId: string): Promise<number> => {
  running ??= (async () => {
    let saved = 0;
    try {
      const mine = foodLogOutbox
        .get()
        .filter((entry) => entry.userId === userId)
        .sort((a, b) => a.queuedAt - b.queuedAt);
      for (const entry of mine) {
        try {
          await saveFoodLog(entry.input);
          foodLogOutbox.set(without(entry.id));
          saved += 1;
        } catch {
          foodLogOutbox.set(
            foodLogOutbox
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

/** True when a failed request looks like a lost connection rather than a rejected one. */
export const isOfflineError = (error: unknown): boolean =>
  !navigator.onLine || error instanceof TypeError;
