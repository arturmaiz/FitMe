type Level = 'info' | 'warn' | 'error';

/** Keys whose values may hold personal or health data; they are never written to logs. */
const REDACTED_KEYS = new Set([
  'email',
  'notes',
  'note',
  'parq_answers',
  'answers',
  'body_region',
  'conditions',
  'rationale',
  'authorization',
  'token',
  'prompt',
  'endpoint',
  'p256dh',
]);

const redact = (value: unknown, depth = 0): unknown => {
  if (value instanceof Error) return { name: value.name, message: value.message };
  if (depth > 4 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      REDACTED_KEYS.has(key.toLowerCase()) ? '[redacted]' : redact(item, depth + 1),
    ]),
  );
};

const write = (level: Level, event: string, fields: Record<string, unknown> = {}) => {
  const line = JSON.stringify({
    level,
    event,
    time: new Date().toISOString(),
    ...(redact(fields) as object),
  });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
};

/** Structured JSON logs with personal and health details redacted. */
export const logger = {
  info: (event: string, fields?: Record<string, unknown>) => {
    write('info', event, fields);
  },
  warn: (event: string, fields?: Record<string, unknown>) => {
    write('warn', event, fields);
  },
  error: (event: string, fields?: Record<string, unknown>) => {
    write('error', event, fields);
  },
};
