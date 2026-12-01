import 'server-only';
import { env } from './env.server';

interface BackendInit extends RequestInit {
  /** Guest IP to forward so the backend throttles per guest, not per server. */
  clientIp?: string;
}

/**
 * The only way this app talks to wedding-backend. Server-side only: the
 * browser calls this app's own route handlers, so the API origin never
 * reaches the client bundle and CSP connect-src stays 'self'.
 */
export function backendFetch(path: string, { clientIp, headers, signal, ...init }: BackendInit = {}): Promise<Response> {
  const outgoing = new Headers(headers);
  outgoing.set('Accept', 'application/json');
  if (env.internalApiKey && clientIp) {
    outgoing.set('X-Internal-Key', env.internalApiKey);
    outgoing.set('X-Client-IP', clientIp);
  }
  return fetch(`${env.apiBaseUrl}${path}`, {
    ...init,
    headers: outgoing,
    cache: 'no-store',
    signal: signal ?? AbortSignal.timeout(15_000),
  });
}

/**
 * Guest tokens are base64url (new) or cuid (legacy); the admin preview link
 * uses the wedding slug instead, which the backend allows down to 2 chars
 * (`upsertWeddingSchema.weddingSlug`). Anything else never reaches the API.
 */
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{2,128}$/;

export function isPlausibleToken(token: string): boolean {
  return TOKEN_PATTERN.test(token);
}

export function invitePath(token: string, suffix = ''): string | null {
  return isPlausibleToken(token) ? `/invite/${encodeURIComponent(token)}${suffix}` : null;
}
