import type { NextConfig } from 'next';

const isProd = process.env.NODE_ENV === 'production';

// Static security headers. Content-Security-Policy is per-request (it carries
// a nonce) and is set in src/proxy.ts instead.
const SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Invite URLs carry the guest's token. no-referrer keeps it from leaking to
  // Google Maps, Spotify, WhatsApp or any other site a guest navigates to.
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // A personal invitation is not search-engine content.
  { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Remote media optimisation is configured in phase 6 (performance).
  images: { unoptimized: true },
  devIndicators: false,
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      // Guest-specific responses must never be stored by a shared cache.
      { source: '/invite/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
    ];
  },
};

export default nextConfig;
