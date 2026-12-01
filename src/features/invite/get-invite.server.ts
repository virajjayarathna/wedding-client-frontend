import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { inviteResponseSchema, type InvitePayload } from '@/domain/invite';
import { backendFetch, invitePath } from '@/lib/backend.server';
import { clientIpFrom } from '@/lib/client-ip';
import { guestErrorMessage } from '@/lib/route-response.server';

export type InviteFailureKind = 'not-found' | 'expired' | 'unavailable';

export type InviteResult =
  | { ok: true; invite: InvitePayload }
  | { ok: false; kind: InviteFailureKind; message: string };

function failureKind(status: number): InviteFailureKind {
  if (status === 410) return 'expired';
  if (status === 404 || status === 400) return 'not-found';
  return 'unavailable';
}

/**
 * Loads and validates one guest's invite. Wrapped in React's `cache` so
 * generateMetadata and the page share a single backend call per request.
 * Never throws: an invalid/expired token is a normal outcome, rendered as a
 * friendly state rather than an error page.
 */
export const getInvite = cache(async (token: string): Promise<InviteResult> => {
  const path = invitePath(token);
  if (!path) return { ok: false, kind: 'not-found', message: guestErrorMessage(404, null) };

  try {
    const res = await backendFetch(path, { clientIp: clientIpFrom(await headers()) });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) return { ok: false, kind: failureKind(res.status), message: guestErrorMessage(res.status, body) };

    const parsed = inviteResponseSchema.safeParse(body);
    if (!parsed.success) return { ok: false, kind: 'unavailable', message: guestErrorMessage(502, null) };
    return { ok: true, invite: parsed.data.data };
  } catch {
    return { ok: false, kind: 'unavailable', message: guestErrorMessage(503, null) };
  }
});
