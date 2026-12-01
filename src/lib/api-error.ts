/**
 * One error type for every call the browser makes to this app's /api routes
 * (mirrors Gold-app's and the admin frontend's lib/api-error). Carries the
 * HTTP status so UI can branch on it (403 deadline vs 429 vs 5xx) without
 * string-matching messages.
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

const GENERIC_MESSAGE = 'Something went wrong. Please try again.';

/** Route handlers always answer `{ success, message }` on failure (lib/route-response.server.ts). */
export function messageFrom(body: unknown, fallback = GENERIC_MESSAGE): string {
  if (typeof body !== 'object' || body === null) return fallback;
  const message = (body as Record<string, unknown>).message;
  return typeof message === 'string' && message.length > 0 ? message : fallback;
}

export function userMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  return GENERIC_MESSAGE;
}
