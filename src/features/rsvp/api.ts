import type { RsvpRequest } from '@/domain/rsvp';
import { apiRequest, isRecord } from '@/lib/api-client';

const isSuccess = (value: unknown): value is { success: true } => isRecord(value) && value.success === true;

export async function submitRsvp(token: string, body: RsvpRequest): Promise<void> {
  await apiRequest(`/api/invite/${encodeURIComponent(token)}/rsvp`, isSuccess, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
