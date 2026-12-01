import { describe, expect, it } from 'vitest';
import { phoneDigits, safeHttpsUrl, safeMediaUrl, telHref, whatsAppHref } from './safe-url';

describe('safeHttpsUrl', () => {
  it.each([
    'javascript:alert(document.cookie)',
    'JaVaScRiPt:alert(1)',
    ' javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'http://maps.google.com/?q=x',
    '//evil.example/x',
    'not a url',
    '',
    null,
    42,
  ])('rejects %j', (value) => {
    expect(safeHttpsUrl(value)).toBeNull();
  });

  it('accepts and normalises https links', () => {
    expect(safeHttpsUrl(' https://maps.app.goo.gl/abc ')).toBe('https://maps.app.goo.gl/abc');
  });
});

describe('safeMediaUrl', () => {
  it('accepts http and https', () => {
    expect(safeMediaUrl('http://localhost:4000/v1/media/a.jpg')).toBe('http://localhost:4000/v1/media/a.jpg');
    expect(safeMediaUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
  });

  it('rejects script and data URLs', () => {
    expect(safeMediaUrl('javascript:alert(1)')).toBeNull();
    expect(safeMediaUrl('data:image/svg+xml,<svg onload=alert(1)>')).toBeNull();
  });
});

describe('phone links', () => {
  it('strips everything but digits and a leading +', () => {
    expect(phoneDigits('+94 77-123 4567')).toBe('+94771234567');
    expect(telHref('077 123 4567"><script>')).toBe('tel:0771234567');
  });

  it('rejects implausible numbers', () => {
    expect(telHref('12')).toBeNull();
    expect(telHref(undefined)).toBeNull();
  });

  it('builds wa.me links in international form', () => {
    expect(whatsAppHref('077 123 4567')).toBe('https://wa.me/94771234567');
    expect(whatsAppHref('+44 7700 900123')).toBe('https://wa.me/447700900123');
  });
});
