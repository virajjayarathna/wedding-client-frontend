import type { z } from 'zod';
import { ApiError, messageFrom } from './api-error';

const OFFLINE_MESSAGE = 'You seem to be offline. Check your connection and try again.';

/**
 * Browser-side fetch to this app's own /api routes. Same-origin only (CSP
 * connect-src 'self'); the API origin is never known to the client.
 *
 * Every response body is validated against a zod schema — no `as` casts on
 * server data — and every failure surfaces as an ApiError with a
 * guest-readable message.
 */
export async function apiRequest<S extends z.ZodType>(path: `/api/${string}`, schema: S, init?: RequestInit): Promise<z.infer<S>> {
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

  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(res.status, 'Unexpected response from the server.');
  return parsed.data;
}
