import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { InvitePayload } from '@/domain/invite';
import { apiRequest, isRecord } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

/**
 * Shape check for GET /api/invite/[token]. The route handler has already
 * run the full zod schema (URL sanitising included) before sending this, so
 * the browser only confirms it received that envelope — see lib/api-client.
 */
function isInviteEnvelope(value: unknown): value is { data: InvitePayload } {
  if (!isRecord(value) || !isRecord(value.data)) return false;
  const { guest, wedding } = value.data;
  return (
    isRecord(guest) &&
    typeof guest.id === 'string' &&
    isRecord(wedding) &&
    typeof wedding.brideName === 'string' &&
    typeof wedding.groomName === 'string' &&
    typeof wedding.weddingDate === 'string' &&
    Array.isArray(wedding.galleryUrls) &&
    Array.isArray(wedding.timeline)
  );
}

export async function fetchInvite(token: string): Promise<InvitePayload> {
  const { data } = await apiRequest(`/api/invite/${encodeURIComponent(token)}`, isInviteEnvelope);
  return data;
}

export function inviteQueryOptions(token: string) {
  return queryOptions({
    queryKey: queryKeys.invite(token),
    queryFn: () => fetchInvite(token),
  });
}

/**
 * The guest's invite. Always seeded by the server render (page.tsx hydrates
 * it), so this never suspends on first paint; it only refetches in the
 * background when stale.
 */
export function useInvite(token: string): InvitePayload {
  return useSuspenseQuery(inviteQueryOptions(token)).data;
}
