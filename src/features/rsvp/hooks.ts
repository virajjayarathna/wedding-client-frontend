import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { InvitePayload } from '@/domain/invite';
import type { RsvpRequest } from '@/domain/rsvp';
import { queryKeys } from '@/lib/query-keys';
import { submitRsvp } from './api';

/**
 * Sends the RSVP and, on success, writes the answer straight into the cached
 * invite so the page reflects it at once ("You're attending · 2 guests")
 * without waiting for a refetch. A background refetch then reconciles with
 * whatever the server actually stored.
 */
export function useSubmitRsvp(token: string) {
  const queryClient = useQueryClient();
  const key = queryKeys.invite(token);

  return useMutation({
    mutationKey: ['rsvp', token],
    mutationFn: (body: RsvpRequest) => submitRsvp(token, body),
    onSuccess: (_data, body) => {
      queryClient.setQueryData<InvitePayload>(key, (current) =>
        current
          ? {
              ...current,
              guest: {
                ...current.guest,
                rsvpStatus: body.rsvpStatus,
                attendingCount: body.rsvpStatus === 'ATTENDING' ? (body.attendingCount ?? 1) : null,
                dietaryNotes: body.dietaryNotes ?? null,
                rsvpSubmittedAt: new Date().toISOString(),
              },
            }
          : current,
      );
      void queryClient.invalidateQueries({ queryKey: key });
    },
  });
}
