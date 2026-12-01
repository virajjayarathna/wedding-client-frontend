const EMBEDDABLE_TYPES = new Set(['track', 'album', 'playlist', 'episode', 'show']);
const SPOTIFY_ID = /^[A-Za-z0-9]{1,64}$/;

/**
 * Builds the open.spotify.com/embed/... src for a Spotify link pasted into
 * the admin's "Spotify URL" music field, or null if it isn't one. Parsed with
 * URL (not a regex over the raw string) so only the real open.spotify.com
 * host is accepted, with or without an /intl-xx/ locale prefix.
 */
export function toSpotifyEmbedUrl(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com') return null;

  const segments = url.pathname.split('/').filter(Boolean);
  if (segments[0]?.startsWith('intl-')) segments.shift();
  const [type, id] = segments;
  if (!type || !id || !EMBEDDABLE_TYPES.has(type) || !SPOTIFY_ID.test(id)) return null;
  return `https://open.spotify.com/embed/${type}/${id}`;
}
