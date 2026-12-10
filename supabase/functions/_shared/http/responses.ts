export const json = (body: unknown, status: number, headers: HeadersInit = {}): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
  });

export const errorResponse = (status: number, code: string, headers: HeadersInit = {}): Response =>
  json({ error: code }, status, headers);
