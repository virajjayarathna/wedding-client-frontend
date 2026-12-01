'use client';

import { useRef, useState } from 'react';
import type { InvitePayload } from '@/domain/invite';
import { toSpotifyEmbedUrl } from '@/features/music/spotify';
import { guestContacts, guestDisplayName } from '@/features/invite/model';
import ParticleCanvas from '@/components/effects/particle-canvas';
import EnvelopeWelcome from '@/features/envelope/envelope-welcome';
import HeroSection from '@/features/invitation/hero-section';
import InvitationCard from '@/features/invitation/invitation-card';
import CountdownTimer from '@/features/countdown/countdown-timer';
import LoveStoryGallery from '@/features/gallery/love-story-gallery';
import VenueSection from '@/features/venue/venue-section';
import TimelineSection from '@/features/timeline/timeline-section';
import ContactSection from '@/features/contacts/contact-section';
import Footer from '@/features/invitation/invite-footer';
import FloatingNav from '@/components/layout/floating-nav';
import RsvpModal from '@/features/rsvp/rsvp-modal';

interface InviteViewProps {
  token: string;
  invite: InvitePayload;
}

export function InviteView({ token, invite }: InviteViewProps) {
  const { wedding, guest } = invite;
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [isRsvpModalOpen, setIsRsvpModalOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const guestName = guestDisplayName(guest);
  const contacts = guestContacts(guest);
  const spotifyEmbedUrl = wedding.musicType === 'SPOTIFY' && wedding.musicUrl ? toSpotifyEmbedUrl(wedding.musicUrl) : null;
  const uploadedAudioUrl = wedding.musicType !== 'SPOTIFY' ? wedding.musicUrl : null;
  const pdfUrl = `/api/invite/${encodeURIComponent(token)}/pdf`;

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true), () => setIsPlaying(false));
    }
  };

  // Must run inside the tap handler: iOS only allows audio started by a gesture.
  const handleStartInteraction = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.load();
    audio.play().then(() => setIsPlaying(true), () => setIsPlaying(false));
  };

  return (
    <main className="min-h-screen bg-ivory text-charcoal font-sans relative">
      {uploadedAudioUrl && <audio ref={audioRef} src={uploadedAudioUrl} loop preload="none" />}

      {!isEnvelopeOpen && (
        <EnvelopeWelcome guestName={guestName} onOpen={handleStartInteraction} onSequenceComplete={() => setIsEnvelopeOpen(true)} />
      )}

      {isEnvelopeOpen && (
        <>
          <ParticleCanvas />
          <HeroSection wedding={wedding} />
          <div className="relative z-10 -mt-20">
            <InvitationCard wedding={wedding} guestName={guestName} />
          </div>
          <CountdownTimer targetDate={wedding.weddingDate} />
          {wedding.galleryUrls.length > 0 && (
            <LoveStoryGallery
              images={wedding.galleryUrls}
              brideName={wedding.brideName}
              groomName={wedding.groomName}
              weddingDate={wedding.weddingDate}
            />
          )}
          <VenueSection wedding={wedding} />
          {wedding.timeline.length > 0 && <TimelineSection timeline={wedding.timeline} />}
          <ContactSection contacts={contacts} />
          <Footer brideName={wedding.brideName} groomName={wedding.groomName} ceremonyType={wedding.ceremonyType} />

          {spotifyEmbedUrl && (
            <div className="fixed bottom-24 left-1/2 z-40 w-[90%] max-w-sm -translate-x-1/2 overflow-hidden rounded-xl shadow-lg">
              <iframe
                src={spotifyEmbedUrl}
                width="100%"
                height="80"
                allow="autoplay; encrypted-media"
                sandbox="allow-scripts allow-same-origin allow-popups"
                referrerPolicy="no-referrer"
                loading="lazy"
                title="Spotify player"
                className="border-0"
              />
            </div>
          )}

          <FloatingNav
            onRsvpClick={() => setIsRsvpModalOpen(true)}
            pdfUrl={pdfUrl}
            onToggleMusic={uploadedAudioUrl ? toggleAudio : undefined}
            isPlaying={isPlaying}
          />
        </>
      )}

      <RsvpModal
        isOpen={isRsvpModalOpen}
        onClose={() => setIsRsvpModalOpen(false)}
        wedding={wedding}
        guest={guest}
        token={token}
      />
    </main>
  );
}
