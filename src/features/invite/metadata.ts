import type { Metadata } from 'next';
import type { WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';

const DEFAULT_TITLE = 'Wedding Invitation';
const DEFAULT_DESCRIPTION = 'You are invited to celebrate our special day.';

/** Static fallback in /public — a shared link never degrades to a text-only card. */
const FALLBACK_OG_IMAGE = '/og-fallback.jpg';

interface OgImage {
  url: string;
  width?: number;
  height?: number;
}

/**
 * The image WhatsApp / Facebook / Viber show for a shared invite link.
 *
 * `sharePreviewUrl` is the only source with guarantees: the admin panel
 * crops and re-encodes it to exactly 1200x630 JPEG before upload, which is
 * what these scrapers need (WhatsApp silently drops multi-megabyte phone
 * photos). Cover/hero/logo are best-effort fallbacks and deliberately declare
 * no dimensions — claiming 1200x630 for a portrait photo makes some scrapers
 * skip it.
 */
export function pickOgImage(wedding: Pick<WeddingInfo, 'sharePreviewUrl' | 'coverPhotoUrl' | 'heroPhotoUrl' | 'pdfLogoUrl'>): OgImage {
  if (wedding.sharePreviewUrl) return { url: wedding.sharePreviewUrl, width: 1200, height: 630 };
  const fallback = wedding.coverPhotoUrl || wedding.heroPhotoUrl || wedding.pdfLogoUrl;
  if (fallback) return { url: fallback };
  return { url: FALLBACK_OG_IMAGE, width: 1200, height: 630 };
}

export const fallbackMetadata: Metadata = {
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    type: 'website',
    images: [{ url: FALLBACK_OG_IMAGE, width: 1200, height: 630, alt: DEFAULT_TITLE }],
  },
};

/** Per-guest Open Graph card: couple names, date, and a representative image. */
export function inviteMetadata(wedding: WeddingInfo): Metadata {
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const [first, second] = coupleNames(wedding);
  const occasion = isHomeComing ? 'homecoming' : 'wedding';
  const title = `${first} & ${second}'s ${isHomeComing ? 'Homecoming' : 'Wedding'}`;
  const date = new Date(wedding.weddingDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Colombo',
  });
  const description = `You are cordially invited to the ${occasion} of ${first} & ${second} on ${date}. View your invitation and RSVP here.`;
  const image = pickOgImage(wedding);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      siteName: title,
      images: [{ url: image.url, width: image.width, height: image.height, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
