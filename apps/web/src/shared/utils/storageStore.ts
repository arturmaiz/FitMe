import type { z } from 'zod';

export interface StorageStore<T> {
  get: () => T;
  set: (value: T) => void;
  subscribe: (listener: () => void) => () => void;
}

/**
 * A localStorage value that is validated on read, cached (so `get` is stable for
 * useSyncExternalStore) and shared across tabs through the `storage` event. Unreadable or stale
 * data falls back to `fallback` instead of crashing the app.
 */
export const createStorageStore = <S extends z.ZodType>(
  key: string,
  schema: S,
  fallback: z.output<S>,
): StorageStore<z.output<S>> => {
  type Value = z.output<S>;
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; value: Value } | null = null;

  const readRaw = (): string | null => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const get = (): Value => {
    const raw = readRaw();
    if (cache?.raw === raw) return cache.value;
    let value: Value = fallback;
    if (raw !== null) {
      try {
        const parsed = schema.safeParse(JSON.parse(raw));
        if (parsed.success) value = parsed.data;
      } catch {
        // Corrupt JSON: treat as empty.
      }
    }
    cache = { raw, value };
    return value;
  };

  const notify = () => {
    for (const listener of listeners) listener();
  };

  const set = (value: Value) => {
    try {
      if (value === fallback || value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked (private mode): keep the value for this page only.
      cache = { raw: readRaw(), value };
    }
    notify();
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key === key) notify();
  };

  const subscribe = (listener: () => void) => {
    if (listeners.size === 0) window.addEventListener('storage', onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener('storage', onStorage);
    };
  };

  return { get, set, subscribe };
};
