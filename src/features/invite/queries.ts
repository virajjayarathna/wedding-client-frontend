import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { invitePayloadSchema, type InvitePayload } from '@/domain/invite';
import { apiRequest } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

const inviteEnvelope = z.object({ data: invitePayloadSchema });

export async function fetchInvite(token: string): Promise<InvitePayload> {
  const { data } = await apiRequest(`/api/invite/${encodeURIComponent(token)}`, inviteEnvelope);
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
