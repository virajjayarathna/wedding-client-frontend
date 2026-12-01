import { create } from 'zustand';

/**
 * Cross-section UI state for one open invitation: the envelope intro, the
 * RSVP sheet (opened from the hero, the action bar and the RSVP section).
 * Server data never lives here — that's TanStack
 * Query's job — only what the guest is doing on screen.
 */
interface InviteUiState {
  envelopeOpened: boolean;
  rsvpOpen: boolean;
  openEnvelope: () => void;
  setRsvpOpen: (open: boolean) => void;
  reset: () => void;
}

const initial = { envelopeOpened: false, rsvpOpen: false };

export const useInviteUiStore = create<InviteUiState>((set) => ({
  ...initial,
  openEnvelope: () => set({ envelopeOpened: true }),
  setRsvpOpen: (rsvpOpen) => set({ rsvpOpen }),
  reset: () => set(initial),
}));
