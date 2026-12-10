import { t, type TranslationKey } from '@shared/i18n/t';

/** A data-access error with a message safe to show the user. */
export class ApiError extends Error {
  readonly code: string | undefined;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

interface ErrorLike {
  message: string;
  code?: string | undefined;
}

interface SupabaseResult {
  data: unknown;
  error: ErrorLike | null;
}

/** The `data` type of the success members of a supabase-js result union. */
type SuccessData<R extends SupabaseResult> = Extract<R, { error: null }>['data'];

/** Unwraps a supabase-js `{ data, error }` result, throwing an ApiError on failure. */
export const unwrap = <R extends SupabaseResult>(result: R): SuccessData<R> => {
  if (result.error) throw new ApiError(result.error.message, result.error.code);
  return result.data;
};

/** Postgres / PostgREST error codes that have a friendlier explanation than the raw message. */
const FRIENDLY_MESSAGES: Partial<Record<string, TranslationKey>> = {
  '23505': 'error.duplicate',
  '42501': 'error.forbidden',
  PGRST116: 'error.notFound',
  P0002: 'error.notFound',
};

export const errorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.code) {
    const key = FRIENDLY_MESSAGES[error.code];
    if (key) return t(key);
  }
  return error instanceof Error ? error.message : String(error);
};
