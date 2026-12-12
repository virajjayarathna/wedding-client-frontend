import type { NextConfig } from 'next';
import { parseMediaHosts } from './src/lib/media-hosts';

const isProd = process.env.NODE_ENV === 'production';

// Static security headers. Content-Security-Policy is per-request (it carries
// a nonce) and is set in src/proxy.ts instead.
const SECURITY_HEADERS = [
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
  images: {
    // Only allow-listed media hosts are fetched by the optimiser (see
    // src/lib/media-hosts.ts); everything else renders unoptimised.
    remotePatterns: parseMediaHosts(process.env.NEXT_PUBLIC_MEDIA_HOSTS).map(({ protocol, hostname, port }) => ({
      protocol,
      hostname,
      port,
      pathname: '/**',
    })),
    formats: ['image/avif', 'image/webp'],
    // Wedding photos are content-addressed uploads; re-encoding them daily
    // is plenty.
    minimumCacheTTL: 86_400,
    deviceSizes: [384, 640, 828, 1080, 1280, 1920],
    imageSizes: [96, 160, 256, 384],
    maximumRedirects: 0,
  },
  devIndicators: false,
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      // Everything but admin preview links (/invite/pv_…), which the admin's
      // Style tab shows in a phone frame. Those are guarded by CSP
      // frame-ancestors instead (src/proxy.ts): only the admin origin.
      { source: '/((?!invite/pv_).*)', headers: [{ key: 'X-Frame-Options', value: 'DENY' }] },
      // Guest-specific responses must never be stored by a shared cache.
      { source: '/invite/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
    ];
  },
};

export default nextConfig;
