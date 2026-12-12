import { describe, expect, it } from 'vitest';
import { clientIpFrom } from './client-ip';
import { buildCsp } from './csp';
import { guestErrorMessage } from './route-response.server';

describe('buildCsp', () => {
  const csp = buildCsp({ nonce: 'abc123', isDev: false, apiOrigin: 'https://api.example.com' });

  it('uses a nonce with strict-dynamic and no unsafe-inline/eval for scripts', () => {
    const scriptSrc = csp.split('; ').find((directive) => directive.startsWith('script-src')) ?? '';
    expect(scriptSrc).toContain("'nonce-abc123'");
    expect(scriptSrc).toContain("'strict-dynamic'");
    expect(scriptSrc).not.toContain('unsafe-inline');
    expect(scriptSrc).not.toContain('unsafe-eval');
  });

  it('locks down connections, framing and plugins', () => {
    expect(csp).toContain("connect-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain('frame-src https://open.spotify.com');
    expect(csp).toContain('upgrade-insecure-requests');
  });

  it('lets only the given origin frame an admin preview', () => {
    const framed = buildCsp({ nonce: 'n', isDev: false, apiOrigin: 'https://api.example.com', frameAncestor: 'https://admin.example.com' });
    expect(framed).toContain('frame-ancestors https://admin.example.com');
    expect(framed).not.toContain("frame-ancestors 'none'");
    expect(buildCsp({ nonce: 'n', isDev: false, apiOrigin: 'https://api.example.com', frameAncestor: null })).toContain("frame-ancestors 'none'");
  });

  it('allows eval only in development', () => {
    expect(buildCsp({ nonce: 'n', isDev: true, apiOrigin: 'http://localhost:4000' })).toContain("'unsafe-eval'");
  });
});

describe('clientIpFrom', () => {
  it('prefers X-Real-IP, then the first X-Forwarded-For hop', () => {
    expect(clientIpFrom(new Headers({ 'x-real-ip': '203.0.113.5', 'x-forwarded-for': '198.51.100.1' }))).toBe('203.0.113.5');
    expect(clientIpFrom(new Headers({ 'x-forwarded-for': '198.51.100.1, 10.0.0.1' }))).toBe('198.51.100.1');
  });

  it('drops anything that is not an IP', () => {
    expect(clientIpFrom(new Headers({ 'x-forwarded-for': 'evil, 10.0.0.1' }))).toBeUndefined();
    expect(clientIpFrom(new Headers())).toBeUndefined();
  });
});

describe('guestErrorMessage', () => {
  it('passes curated 4xx messages through', () => {
    expect(guestErrorMessage(403, { message: 'The RSVP deadline has passed.' })).toBe('The RSVP deadline has passed.');
  });

  it('never leaks 5xx or unexpected bodies', () => {
    expect(guestErrorMessage(500, { message: 'PrismaClientKnownRequestError at db.ts:42' })).not.toContain('Prisma');
    expect(guestErrorMessage(400, { message: ['field a', 'field b'] })).toBe('Please check your answers and try again.');
    expect(guestErrorMessage(429, { message: 'ThrottlerException' })).toContain('Too many attempts');
  });
});
