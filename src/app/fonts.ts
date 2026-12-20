import localFont from 'next/font/local';

/**
 * Self-hosted from src/assets/fonts (SIL OFL, licenses alongside): no request
 * to Google at build time or at runtime, so builds work offline, the guest's
 * invite URL (which carries their token) is never sent as a Referer to a third
 * party, and CSP font-src can stay 'self'.
 *
 * Each family is exposed as a CSS variable (`--ff-*`); lib/theme.ts maps a
 * wedding's chosen family name onto these. Only the Classic Gold defaults are
 * preloaded — the rest load on demand when a theme actually uses them.
 *
 * Every family is two files, as Google splits them: latin, and latin-ext for
 * accented names. The `*Ext` calls add latin-ext to the same family: their
 * `font-family` must equal the name of the latin constant, and `unicode-range`
 * keeps the browser from downloading them until such a character appears.
 * next/font only accepts literals here, hence the repeated range.
 */
const playfair = localFont({
  src: [
    { path: '../assets/fonts/playfair-display-latin.woff2', weight: '400 900', style: 'normal' },
    { path: '../assets/fonts/playfair-display-italic-latin.woff2', weight: '400 900', style: 'italic' },
  ],
  variable: '--ff-playfair',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});
const playfairExt = localFont({
  src: [
    { path: '../assets/fonts/playfair-display-latin-ext.woff2', weight: '400 900', style: 'normal' },
    { path: '../assets/fonts/playfair-display-italic-latin-ext.woff2', weight: '400 900', style: 'italic' },
  ],
  variable: '--ff-playfair-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-family', value: 'playfair' },
    { prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' },
  ],
});

const montserrat = localFont({
  src: [
    { path: '../assets/fonts/montserrat-latin.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--ff-montserrat',
  display: 'swap',
});
const montserratExt = localFont({
  src: [
    { path: '../assets/fonts/montserrat-latin-ext.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--ff-montserrat-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-family', value: 'montserrat' },
    { prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' },
  ],
});

const greatVibes = localFont({
  src: [
    { path: '../assets/fonts/great-vibes-latin.woff2', weight: '400', style: 'normal' },
  ],
  variable: '--ff-great-vibes',
  display: 'swap',
});
const greatVibesExt = localFont({
  src: [
    { path: '../assets/fonts/great-vibes-latin-ext.woff2', weight: '400', style: 'normal' },
  ],
  variable: '--ff-great-vibes-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-family', value: 'greatVibes' },
    { prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' },
  ],
});

const cormorant = localFont({
  src: [
    { path: '../assets/fonts/cormorant-garamond-latin.woff2', weight: '400 700', style: 'normal' },
    { path: '../assets/fonts/cormorant-garamond-italic-latin.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--ff-cormorant',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  preload: false,
});
const cormorantExt = localFont({
  src: [
    { path: '../assets/fonts/cormorant-garamond-latin-ext.woff2', weight: '400 700', style: 'normal' },
    { path: '../assets/fonts/cormorant-garamond-italic-latin-ext.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--ff-cormorant-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-family', value: 'cormorant' },
    { prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' },
  ],
});

const lora = localFont({
  src: [
    { path: '../assets/fonts/lora-latin.woff2', weight: '400 700', style: 'normal' },
    { path: '../assets/fonts/lora-italic-latin.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--ff-lora',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  preload: false,
});
const loraExt = localFont({
  src: [
    { path: '../assets/fonts/lora-latin-ext.woff2', weight: '400 700', style: 'normal' },
    { path: '../assets/fonts/lora-italic-latin-ext.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--ff-lora-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-family', value: 'lora' },
    { prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' },
  ],
});

const cinzel = localFont({
  src: [
    { path: '../assets/fonts/cinzel-latin.woff2', weight: '400 900', style: 'normal' },
  ],
  variable: '--ff-cinzel',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  preload: false,
});
const cinzelExt = localFont({
  src: [
    { path: '../assets/fonts/cinzel-latin-ext.woff2', weight: '400 900', style: 'normal' },
  ],
  variable: '--ff-cinzel-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-family', value: 'cinzel' },
    { prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' },
  ],
});

const inter = localFont({
  src: [
    { path: '../assets/fonts/inter-latin.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--ff-inter',
  display: 'swap',
  preload: false,
});
const interExt = localFont({
  src: [
    { path: '../assets/fonts/inter-latin-ext.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--ff-inter-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-family', value: 'inter' },
    { prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' },
  ],
});

export const fontVariables = [
  playfair, montserrat, greatVibes, cormorant, lora, cinzel, inter,
  playfairExt, montserratExt, greatVibesExt, cormorantExt, loraExt, cinzelExt, interExt,
]
  .map((font) => font.variable)
  .join(' ');
