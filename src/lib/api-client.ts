import { ApiError, messageFrom } from './api-error';

const OFFLINE_MESSAGE = 'You seem to be offline. Check your connection and try again.';

/** Narrows an unknown response body to T — no `as` casts on server data. */
export type ShapeGuard<T> = (value: unknown) => value is T;

/**
 * Browser-side fetch to this app's own /api routes. Same-origin only (CSP
 * connect-src 'self'); the API origin is never known to the client.
 *
 * The route handlers already zod-parse and sanitise everything they relay
 * (the real trust boundary is the server), so the browser checks shape with
 * a light guard (Gold-app's `unwrap(result, isShape)` pattern) instead of
 * shipping zod in the first-load bundle. Every failure surfaces as an
 * ApiError with a guest-readable message.
 */
export async function apiRequest<T>(path: `/api/${string}`, isShape: ShapeGuard<T>, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}), ...init?.headers },
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(0, OFFLINE_MESSAGE);
  }

  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, messageFrom(body));
  if (!isShape(body)) throw new ApiError(res.status, 'Unexpected response from the server.');
  return body;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
