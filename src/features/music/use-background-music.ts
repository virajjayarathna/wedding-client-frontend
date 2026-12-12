'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Background track for an uploaded MP3. Playback must start inside a user
 * gesture (iOS), so `start` is wired to the envelope tap; `toggle` drives the
 * action-bar button. Pauses while the tab is hidden and resumes on return
 * only if it was playing — a guest switching to WhatsApp shouldn't hear it.
 */
export function useBackgroundMusic(src: string | null, muted = false) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const resumeOnShowRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!src) return;
    const audio = new Audio();
    audio.src = src;
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0.6;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audioRef.current = audio;

    const onVisibility = () => {
      if (document.hidden) {
        resumeOnShowRef.current = !audio.paused;
        audio.pause();
      } else if (resumeOnShowRef.current) {
        void audio.play().catch(() => undefined);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.pause();
      audio.removeAttribute('src');
      audioRef.current = null;
    };
  }, [src]);

  // Admin preview only (Style tab mute toggle); guests never set it.
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted, src]);

  const start = useCallback(() => {
    void audioRef.current?.play().catch(() => undefined);
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => undefined);
    else audio.pause();
  }, []);

  return { available: Boolean(src), playing, start, toggle };
}
