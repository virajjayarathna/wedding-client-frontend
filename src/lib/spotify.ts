// Matches open.spotify.com/{track,album,playlist,episode,show}/{id}, with or
// without a locale prefix (open.spotify.com/intl-xx/track/...) or query string.
const SPOTIFY_URL_RE =
  /open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/;

/**
 * Builds the open.spotify.com/embed/... src for a Spotify link pasted into
 * the admin's "Spotify URL" music field, or null if it doesn't look like one.
 */
export function toSpotifyEmbedUrl(url: string): string | null {
  const match = SPOTIFY_URL_RE.exec(url);
  if (!match) return null;
  const [, type, id] = match;
  return `https://open.spotify.com/embed/${type}/${id}`;
}
