'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { coupleNames, guestContacts, guestDisplayName } from '@/domain/invite-model';
import type { WelcomeTemplate } from '@/domain/welcome-template';
import { ActionBar } from '@/components/layout/action-bar';
import { ContactSection } from '@/features/contacts/contact-section';
import { CountdownSection } from '@/features/countdown/countdown-section';
import { CrimsonWelcome } from '@/features/crimson/crimson-welcome';
import { CrimsonSoundButton } from '@/features/crimson/venue-and-footer';
import { EnvelopeWelcome } from '@/features/envelope/envelope-welcome';
import { GardenWelcome } from '@/features/garden/garden-welcome';
import { HeirloomWelcome } from '@/features/heirloom/heirloom-welcome';
import { SoundButton } from '@/features/heirloom/venue-and-footer';
import { LanternDock } from '@/features/lantern/dock';
import { LanternWelcome } from '@/features/lantern/lantern-welcome';
import { useInvite } from '@/features/invite/queries';
import { HeroSection } from '@/features/invitation/hero-section';
import { InvitationCard } from '@/features/invitation/invitation-card';
import { InviteFooter } from '@/features/invitation/invite-footer';
import { usePdfDownload } from '@/features/invitation/use-pdf-download';
import { PavilionWelcome } from '@/features/pavilion/pavilion-welcome';
import { PavilionSoundButton } from '@/features/pavilion/venue-and-footer';
import { SnowglobeWelcome } from '@/features/snowglobe/snowglobe-welcome';
import { SnowglobeTabBar } from '@/features/snowglobe/tab-bar';
import { toSpotifyEmbedUrl } from '@/features/music/spotify';
import { SpotifyPlayer } from '@/features/music/spotify-player';
import { useBackgroundMusic } from '@/features/music/use-background-music';
import { RsvpSection } from '@/features/rsvp/rsvp-section';
import { StorySection } from '@/features/story/story-section';
import { TimelineSection } from '@/features/timeline/timeline-section';
import { VenueSection } from '@/features/venue/venue-section';
import { useInviteUiStore } from '@/stores/invite-ui-store';

// Below the fold / on demand: their code (gallery book; vaul + react-hook-form
// + zod resolver for the RSVP sheet) stays out of the first-load bundle.
const LoveStoryGallery = dynamic(() => import('@/features/gallery/love-story-gallery').then((mod) => mod.LoveStoryGallery), {
  loading: () => <div className="section min-h-[32rem]" aria-hidden="true" />,
});
// Templates 3 to 7 bring their own invitation body and an inline RSVP form;
// none of it is shipped to guests on the other templates.
const HeirloomInvitation = dynamic(() => import('@/features/heirloom/heirloom-invitation').then((mod) => mod.HeirloomInvitation));
const CrimsonInvitation = dynamic(() => import('@/features/crimson/crimson-invitation').then((mod) => mod.CrimsonInvitation));
const LanternInvitation = dynamic(() => import('@/features/lantern/lantern-invitation').then((mod) => mod.LanternInvitation));
const PavilionInvitation = dynamic(() => import('@/features/pavilion/pavilion-invitation').then((mod) => mod.PavilionInvitation));
const SnowglobeInvitation = dynamic(() => import('@/features/snowglobe/snowglobe-invitation').then((mod) => mod.SnowglobeInvitation));
const RsvpInlineForm = dynamic(() => import('@/features/rsvp/rsvp-inline-form').then((mod) => mod.RsvpInlineForm), {
  loading: () => <div className="min-h-[36rem]" aria-hidden="true" />,
});
const RsvpSheet = dynamic(() => import('@/features/rsvp/rsvp-sheet').then((mod) => mod.RsvpSheet), { ssr: false });

/**
 * Composition root for one guest's invitation. Owns no logic of its own:
 * data comes from useInvite (hydrated from the server), UI state from the
 * invite store, and each section is a self-contained feature component.
 */
export function InviteView({ token, welcomeTemplate }: { token: string; welcomeTemplate: WelcomeTemplate }) {
  const { wedding, guest } = useInvite(token);
  const envelopeOpened = useInviteUiStore((s) => s.envelopeOpened);
  const openEnvelope = useInviteUiStore((s) => s.openEnvelope);
  const rsvpOpen = useInviteUiStore((s) => s.rsvpOpen);
  const setRsvpOpen = useInviteUiStore((s) => s.setRsvpOpen);

  // A different invite (or a revisit) starts from the sealed envelope.
  useEffect(() => () => useInviteUiStore.getState().reset(), [token]);

  // Warm the RSVP sheet's chunk while the guest reads, so the first tap on
  // "RSVP" opens instantly.
  useEffect(() => {
    if (envelopeOpened && (welcomeTemplate === 'envelope' || welcomeTemplate === 'garden')) void import('@/features/rsvp/rsvp-sheet');
  }, [envelopeOpened, welcomeTemplate]);

  const names = coupleNames(wedding);
  const guestName = guestDisplayName(guest);
  const spotifyEmbedUrl = wedding.musicType === 'SPOTIFY' && wedding.musicUrl ? toSpotifyEmbedUrl(wedding.musicUrl) : null;
  const music = useBackgroundMusic(wedding.musicType === 'SPOTIFY' ? null : wedding.musicUrl);
  const pdf = usePdfDownload(token);
  // Mount the sheet's code only once a guest first asks for it.
  const [rsvpRequested, setRsvpRequested] = useState(false);
  const openRsvp = () => {
    setRsvpRequested(true);
    setRsvpOpen(true);
  };

  // Template 3 — "Golden Heirloom": its own opening AND invitation body, with
  // the RSVP inline (no sheet, no action bar; a round music toggle instead).
  if (welcomeTemplate === 'heirloom') {
    return (
      <>
        {!envelopeOpened && <HeirloomWelcome guestName={guestName} onOpen={music.start} onOpened={openEnvelope} />}
        <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
          <HeirloomInvitation
            wedding={wedding}
            guestName={guestName}
            contacts={guestContacts(guest)}
            rsvp={<RsvpInlineForm token={token} wedding={wedding} guest={guest} guestName={guestName} />}
            onDownload={pdf.download}
            downloading={pdf.downloading}
          />
        </main>
        {envelopeOpened && (
          <>
            {spotifyEmbedUrl && <SpotifyPlayer embedUrl={spotifyEmbedUrl} />}
            {music.available && <SoundButton playing={music.playing} onToggle={music.toggle} />}
          </>
        )}
      </>
    );
  }

  // Template 4 — "Gilded Pavilion": like template 3, its own opening AND
  // invitation body with the RSVP inline.
  if (welcomeTemplate === 'pavilion') {
    return (
      <>
        {!envelopeOpened && (
          <PavilionWelcome
            guestName={guestName}
            names={names}
            monogram={`${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase()}
            onOpen={music.start}
            onOpened={openEnvelope}
          />
        )}
        <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
          <PavilionInvitation
            wedding={wedding}
            guestName={guestName}
            contacts={guestContacts(guest)}
            rsvp={<RsvpInlineForm token={token} wedding={wedding} guest={guest} guestName={guestName} />}
            onDownload={pdf.download}
            downloading={pdf.downloading}
          />
        </main>
        {envelopeOpened && (
          <>
            {spotifyEmbedUrl && <SpotifyPlayer embedUrl={spotifyEmbedUrl} />}
            {music.available && <PavilionSoundButton playing={music.playing} onToggle={music.toggle} />}
          </>
        )}
      </>
    );
  }

  // Template 5 — "Crimson Seal": like 3 and 4, its own opening AND invitation
  // body with the RSVP inline. The body also needs to know when the seal has
  // been broken, so its entrance choreography starts then.
  if (welcomeTemplate === 'crimson') {
    return (
      <>
        {!envelopeOpened && <CrimsonWelcome guestName={guestName} onOpen={music.start} onOpened={openEnvelope} />}
        <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
          <CrimsonInvitation
            wedding={wedding}
            guestName={guestName}
            contacts={guestContacts(guest)}
            opened={envelopeOpened}
            rsvp={<RsvpInlineForm token={token} wedding={wedding} guest={guest} guestName={guestName} />}
            onDownload={pdf.download}
            downloading={pdf.downloading}
          />
        </main>
        {envelopeOpened && (
          <>
            {spotifyEmbedUrl && <SpotifyPlayer embedUrl={spotifyEmbedUrl} />}
            {music.available && <CrimsonSoundButton playing={music.playing} onToggle={music.toggle} />}
          </>
        )}
      </>
    );
  }

  // Template 6 — "Lantern Dusk": its own opening AND invitation body with the
  // RSVP inline. The opening is only darkness over the body's hero, so the
  // body must render underneath it from the first paint.
  if (welcomeTemplate === 'lantern') {
    return (
      <>
        {!envelopeOpened && <LanternWelcome guestName={guestName} onOpen={music.start} onOpened={openEnvelope} />}
        <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
          <LanternInvitation
            wedding={wedding}
            guestName={guestName}
            contacts={guestContacts(guest)}
            opened={envelopeOpened}
            rsvp={<RsvpInlineForm token={token} wedding={wedding} guest={guest} guestName={guestName} />}
            onDownload={pdf.download}
            downloading={pdf.downloading}
          />
        </main>
        {envelopeOpened && (
          <>
            {spotifyEmbedUrl && <SpotifyPlayer embedUrl={spotifyEmbedUrl} />}
            <LanternDock
              answered={guest.rsvpStatus === 'ATTENDING' || guest.rsvpStatus === 'DECLINING'}
              hasVenue={Boolean(wedding.venueName || wedding.venueAddress)}
              music={music.available ? { playing: music.playing, onToggle: music.toggle } : undefined}
            />
          </>
        )}
      </>
    );
  }

  // Template 7 — "Winter Snow Globe": its own opening AND invitation body with
  // the RSVP inline. Like the lantern, the opening ends inside the body's hero,
  // so the body must render underneath it from the first paint.
  if (welcomeTemplate === 'snowglobe') {
    return (
      <>
        {!envelopeOpened && <SnowglobeWelcome guestName={guestName} names={names} onOpen={music.start} onOpened={openEnvelope} />}
        <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
          <SnowglobeInvitation
            wedding={wedding}
            guestName={guestName}
            contacts={guestContacts(guest)}
            opened={envelopeOpened}
            rsvp={<RsvpInlineForm token={token} wedding={wedding} guest={guest} guestName={guestName} />}
            onDownload={pdf.download}
            downloading={pdf.downloading}
          />
        </main>
        {envelopeOpened && (
          <>
            {spotifyEmbedUrl && <SpotifyPlayer embedUrl={spotifyEmbedUrl} />}
            <SnowglobeTabBar
              answered={guest.rsvpStatus === 'ATTENDING' || guest.rsvpStatus === 'DECLINING'}
              hasVenue={Boolean(wedding.venueName || wedding.venueAddress)}
              hasPhotos={wedding.galleryUrls.length > 0}
              music={music.available ? { playing: music.playing, onToggle: music.toggle } : undefined}
            />
          </>
        )}
      </>
    );
  }

  return (
    <>
      {/* Opening screen — template 1 (envelope, default) or 2 (garden),
          resolved on the server. Both start music inside the tap (onOpen)
          and hand off once (onOpened); `envelopeOpened` is the shared
          "welcome finished" flag. */}
      {!envelopeOpened &&
        (welcomeTemplate === 'garden' ? (
          <GardenWelcome
            guestName={guestName}
            names={names}
            isHomeComing={wedding.ceremonyType === 'HOME_COMING'}
            onOpen={music.start}
            onOpened={openEnvelope}
          />
        ) : (
          <EnvelopeWelcome
            guestName={guestName}
            monogram={`${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase()}
            onOpen={music.start}
            onOpened={openEnvelope}
          />
        ))}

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

      {rsvpRequested && <RsvpSheet open={rsvpOpen} onOpenChange={setRsvpOpen} token={token} wedding={wedding} guest={guest} />}
    </>
  );
}
