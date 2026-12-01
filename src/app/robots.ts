import type { MetadataRoute } from 'next';

/**
 * Link-preview bots that build the rich card when an invite link is shared.
 * Some of them (Twitterbot, LinkedInBot) honour robots.txt, so they're let in
 * explicitly — blocking them would silently drop the og:image preview.
 */
const PREVIEW_BOTS = [
  'facebookexternalhit',
  'Facebot',
  'WhatsApp',
  'Twitterbot',
  'TelegramBot',
  'Slackbot-LinkExpanding',
  'LinkedInBot',
  'Viber',
  'Discordbot',
];

// Every page is a personal invitation reached by a private link — nothing
// here is search content. Search crawlers are kept out (and pages also send
// X-Robots-Tag: noindex in case a link leaks somewhere crawlable).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: PREVIEW_BOTS, allow: '/invite/' },
      { userAgent: '*', disallow: '/' },
    ],
  };
}
