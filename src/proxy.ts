import { NextResponse, type NextRequest } from 'next/server';
import { isAdminPreviewPath } from '@/domain/admin-preview';
import { buildCsp } from '@/lib/csp';
import { env } from '@/lib/env.server';

// Next.js 16 "Proxy" (formerly middleware). Issues a fresh nonce per request
// so script-src can be strict ('nonce-…' + 'strict-dynamic') instead of
// 'unsafe-inline'. Next reads the nonce off the request's CSP header and
// stamps it onto its own bootstrap scripts during dynamic rendering.
// See node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const csp = buildCsp({
    nonce,
    isDev: process.env.NODE_ENV === 'development',
    apiOrigin: new URL(env.apiBaseUrl).origin,
    // The admin's Style tab frames its own preview link; nothing else may be
    // framed (X-Frame-Options is skipped for the same paths in next.config).
    frameAncestor: isAdminPreviewPath(request.nextUrl.pathname) ? env.adminOrigin : null,
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico|icon.svg|robots.txt).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
