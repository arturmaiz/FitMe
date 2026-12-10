import { logger } from '../logging/logger.ts';

interface EdgeRuntimeGlobal {
  EdgeRuntime?: { waitUntil: (promise: Promise<unknown>) => void };
}

/**
 * Keeps work running after the response is sent. Supabase's edge runtime provides `waitUntil`;
 * elsewhere (local tools) the promise simply runs on. Errors are logged, never thrown.
 */
export const runInBackground = (name: string, task: () => Promise<void>): void => {
  const promise = task().catch((error: unknown) => {
    logger.error(`${name}.background_failed`, { error });
  });
  (globalThis as EdgeRuntimeGlobal).EdgeRuntime?.waitUntil(promise);
};
