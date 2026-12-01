import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { Toaster } from 'sonner';
import { env } from '@/lib/env.server';
import { fontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  // Without metadataBase, relative og:image paths resolve against
  // localhost, which link-preview crawlers can't fetch — the image silently
  // disappears from the WhatsApp / Facebook card in production.
  metadataBase: new URL(env.siteUrl),
  title: 'Wedding Invitation',
  description: 'You are invited to celebrate our special day.',
  robots: { index: false, follow: false, nocache: true },
  referrer: 'no-referrer',
  openGraph: {
    title: 'Wedding Invitation',
    description: 'You are invited to celebrate our special day.',
    type: 'website',
    images: [{ url: '/og-fallback.jpg', width: 1200, height: 630, alt: 'Wedding Invitation' }],
  },
};

// Pinch-zoom stays enabled (WCAG 1.4.4) — no maximumScale / userScalable.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Reading the request header opts every page into dynamic rendering, which
  // is what lets Next stamp proxy.ts's per-request CSP nonce onto its scripts.
  await headers();

  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body>
        {children}
        <Toaster position="bottom-center" richColors closeButton />
      </body>
    </html>
  );
}
