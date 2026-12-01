import { Cinzel, Cormorant_Garamond, Great_Vibes, Inter, Lora, Montserrat, Playfair_Display } from 'next/font/google';

/**
 * Self-hosted at build time by next/font: no request to Google at runtime,
 * so the guest's invite URL (which carries their token) is never sent as a
 * Referer to a third party, and CSP font-src can stay 'self'.
 *
 * Each family is exposed as a CSS variable (`--ff-*`); lib/theme.ts maps a
 * wedding's chosen family name onto these. Only the Classic Gold defaults are
 * preloaded — the rest load on demand when a theme actually uses them.
 */
const playfair = Playfair_Display({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--ff-playfair', display: 'swap' });
const montserrat = Montserrat({ subsets: ['latin'], variable: '--ff-montserrat', display: 'swap' });
const greatVibes = Great_Vibes({ subsets: ['latin'], weight: '400', variable: '--ff-great-vibes', display: 'swap' });
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--ff-cormorant',
  display: 'swap',
  preload: false,
});
const lora = Lora({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--ff-lora', display: 'swap', preload: false });
const cinzel = Cinzel({ subsets: ['latin'], variable: '--ff-cinzel', display: 'swap', preload: false });
const inter = Inter({ subsets: ['latin'], variable: '--ff-inter', display: 'swap', preload: false });

export const fontVariables = [playfair, montserrat, greatVibes, cormorant, lora, cinzel, inter]
  .map((font) => font.variable)
  .join(' ');
