import { isIP } from 'node:net';

/**
 * The guest's IP as seen by the reverse proxy in front of this app, for
 * forwarding to the backend's rate limiter. X-Real-IP (set by Nginx) wins;
 * otherwise the left-most X-Forwarded-For entry. Anything that isn't a
 * syntactically valid IP is dropped rather than forwarded.
 */
export function clientIpFrom(headers: Headers): string | undefined {
  const candidates = [headers.get('x-real-ip'), headers.get('x-forwarded-for')?.split(',')[0]];
  for (const candidate of candidates) {
    const ip = candidate?.trim();
    if (ip && isIP(ip)) return ip;
  }
  return undefined;
}
