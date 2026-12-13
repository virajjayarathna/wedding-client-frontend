import { z } from 'zod';
import { safeHttpsUrl, safeMediaUrl } from '@/lib/safe-url';
import { WELCOME_TEMPLATES } from '@/domain/welcome-template';

/**
 * The invite payload from GET /v1/invite/:token, parsed once at the server
 * boundary. Every component downstream receives these output types — never
 * raw API JSON — so:
 *
 * - URL fields are already sanitised: a media URL that isn't http(s), or a
 *   maps link that isn't https, is null by the time anything renders it.
 * - Optional/decorative fields degrade instead of failing the whole invite
 *   (`.catch`). Only the fields an invitation can't render without
 *   (names, date, guest identity) are strict.
 */

const nullableString = z.string().nullish().catch(null).transform((value) => value ?? null);
const mediaUrl = z.unknown().optional().transform((value) => safeMediaUrl(value));
const httpsUrl = z.unknown().optional().transform((value) => safeHttpsUrl(value));
const HEX_COLOUR = /^#[0-9A-Fa-f]{6}$/;

export const rsvpStatusSchema = z.enum(['PENDING', 'ATTENDING', 'DECLINING', 'MAYBE']);
export type RsvpStatus = z.infer<typeof rsvpStatusSchema>;

export const ceremonyTypeSchema = z.enum(['WEDDING', 'HOME_COMING']);
export type CeremonyType = z.infer<typeof ceremonyTypeSchema>;

export const musicTypeSchema = z.enum(['SPOTIFY', 'UPLOAD']);
export type MusicType = z.infer<typeof musicTypeSchema>;

const timelineEventSchema = z.object({
  time: z.string().max(40),
  title: z.string().max(120),
  description: z.string().max(500).nullish().transform((value) => value ?? undefined),
});
export type TimelineEvent = z.infer<typeof timelineEventSchema>;

const rsvpContactSchema = z.object({
  id: z.string(),
  name: z.string().max(120),
  phone: z.string().max(40),
});
export type RsvpContact = z.infer<typeof rsvpContactSchema>;

export const guestSchema = z.object({
  id: z.string(),
  title: z.string().max(40).catch(''),
  isFamily: z.boolean().nullish().catch(false).transform(Boolean),
  firstName: z.string().max(120).catch(''),
  lastName: z.string().max(120).catch(''),
  maxAttendants: z.number().int().min(1).max(50).catch(1),
  rsvpStatus: rsvpStatusSchema.catch('PENDING'),
  attendingCount: z.number().int().nullish().catch(null).transform((value) => value ?? null),
  dietaryNotes: nullableString,
  rsvpSubmittedAt: nullableString,
  firstRsvpContact: rsvpContactSchema.nullish().catch(null).transform((value) => value ?? null),
  secondRsvpContact: rsvpContactSchema.nullish().catch(null).transform((value) => value ?? null),
  // Set by the couple on the admin Seating page; null unless they chose to
  // show tables on invitations and this guest is attending.
  tableName: nullableString,
});
export type GuestDetails = z.infer<typeof guestSchema>;

export const weddingSchema = z.object({
  brideName: z.string().min(1).max(120),
  groomName: z.string().min(1).max(120),
  ceremonyType: ceremonyTypeSchema.nullish().catch(null).transform((value) => value ?? 'WEDDING'),
  weddingDate: z.string().refine((value) => !Number.isNaN(Date.parse(value)), 'Invalid wedding date'),
  weddingSlug: z.string().catch(''),
  loveStory: nullableString,
  coverPhotoUrl: mediaUrl,
  heroPhotoUrl: mediaUrl,
  sharePreviewUrl: mediaUrl,
  galleryUrls: z
    .array(z.unknown())
    .catch([])
    .transform((urls) => urls.map((url) => safeMediaUrl(url)).filter((url): url is string => url !== null)),
  venueName: nullableString,
  venueAddress: nullableString,
  venueMapsUrl: httpsUrl,
  rsvpDeadline: nullableString,
  brideFatherName: nullableString,
  groomFatherName: nullableString,
  // Dress code (template 3). Colours end up in a style attribute, so only
  // strict 6-digit hex survives; anything else is dropped, never rendered.
  dressCode: nullableString,
  dressCodeNote: nullableString,
  dressCodeColors: z
    .array(z.unknown())
    .catch([])
    .transform((colours) => colours.filter((colour): colour is string => typeof colour === 'string' && HEX_COLOUR.test(colour)).slice(0, 8)),
  timeline: z.array(timelineEventSchema).catch([]),
  musicUrl: mediaUrl,
  musicType: musicTypeSchema.nullish().catch(null).transform((value) => value ?? null),
  // Theme fields stay loose strings: lib/theme.ts validates each one against
  // a strict hex / font allow-list before it can reach the <style> block.
  themePreset: nullableString,
  primaryColor: nullableString,
  accentColor: nullableString,
  bgColor: nullableString,
  surfaceColor: nullableString,
  cardColor: nullableString,
  textColor: nullableString,
  mutedColor: nullableString,
  fontFamily: nullableString,
  bodyFont: nullableString,
  pdfLogoUrl: mediaUrl,
  // Opening screen (domain/welcome-template.ts), picked in the admin Style tab.
  // Null = never picked: the WELCOME_TEMPLATES env map, then the envelope. An
  // unknown value degrades to null, never a broken invite.
  welcomeTemplate: z.enum(WELCOME_TEMPLATES).nullish().catch(null).transform((value) => value ?? null),
});
export type WeddingInfo = z.infer<typeof weddingSchema>;

export const invitePayloadSchema = z.object({
  guest: guestSchema,
  wedding: weddingSchema,
});
export type InvitePayload = z.infer<typeof invitePayloadSchema>;

/** The `{ success, data }` envelope every wedding-backend response uses. */
export const inviteResponseSchema = z.object({ data: invitePayloadSchema });
