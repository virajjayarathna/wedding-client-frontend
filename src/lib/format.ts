/**
 * Date formatting for the invite. Always in the wedding's own time zone
 * (Sri Lanka), never the viewer's: a guest abroad must see the same
 * "10:00 AM" printed on the card, and server and client render identical
 * strings so hydration never mismatches.
 */
export const WEDDING_TIME_ZONE = 'Asia/Colombo';

function format(iso: string, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { timeZone: WEDDING_TIME_ZONE, ...options }).format(date);
}

/** "Saturday, 14 November 2026" */
export function formatLongDate(iso: string): string {
  return format(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** "14 November 2026" */
export function formatDate(iso: string): string {
  return format(iso, { day: 'numeric', month: 'long', year: 'numeric' });
}

/** "14 . 11 . 2026" — the spaced numeric date used on the hero. */
export function formatDotDate(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: WEDDING_TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  return [get('day'), get('month'), get('year')].filter(Boolean).join(' · ');
}

/** "10:00 AM" */
export function formatTime(iso: string): string {
  return format(iso, { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
}

/** "2026" */
export function formatYear(iso: string): string {
  return format(iso, { year: 'numeric' });
}

export function isPast(iso: string | null | undefined, now: number = Date.now()): boolean {
  if (!iso) return false;
  const time = Date.parse(iso);
  return !Number.isNaN(time) && time < now;
}
