const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const DATE_TIME_FORMAT = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

/** Formats an ISO date (YYYY-MM-DD) without timezone shifts. */
export const formatDate = (isoDate: string): string => {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  return DATE_FORMAT.format(new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1));
};

export const formatDateTime = (isoDateTime: string): string =>
  DATE_TIME_FORMAT.format(new Date(isoDateTime));

const pad = (value: number): string => String(value).padStart(2, '0');

/** Today's local date as YYYY-MM-DD. */
export const todayIsoDate = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** Value for an <input type="datetime-local"> from an ISO timestamp (local time). */
export const toDateTimeLocal = (isoDateTime: string): string => {
  const date = new Date(isoDateTime);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** ISO timestamp with offset from an <input type="datetime-local"> value. */
export const fromDateTimeLocal = (value: string): string => new Date(value).toISOString();

/** A local Date at midnight from an ISO date (YYYY-MM-DD), without timezone shifts. */
export const parseIsoDate = (isoDate: string): Date => {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
};

/** ISO date (YYYY-MM-DD) of a local Date. */
export const toIsoDate = (date: Date): string =>
  `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
