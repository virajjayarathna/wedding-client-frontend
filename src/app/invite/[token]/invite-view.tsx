'use client';

import { useEffect } from 'react';
import { coupleNames, guestContacts, guestDisplayName } from '@/domain/invite-model';
import { ActionBar } from '@/components/layout/action-bar';
import { ContactSection } from '@/features/contacts/contact-section';
import { CountdownSection } from '@/features/countdown/countdown-section';
import { EnvelopeWelcome } from '@/features/envelope/envelope-welcome';
import { LoveStoryGallery } from '@/features/gallery/love-story-gallery';
import { useInvite } from '@/features/invite/queries';
import { HeroSection } from '@/features/invitation/hero-section';
import { InvitationCard } from '@/features/invitation/invitation-card';
import { InviteFooter } from '@/features/invitation/invite-footer';
import { usePdfDownload } from '@/features/invitation/use-pdf-download';
import { toSpotifyEmbedUrl } from '@/features/music/spotify';
import { SpotifyPlayer } from '@/features/music/spotify-player';
import { useBackgroundMusic } from '@/features/music/use-background-music';
import { RsvpSection } from '@/features/rsvp/rsvp-section';
import { RsvpSheet } from '@/features/rsvp/rsvp-sheet';
import { StorySection } from '@/features/story/story-section';
import { TimelineSection } from '@/features/timeline/timeline-section';
import { VenueSection } from '@/features/venue/venue-section';
import { useInviteUiStore } from '@/stores/invite-ui-store';

/**
 * Composition root for one guest's invitation. Owns no logic of its own:
 * data comes from useInvite (hydrated from the server), UI state from the
 * invite store, and each section is a self-contained feature component.
 */
export function InviteView({ token }: { token: string }) {
  const { wedding, guest } = useInvite(token);
  const envelopeOpened = useInviteUiStore((s) => s.envelopeOpened);
  const openEnvelope = useInviteUiStore((s) => s.openEnvelope);
  const rsvpOpen = useInviteUiStore((s) => s.rsvpOpen);
  const setRsvpOpen = useInviteUiStore((s) => s.setRsvpOpen);

  // A different invite (or a revisit) starts from the sealed envelope.
  useEffect(() => () => useInviteUiStore.getState().reset(), [token]);

  const names = coupleNames(wedding);
  const guestName = guestDisplayName(guest);
  const spotifyEmbedUrl = wedding.musicType === 'SPOTIFY' && wedding.musicUrl ? toSpotifyEmbedUrl(wedding.musicUrl) : null;
  const music = useBackgroundMusic(wedding.musicType === 'SPOTIFY' ? null : wedding.musicUrl);
  const pdf = usePdfDownload(token);
  const openRsvp = () => setRsvpOpen(true);

  return (
    <>
      {!envelopeOpened && (
        <EnvelopeWelcome
          guestName={guestName}
          monogram={`${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase()}
          onOpen={music.start}
          onOpened={openEnvelope}
        />
      )}

      <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
        <HeroSection wedding={wedding} onRsvp={openRsvp} />
        <InvitationCard wedding={wedding} guestName={guestName} />
        <CountdownSection weddingDate={wedding.weddingDate} />
        {wedding.loveStory && <StorySection story={wedding.loveStory} />}
        <LoveStoryGallery images={wedding.galleryUrls} names={names} weddingDate={wedding.weddingDate} />
        <VenueSection wedding={wedding} />
        <TimelineSection timeline={wedding.timeline} />
        <RsvpSection wedding={wedding} guest={guest} onRespond={openRsvp} />
        <ContactSection contacts={guestContacts(guest)} />
        <InviteFooter wedding={wedding} />
      </main>

      {envelopeOpened && (
        <>
          {spotifyEmbedUrl && <SpotifyPlayer embedUrl={spotifyEmbedUrl} />}
          <ActionBar
            onRsvp={openRsvp}
            onDownload={pdf.download}
            downloading={pdf.downloading}
            music={music.available ? { playing: music.playing, onToggle: music.toggle } : undefined}
          />
        </>
      )}

      <RsvpSheet open={rsvpOpen} onOpenChange={setRsvpOpen} token={token} wedding={wedding} guest={guest} />
    </>
  );
}
