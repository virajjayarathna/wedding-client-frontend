import { describe, expect, it } from 'vitest';
import { invitePayloadSchema } from './invite';

const payload = {
  guest: {
    id: 'g1',
    title: 'MR',
    firstName: 'Kasun',
    lastName: 'Perera',
    maxAttendants: 2,
    rsvpStatus: 'PENDING',
  },
  wedding: {
    brideName: 'Ruwanthi',
    groomName: 'Kasun',
    weddingDate: '2026-11-14T04:30:00.000Z',
    weddingSlug: 'ruwanthi-kasun',
    galleryUrls: ['https://cdn.example.com/1.jpg', 'javascript:alert(1)'],
    venueMapsUrl: 'javascript:alert(document.cookie)',
    coverPhotoUrl: 'data:text/html,<script>alert(1)</script>',
    musicUrl: 'https://cdn.example.com/song.mp3',
    timeline: 'not-an-array',
  },
};

describe('invitePayloadSchema', () => {
  it('neutralises unsafe URLs at the boundary', () => {
    const { wedding } = invitePayloadSchema.parse(payload);
    expect(wedding.venueMapsUrl).toBeNull();
    expect(wedding.coverPhotoUrl).toBeNull();
    expect(wedding.galleryUrls).toEqual(['https://cdn.example.com/1.jpg']);
    expect(wedding.musicUrl).toBe('https://cdn.example.com/song.mp3');
  });

  it('degrades malformed optional fields instead of failing the invite', () => {
    const { wedding, guest } = invitePayloadSchema.parse(payload);
    expect(wedding.timeline).toEqual([]);
    expect(wedding.ceremonyType).toBe('WEDDING');
    expect(guest.isFamily).toBe(false);
    expect(guest.firstRsvpContact).toBeNull();
  });

  it('reads the seated table, and treats an older payload without it as unseated', () => {
    expect(invitePayloadSchema.parse(payload).guest.tableName).toBeNull();
    const seated = invitePayloadSchema.parse({ ...payload, guest: { ...payload.guest, tableName: 'Table 7' } });
    expect(seated.guest.tableName).toBe('Table 7');
  });

  it('keeps only strict hex dress code colours (they reach a style attribute)', () => {
    const colours = ['#F7F3EA', 'red', '#fff', 'url(javascript:alert(1))', '#C9A227;background:url(x)', 42, '#c9a227'];
    const { wedding } = invitePayloadSchema.parse({ ...payload, wedding: { ...payload.wedding, dressCodeColors: colours } });
    expect(wedding.dressCodeColors).toEqual(['#F7F3EA', '#c9a227']);
  });

  it('treats a missing dress code as empty', () => {
    const { wedding } = invitePayloadSchema.parse(payload);
    expect(wedding.dressCode).toBeNull();
    expect(wedding.dressCodeNote).toBeNull();
    expect(wedding.dressCodeColors).toEqual([]);
  });

  it('fails when the couple names are missing', () => {
    const broken = { ...payload, wedding: { ...payload.wedding, brideName: '' } };
    expect(invitePayloadSchema.safeParse(broken).success).toBe(false);
  });
});
