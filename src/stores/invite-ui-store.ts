import { create } from 'zustand';

/**
 * Cross-section UI state for one open invitation: the envelope intro, the
 * RSVP sheet (opened from the hero, the floating nav and the RSVP section),
 * and background music. Server data never lives here — that's TanStack
 * Query's job — only what the guest is doing on screen.
 */
interface InviteUiState {
  envelopeOpened: boolean;
  rsvpOpen: boolean;
  musicPlaying: boolean;
  openEnvelope: () => void;
  setRsvpOpen: (open: boolean) => void;
  setMusicPlaying: (playing: boolean) => void;
  reset: () => void;
}

const initial = { envelopeOpened: false, rsvpOpen: false, musicPlaying: false };

export const useInviteUiStore = create<InviteUiState>((set) => ({
  ...initial,
  openEnvelope: () => set({ envelopeOpened: true }),
  setRsvpOpen: (rsvpOpen) => set({ rsvpOpen }),
  setMusicPlaying: (musicPlaying) => set({ musicPlaying }),
  reset: () => set(initial),
}));
