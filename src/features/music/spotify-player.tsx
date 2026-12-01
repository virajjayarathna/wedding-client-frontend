'use client';

import { X } from 'lucide-react';
import { useState } from 'react';

/**
 * Spotify's own embed player (it can't be driven through an <audio> tag).
 * Floats above the action bar; the guest can dismiss it. Sandboxed, no
 * referrer — Spotify never learns the invite URL.
 */
export function SpotifyPlayer({ embedUrl }: { embedUrl: string }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <div className="relative overflow-hidden rounded-xl shadow-lifted">
        <iframe
          src={embedUrl}
          title="Our song on Spotify"
          width="100%"
          height="80"
          allow="autoplay; encrypted-media"
          sandbox="allow-scripts allow-same-origin allow-popups"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="block border-0"
        />
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Hide music player"
        className="absolute -right-2 -top-2 flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-soft"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
