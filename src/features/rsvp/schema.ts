import { z } from 'zod';
import type { GuestDetails } from '@/domain/invite';
import type { RsvpRequest } from '@/domain/rsvp';

export const ANSWERS = ['ATTENDING', 'DECLINING'] as const;
export type RsvpAnswer = (typeof ANSWERS)[number];

/** Form schema; the attendee cap is per guest, so it's built per guest. */
export function rsvpFormSchema(maxAttendants: number) {
  return z
    .object({
      rsvpStatus: z.enum(ANSWERS, { error: 'Please let us know if you can join us.' }),
      attendingCount: z.number().int().min(1).max(maxAttendants, `You can bring up to ${maxAttendants} guests.`),
      dietaryNotes: z.string().trim().max(500, 'Please keep this under 500 characters.'),
      notes: z.string().trim().max(500, 'Please keep your message under 500 characters.'),
    });
}

export type RsvpFormInput = z.input<ReturnType<typeof rsvpFormSchema>>;
export type RsvpFormValues = z.output<ReturnType<typeof rsvpFormSchema>>;

export function defaultRsvpValues(guest: GuestDetails): RsvpFormInput {
  const answered = guest.rsvpStatus === 'ATTENDING' || guest.rsvpStatus === 'DECLINING';
  return {
    rsvpStatus: answered ? (guest.rsvpStatus as RsvpAnswer) : (undefined as unknown as RsvpAnswer),
    attendingCount: Math.min(Math.max(guest.attendingCount ?? 1, 1), guest.maxAttendants),
    dietaryNotes: guest.dietaryNotes ?? '',
    notes: '',
  };
}

/** Form values → API request (drops fields that don't apply to the answer). */
export function toRsvpRequest(values: RsvpFormValues): RsvpRequest {
  const attending = values.rsvpStatus === 'ATTENDING';
  return {
    rsvpStatus: values.rsvpStatus,
    attendingCount: attending ? values.attendingCount : undefined,
    dietaryNotes: attending && values.dietaryNotes ? values.dietaryNotes : undefined,
    notes: values.notes || undefined,
  };
}
