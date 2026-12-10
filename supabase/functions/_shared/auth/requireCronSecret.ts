import { env } from '../config/env.ts';
import { HttpError } from '../http/errors.ts';

const encoder = new TextEncoder();

/** Compares two strings in time that depends only on their length, not on where they differ. */
const isSameSecret = (given: string, expected: string): boolean => {
  const a = encoder.encode(given);
  const b = encoder.encode(expected);
  let difference = a.length ^ b.length;
  for (let index = 0; index < b.length; index += 1) {
    difference |= (a[index] ?? 0) ^ (b[index] ?? 0);
  }
  return difference === 0;
};

/**
 * Cron functions are called by pg_cron, not by users, so they run with `verify_jwt = false` and
 * accept only requests carrying the shared `x-cron-secret`. With no secret configured, nothing
 * gets in.
 */
export const requireCronSecret = (request: Request): void => {
  const expected = env().CRON_SECRET;
  const given = request.headers.get('x-cron-secret');
  if (!expected || !given || !isSameSecret(given, expected)) {
    throw new HttpError(401, 'unauthorized');
  }
};
