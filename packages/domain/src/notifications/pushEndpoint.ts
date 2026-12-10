/**
 * Push services a subscription endpoint may point at. The cron POSTs to stored endpoints, so an
 * open list would let anyone make the server call any URL. Mirrored by the check constraint on
 * `public.push_subscriptions.endpoint`; keep the two in sync.
 */
export const PUSH_ENDPOINT_PATTERN =
  /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com|[a-z0-9-]+\.push\.apple\.com)\/[!-~]{1,900}$/;

export const PUSH_ENDPOINT_MAX_LENGTH = 1024;

export const isAllowedPushEndpoint = (endpoint: string): boolean =>
  endpoint.length <= PUSH_ENDPOINT_MAX_LENGTH && PUSH_ENDPOINT_PATTERN.test(endpoint);
