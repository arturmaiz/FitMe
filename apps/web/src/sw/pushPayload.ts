/** What send-notifications puts in a push message (`RenderedNotification` in the domain). */
export interface PushPayload {
  title: string;
  body: string;
  url: string;
  tag: string;
}

const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= max;

/** Parses a push message; anything malformed is dropped rather than shown. */
export const parsePushPayload = (text: string | null): PushPayload | null => {
  if (!text) return null;
  try {
    const value = JSON.parse(text) as Record<string, unknown>;
    const { title, body, url, tag } = value;
    if (!isText(title, 120) || !isText(body, 300) || !isText(url, 200) || !isText(tag, 80)) {
      return null;
    }
    return { title, body, url, tag };
  } catch {
    return null;
  }
};

/** A notification only ever opens a page of this app. */
export const safeAppUrl = (value: unknown, origin: string): string => {
  if (typeof value !== 'string') return '/';
  try {
    const url = new URL(value, origin);
    return url.origin === origin ? `${url.pathname}${url.search}` : '/';
  } catch {
    return '/';
  }
};
