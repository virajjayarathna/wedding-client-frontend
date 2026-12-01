import { describe, expect, it } from 'vitest';
import { googleCalendarUrl, icsFile, type CalendarEvent } from './calendar';

const event: CalendarEvent = {
  title: 'Wedding of Ruwanthi & Kasun',
  description: 'Line one\nLine two; with, punctuation',
  location: 'Cinnamon Grand, 77 Galle Road',
  startIso: '2026-11-14T04:30:00.000Z',
  durationHours: 5,
};

describe('googleCalendarUrl', () => {
  it('encodes UTC start/end', () => {
    const url = new URL(googleCalendarUrl(event) ?? '');
    expect(url.hostname).toBe('calendar.google.com');
    expect(url.searchParams.get('dates')).toBe('20261114T043000Z/20261114T093000Z');
    expect(url.searchParams.get('text')).toBe(event.title);
  });

  it('returns null for an invalid date', () => {
    expect(googleCalendarUrl({ ...event, startIso: 'nope' })).toBeNull();
  });
});

describe('icsFile', () => {
  const ics = icsFile(event, 'ruwanthi-kasun@invite', new Date('2026-01-01T00:00:00Z')) ?? '';

  it('is a CRLF-delimited VCALENDAR with escaped text', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('DTSTART:20261114T043000Z');
    expect(ics).toContain('DESCRIPTION:Line one\\nLine two\\; with\\, punctuation');
    expect(ics).toContain('LOCATION:Cinnamon Grand\\, 77 Galle Road');
  });

  it('cannot inject extra properties through text fields or the uid', () => {
    const hostile = icsFile({ ...event, title: 'x\r\nATTENDEE:mailto:evil@example.com' }, 'id\r\nX-EVIL:1') ?? '';
    expect(hostile).not.toMatch(/\r\nATTENDEE:/);
    expect(hostile).not.toMatch(/\r\nX-EVIL/);
  });
});
