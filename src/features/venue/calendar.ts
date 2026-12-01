export interface CalendarEvent {
  title: string;
  description: string;
  location: string;
  startIso: string;
  /** Length of the event; the invite only stores a start time. */
  durationHours: number;
}

function toUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function range(event: CalendarEvent): { start: Date; end: Date } | null {
  const start = new Date(event.startIso);
  if (Number.isNaN(start.getTime())) return null;
  return { start, end: new Date(start.getTime() + event.durationHours * 3_600_000) };
}

export function googleCalendarUrl(event: CalendarEvent): string | null {
  const times = range(event);
  if (!times) return null;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${toUtcStamp(times.start)}/${toUtcStamp(times.end)}`,
    details: event.description,
    location: event.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** RFC 5545 TEXT escaping: backslash, semicolon, comma, newline. */
function escapeIcsText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** An .ics file for Apple Calendar / Outlook (Google uses the URL above). */
export function icsFile(event: CalendarEvent, uid: string, now: Date = new Date()): string | null {
  const times = range(event);
  if (!times) return null;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invite//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid.replace(/[^A-Za-z0-9@._-]/g, '')}`,
    `DTSTAMP:${toUtcStamp(now)}`,
    `DTSTART:${toUtcStamp(times.start)}`,
    `DTEND:${toUtcStamp(times.end)}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    `LOCATION:${escapeIcsText(event.location)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(event.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
