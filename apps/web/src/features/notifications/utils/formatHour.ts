const HOUR_FORMAT = new Intl.DateTimeFormat(undefined, { hour: 'numeric' });

/** A local hour (0–23) in the user's locale, e.g. "6 PM" or "18". */
export const formatHour = (hour: number): string => HOUR_FORMAT.format(new Date(2000, 0, 1, hour));

export const HOUR_OPTIONS = Array.from({ length: 24 }, (_, hour) => ({
  value: String(hour),
  label: formatHour(hour),
}));
