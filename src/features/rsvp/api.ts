import { z } from 'zod';
import type { RsvpRequest } from '@/domain/rsvp';
import { apiRequest } from '@/lib/api-client';

const rsvpResponse = z.object({ success: z.literal(true) });

export async function submitRsvp(token: string, body: RsvpRequest): Promise<void> {
  await apiRequest(`/api/invite/${encodeURIComponent(token)}/rsvp`, rsvpResponse, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
