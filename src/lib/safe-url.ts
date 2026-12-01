/**
 * Guards for URLs that come from wedding data (typed by an admin) and end up
 * in an href/src on a guest's phone. Anything that isn't a well-formed URL
 * with an allowed protocol becomes null and the caller renders nothing — a
 * `javascript:` or `data:` value must never reach the DOM.
 */
function withProtocols(value: unknown, protocols: readonly string[]): string | null {
  if (typeof value !== 'string' || value.trim() === '') return null;
  try {
    const url = new URL(value.trim());
    return protocols.includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

/** External links (maps, calendars): https only. */
export function safeHttpsUrl(value: unknown): string | null {
  return withProtocols(value, ['https:']);
}

/** Media (images, audio): http(s). The dev media proxy is plain http on localhost. */
export function safeMediaUrl(value: unknown): string | null {
  return withProtocols(value, ['https:', 'http:']);
}

/** Digits and an optional leading + — nothing else can reach a tel: link. */
export function phoneDigits(phone: unknown): string | null {
  if (typeof phone !== 'string') return null;
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return null;
  return trimmed.startsWith('+') ? `+${digits}` : digits;
}

export function telHref(phone: unknown): string | null {
  const digits = phoneDigits(phone);
  return digits ? `tel:${digits}` : null;
}

/** wa.me wants the full international number without '+'. Sri Lankan local 0XX… becomes 94XX…. */
export function whatsAppHref(phone: unknown): string | null {
  const digits = phoneDigits(phone);
  if (!digits) return null;
  let international = digits;
  if (digits.startsWith('+')) international = digits.slice(1);
  else if (digits.startsWith('0')) international = `94${digits.slice(1)}`;
  return `https://wa.me/${international}`;
}
