'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { coupleNames, guestContacts, guestDisplayName } from '@/domain/invite-model';
import type { AdminPreviewOptions } from '@/domain/admin-preview';
import type { WelcomeTemplate } from '@/domain/welcome-template';
import { usePreviewBridge } from '@/hooks/use-preview-bridge';
import { ActionBar } from '@/components/layout/action-bar';
import { ScrollProgress } from '@/components/layout/scroll-motion';
import { ContactSection } from '@/features/contacts/contact-section';
import { CountdownSection } from '@/features/countdown/countdown-section';
import { CrimsonWelcome } from '@/features/crimson/crimson-welcome';
import { CrimsonSoundButton } from '@/features/crimson/venue-and-footer';
import { EnchantedWelcome } from '@/features/enchanted/enchanted-welcome';
import { EnchantedTabBar } from '@/features/enchanted/tab-bar';
import { EnvelopeWelcome } from '@/features/envelope/envelope-welcome';
import { OpenedScene } from '@/features/envelope/scene';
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
import { SilkWelcome } from '@/features/silk/silk-welcome';
import { SilkTabBar } from '@/features/silk/tab-bar';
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
// Templates 2 to 9 bring their own invitation body (3 to 9 with an inline
// RSVP form); none of it is shipped to guests on the other templates.
const GardenInvitation = dynamic(() => import('@/features/garden/garden-invitation').then((mod) => mod.GardenInvitation));
const HeirloomInvitation = dynamic(() => import('@/features/heirloom/heirloom-invitation').then((mod) => mod.HeirloomInvitation));
const CrimsonInvitation = dynamic(() => import('@/features/crimson/crimson-invitation').then((mod) => mod.CrimsonInvitation));
const LanternInvitation = dynamic(() => import('@/features/lantern/lantern-invitation').then((mod) => mod.LanternInvitation));
const PavilionInvitation = dynamic(() => import('@/features/pavilion/pavilion-invitation').then((mod) => mod.PavilionInvitation));
const SnowglobeInvitation = dynamic(() => import('@/features/snowglobe/snowglobe-invitation').then((mod) => mod.SnowglobeInvitation));
const EnchantedInvitation = dynamic(() => import('@/features/enchanted/enchanted-invitation').then((mod) => mod.EnchantedInvitation));
const SilkInvitation = dynamic(() => import('@/features/silk/silk-invitation').then((mod) => mod.SilkInvitation));
const RsvpInlineForm = dynamic(() => import('@/features/rsvp/rsvp-inline-form').then((mod) => mod.RsvpInlineForm), {
  loading: () => <div className="min-h-[36rem]" aria-hidden="true" />,
});
const RsvpSheet = dynamic(() => import('@/features/rsvp/rsvp-sheet').then((mod) => mod.RsvpSheet), { ssr: false });

/**
 * Composition root for one guest's invitation. Owns no logic of its own:
 * data comes from useInvite (hydrated from the server), UI state from the
 * invite store, and each section is a self-contained feature component.
 */
/** Admin preview extras (Style tab phone frame). Null on every real guest link. */
export type InvitePreview = AdminPreviewOptions & { parentOrigin: string | null };

export function InviteView({
  token,
  welcomeTemplate,
  preview = null,
}: {
  token: string;
  welcomeTemplate: WelcomeTemplate;
  preview?: InvitePreview | null;
}) {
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
  const guestName = preview?.guestName ?? guestDisplayName(guest);
  const { muted } = usePreviewBridge(preview?.parentOrigin ?? null, preview?.muted ?? false);
  // A muted preview can't silence Spotify's own player, so it isn't mounted.
  const spotifyEmbedUrl =
    wedding.musicType === 'SPOTIFY' && wedding.musicUrl && !muted ? toSpotifyEmbedUrl(wedding.musicUrl) : null;
  const music = useBackgroundMusic(wedding.musicType === 'SPOTIFY' ? null : wedding.musicUrl, muted);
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

  // Template 8 — "Enchanted Door": its own opening AND invitation body with the
  // RSVP inline. The door's light fades onto the body's ivory hero, so the body
  // must render underneath it from the first paint.
  if (welcomeTemplate === 'enchanted') {
    return (
      <>
        {!envelopeOpened && (
          <EnchantedWelcome guestName={guestName} names={names} weddingDate={wedding.weddingDate} onOpen={music.start} onOpened={openEnvelope} />
        )}
        <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
          <EnchantedInvitation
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
            <ScrollProgress className="z-50" />
            {spotifyEmbedUrl && <SpotifyPlayer embedUrl={spotifyEmbedUrl} />}
            <EnchantedTabBar
              hasStory={Boolean(wedding.loveStory?.trim())}
              hasVenue={Boolean(wedding.venueName || wedding.venueAddress)}
              hasPhotos={wedding.galleryUrls.length > 0}
              music={music.available ? { playing: music.playing, onToggle: music.toggle } : undefined}
            />
          </>
        )}
      </>
    );
  }

  // Template 9 — "Sage & Silk": its own opening AND invitation body with the
  // RSVP inline. The opening's silk turns into the body's hero, so the body
  // must render underneath it from the first paint. Music lives in the body's
  // monogram bar.
  if (welcomeTemplate === 'silk') {
    return (
      <>
        {!envelopeOpened && (
          <SilkWelcome guestName={guestName} names={names} weddingDate={wedding.weddingDate} onOpen={music.start} onOpened={openEnvelope} />
        )}
        <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
          <SilkInvitation
            wedding={wedding}
            contacts={guestContacts(guest)}
            opened={envelopeOpened}
            rsvp={<RsvpInlineForm token={token} wedding={wedding} guest={guest} guestName={guestName} />}
            onDownload={pdf.download}
            downloading={pdf.downloading}
            music={envelopeOpened && music.available ? { playing: music.playing, onToggle: music.toggle } : undefined}
          />
        </main>
        {envelopeOpened && (
          <>
            <ScrollProgress className="z-50" />
            {spotifyEmbedUrl && <SpotifyPlayer embedUrl={spotifyEmbedUrl} />}
            <SilkTabBar
              hasStory={Boolean(wedding.loveStory?.trim())}
              hasVenue={Boolean(wedding.venueName || wedding.venueAddress)}
              hasPhotos={wedding.galleryUrls.length > 0}
            />
          </>
        )}
      </>
    );
  }

  // Template 2 — "A Garden in Bloom": its own opening AND invitation body.
  // The opening ends on the painting the body's hero starts on, so the body
  // must render underneath it from the first paint. The RSVP stays in the
  // shared sheet, opened from the action bar and the reply section.
  if (welcomeTemplate === 'garden') {
    return (
      <>
        {!envelopeOpened && (
          <GardenWelcome
            guestName={guestName}
            names={names}
            isHomeComing={wedding.ceremonyType === 'HOME_COMING'}
            onOpen={music.start}
            onOpened={openEnvelope}
          />
        )}
        <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
          <GardenInvitation wedding={wedding} guest={guest} guestName={guestName} contacts={guestContacts(guest)} onRsvp={openRsvp} />
        </main>
        {envelopeOpened && (
          <>
            {spotifyEmbedUrl && <SpotifyPlayer embedUrl={spotifyEmbedUrl} />}
            {/* From 768px the painting is pinned on the left 54%: keep the bar over the invitation. */}
            <ActionBar
              onRsvp={openRsvp}
              onDownload={pdf.download}
              downloading={pdf.downloading}
              music={music.available ? { playing: music.playing, onToggle: music.toggle } : undefined}
              className="md:left-[54%]"
            />
          </>
        )}
        {rsvpRequested && <RsvpSheet open={rsvpOpen} onOpenChange={setRsvpOpen} token={token} wedding={wedding} guest={guest} />}
      </>
    );
  }

  return (
    <>
      {/* Opening screen — template 1, the envelope (default). Starts music
          inside the tap (onOpen) and hands off once (onOpened);
          `envelopeOpened` is the shared "welcome finished" flag. */}
      {!envelopeOpened && (
        <EnvelopeWelcome
          guestName={guestName}
          names={names}
          monogram={`${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase()}
          weddingDate={wedding.weddingDate}
          onOpen={music.start}
          onOpened={openEnvelope}
        />
      )}

      <main inert={!envelopeOpened} aria-hidden={!envelopeOpened ? true : undefined}>
        <HeroSection wedding={wedding} onRsvp={openRsvp} opened={envelopeOpened} />
        {/* The rest lies on the envelope's marble table, petals still falling. */}
        <OpenedScene opened={envelopeOpened}>
          <InvitationCard wedding={wedding} guestName={guestName} />
          <CountdownSection weddingDate={wedding.weddingDate} />
          {wedding.loveStory && <StorySection story={wedding.loveStory} />}
          <LoveStoryGallery images={wedding.galleryUrls} names={names} weddingDate={wedding.weddingDate} />
          <VenueSection wedding={wedding} />
          <TimelineSection timeline={wedding.timeline} />
          <RsvpSection wedding={wedding} guest={guest} onRespond={openRsvp} />
          <ContactSection contacts={guestContacts(guest)} />
          <InviteFooter wedding={wedding} />
        </OpenedScene>
      </main>

      {envelopeOpened && (
        <>
          <ScrollProgress />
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
