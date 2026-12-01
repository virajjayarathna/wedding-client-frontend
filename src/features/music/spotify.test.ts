import { describe, expect, it } from 'vitest';
import { toSpotifyEmbedUrl } from './spotify';

describe('toSpotifyEmbedUrl', () => {
  it('builds an embed URL for supported link types', () => {
    expect(toSpotifyEmbedUrl('https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=abc')).toBe(
      'https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC',
    );
    expect(toSpotifyEmbedUrl('https://open.spotify.com/intl-de/playlist/37i9dQZF1DX0XUsuxWHRQd')).toBe(
      'https://open.spotify.com/embed/playlist/37i9dQZF1DX0XUsuxWHRQd',
    );
  });

  it.each([
    'https://evil.example/open.spotify.com/track/abc',
    'https://open.spotify.com.evil.example/track/abc',
    'http://open.spotify.com/track/abc',
    'https://open.spotify.com/artist/abc',
    'https://open.spotify.com/track/abc%22onload',
    'javascript:alert(1)',
    '',
  ])('rejects %s', (value) => {
    expect(toSpotifyEmbedUrl(value)).toBeNull();
  });
});
