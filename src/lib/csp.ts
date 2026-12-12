interface CspOptions {
  nonce: string;
  isDev: boolean;
  /** wedding-backend origin — serves the media proxy (/v1/media/…) for photos and audio. */
  apiOrigin: string;
  /**
   * Origin allowed to frame this response. Only set for admin preview links
   * (the admin's Style tab shows them in a phone frame); everything else
   * stays 'none'.
   */
  frameAncestor?: string | null;
}

/**
 * Content-Security-Policy for the invite site.
 *
 * - script-src: nonce + 'strict-dynamic', no 'unsafe-inline'. Dev adds
 *   'unsafe-eval' (React's dev stack reconstruction needs it).
 * - style-src keeps 'unsafe-inline': the per-wedding theme <style> block and
 *   motion's inline style attributes. Theme values are sanitised before they
 *   get there (lib/theme.ts), and a style can't run script.
 * - img/media: own origin, the API's media proxy, and https (S3/CloudFront).
 * - frame-src: only the Spotify embed player.
 * - connect-src 'self': the browser only ever talks to this app's /api routes.
 * - frame-ancestors: 'none', except the admin origin on admin preview links.
 */
export function buildCsp({ nonce, isDev, apiOrigin, frameAncestor }: CspOptions): string {
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...(isDev ? ["'unsafe-eval'"] : [])],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', 'https:', apiOrigin],
    'media-src': ["'self'", 'blob:', 'https:', apiOrigin],
    'font-src': ["'self'"],
    'connect-src': ["'self'"],
    'frame-src': ['https://open.spotify.com'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': [frameAncestor ?? "'none'"],
  };
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${[...new Set(values)].join(' ')}`);
  if (!isDev) policy.push('upgrade-insecure-requests');
  return policy.join('; ');
}
