'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import api, { getErrorMessage, API_URL } from '@/lib/api';
import type { InvitePayload } from '@/domain/invite';
import { toSpotifyEmbedUrl } from '@/features/music/spotify';

// Components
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

const TITLE_MAP: Record<string, string> = { MR: 'Mr.', MRS: 'Mrs.', MR_AND_MRS: 'Mr. & Mrs.', MS: 'Ms.', DR: 'Dr.', FAMILY: 'The', MASTER: 'Master', BRIG: 'Brig.', BRIG_AND_MRS: 'Brig. and Mrs.', MAJ: 'Maj.' };

export default function InviteClient() {
  const params = useParams();
  const token = params.token as string | null;

  // Data State
  const [data, setData] = useState<InvitePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // UI State
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [isRsvpModalOpen, setIsRsvpModalOpen] = useState(false);
  
  // Audio State
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!token) {
      setError('No invitation token provided.');
      setLoading(false);
      return;
    }
    api.get<{ data: InvitePayload }>(`/invite/${token}`)
      .then(res => {
        setData(res.data.data);
      })
      .catch(err => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [token]);

  // Audio handling
  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(e => console.error('Audio play failed:', e));
      setIsPlaying(true);
    }
  };

  const handleStartInteraction = () => {
    // Auto-play music if it's set up, must be directly in the click handler for iOS
    if (audioRef.current) {
      // Force load for mobile browsers
      audioRef.current.load();
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(e => {
        console.error('Auto-play blocked:', e);
      });
    }
  };

  const handleSequenceComplete = () => {
    setIsEnvelopeOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory">
        <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.5 }}>
          <Heart size={40} className="text-gold/50" />
        </motion.div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center bg-ivory">
        <div className="bg-card p-8 rounded-2xl shadow-xl max-w-md w-full border border-gold-light/20">
          <div className="text-4xl mb-4">💌</div>
          <h1 className="text-2xl font-serif mb-2 text-charcoal">Invitation Unavailable</h1>
          <p className="text-charcoal/60 font-sans">{error || 'Could not load invitation.'}</p>
        </div>
      </div>
    );
  }

  const { wedding, guest } = data;
  const isLegacyFamilyTitle = guest.title === 'FAMILY';
  const baseGuestName = isLegacyFamilyTitle
    ? `${TITLE_MAP[guest.title] || guest.title} ${guest.lastName} Family`
    : `${TITLE_MAP[guest.title] || guest.title} ${guest.firstName} ${guest.lastName}`;
  const guestName = guest.isFamily ? `${baseGuestName} and Family` : baseGuestName;

  // Build contacts array for ContactSection from the guest's assigned RSVP
  // contacts (configured by the admin under Wedding Editor → Venue & RSVP,
  // and resolved server-side to {name, phone}).
  const contacts = [guest.firstRsvpContact, guest.secondRsvpContact].filter(
    (c): c is { id: string; name: string; phone: string } => !!c
  );

  // Spotify can't be played through our own <audio> tag — it's an embedded
  // iframe with its own player — so the two music modes render completely
  // differently, and the custom mute/play toggle below only applies to UPLOAD.
  const spotifyEmbedUrl = wedding.musicType === 'SPOTIFY' && wedding.musicUrl ? toSpotifyEmbedUrl(wedding.musicUrl) : null;
  const hasUploadedAudio = wedding.musicType !== 'SPOTIFY' && !!wedding.musicUrl;

  return (
    <main className="min-h-screen bg-ivory text-charcoal font-sans relative">
      {/* Background Audio (self-hosted MP3) */}
      {hasUploadedAudio && (
        <audio
          ref={audioRef}
          src={wedding.musicUrl!}
          loop
          autoPlay={false}
        />
      )}

      {/* 1. Envelope Welcome Screen (Shown before opening) */}
      {!isEnvelopeOpen && (
        <EnvelopeWelcome 
          guestName={guestName} 
          onOpen={handleStartInteraction} 
          onSequenceComplete={handleSequenceComplete}
        />
      )}

      {/* 2. Main Invitation Content (Shown after opening) */}
      {isEnvelopeOpen && (
        <>
          {/* Ambient Background */}
          <ParticleCanvas />

          {/* Sections */}
          <HeroSection wedding={wedding} />
          
          <div className="relative z-10 -mt-20">
            <InvitationCard wedding={wedding} guestName={guestName} />
          </div>

          <CountdownTimer targetDate={wedding.weddingDate} />
          
          {wedding.galleryUrls && wedding.galleryUrls.length > 0 && (
            <LoveStoryGallery 
              images={wedding.galleryUrls} 
              brideName={wedding.brideName} 
              groomName={wedding.groomName} 
              weddingDate={wedding.weddingDate}
            />
          )}

          <VenueSection wedding={wedding} />
          
          {wedding.timeline && (wedding.timeline as any[]).length > 0 && (
            <TimelineSection timeline={wedding.timeline as any} />
          )}

          <ContactSection contacts={contacts} />

          <Footer brideName={wedding.brideName} groomName={wedding.groomName} ceremonyType={wedding.ceremonyType} />

          {/* Spotify mini-player — has its own play/pause, so it sits above the
              floating nav instead of being wired into the mute toggle. */}
          {spotifyEmbedUrl && (
            <div className="fixed bottom-24 left-1/2 z-40 w-[90%] max-w-sm -translate-x-1/2 overflow-hidden rounded-xl shadow-lg">
              <iframe
                src={spotifyEmbedUrl}
                width="100%"
                height="80"
                frameBorder="0"
                allow="autoplay; encrypted-media"
                loading="lazy"
                title="Spotify player"
              />
            </div>
          )}

          {/* Floating Navigation */}
          <FloatingNav
            onRsvpClick={() => setIsRsvpModalOpen(true)}
            pdfUrl={`${API_URL}/invite/${token}/pdf`}
            onToggleMusic={hasUploadedAudio ? toggleAudio : undefined}
            isPlaying={isPlaying}
          />
        </>
      )}

      {/* RSVP Modal */}
      <RsvpModal 
        isOpen={isRsvpModalOpen}
        onClose={() => setIsRsvpModalOpen(false)}
        wedding={wedding}
        guest={guest}
        token={token!}
        initialStatus={guest.rsvpStatus !== 'PENDING' ? guest.rsvpStatus : ''}
        initialAttendants={guest.attendingCount || 1}
        initialDietary={guest.dietaryNotes || ''}
      />
    </main>
  );
}
