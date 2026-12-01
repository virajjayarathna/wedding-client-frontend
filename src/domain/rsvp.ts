import { z } from 'zod';

/** Mirrors wedding-backend's rsvpSchema (src/invite/dto/rsvp.dto.ts). */
export const rsvpRequestSchema = z.object({
  rsvpStatus: z.enum(['ATTENDING', 'DECLINING', 'MAYBE']),
  attendingCount: z.number().int().min(1).max(50).optional(),
  dietaryNotes: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(500).optional(),
});

export type RsvpRequest = z.infer<typeof rsvpRequestSchema>;
