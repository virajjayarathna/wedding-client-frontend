import 'server-only';
import { NextResponse } from 'next/server';

/**
 * Guest-facing copy for every failure a route handler can return. The
 * backend's own message is only passed through for statuses where it is
 * curated, user-facing text (400/403/404/409/410); anything else — 5xx,
 * timeouts, unexpected shapes — becomes a generic line, so stack traces or
 * internal details never reach a guest.
 */
const FALLBACK_MESSAGES: Record<number, string> = {
  400: 'Please check your answers and try again.',
  403: 'This action is no longer available for your invitation.',
  404: 'This invitation link is invalid or has expired.',
  409: 'Your response has already been recorded.',
  410: 'This invitation is no longer active.',
  429: 'Too many attempts. Please wait a few minutes and try again.',
};
const GENERIC = 'Something went wrong on our side. Please try again shortly.';
const PASS_THROUGH = new Set([400, 403, 404, 409, 410]);

function backendMessage(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) return null;
  const message = (body as Record<string, unknown>).message;
  if (typeof message === 'string' && message.length > 0 && message.length <= 300) return message;
  return null;
}

export function guestErrorMessage(status: number, body: unknown): string {
  const fromBackend = PASS_THROUGH.has(status) ? backendMessage(body) : null;
  return fromBackend ?? FALLBACK_MESSAGES[status] ?? GENERIC;
}

export function errorResponse(status: number, body?: unknown): NextResponse {
  const safeStatus = status >= 400 && status < 600 ? status : 502;
  return NextResponse.json(
    { success: false, message: guestErrorMessage(safeStatus, body) },
    { status: safeStatus },
  );
}
