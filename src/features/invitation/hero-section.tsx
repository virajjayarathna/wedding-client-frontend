'use client';

import type { WeddingInfo } from '@/domain/invite';
import { motion, useScroll, useTransform } from 'framer-motion';
import { format } from 'date-fns';

interface HeroSectionProps {
  wedding: WeddingInfo;
}

export default function HeroSection({ wedding }: HeroSectionProps) {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);

  const weddingDateStr = wedding.weddingDate 
    ? format(new Date(wedding.weddingDate), 'EEEE, MMMM do, yyyy') 
    : '';

  // Home-coming cards are sent from the groom's side, so the couple reads
  // groom-first there instead of the default bride-first order.
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const firstName = isHomeComing ? wedding.groomName : wedding.brideName;
  const secondName = isHomeComing ? wedding.brideName : wedding.groomName;


  return (
    <section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 z-0">
        {wedding.coverPhotoUrl ? (
          <img 
            src={wedding.coverPhotoUrl} 
            alt="Cover" 
            className="w-full h-full object-cover scale-105" // scale slightly to prevent edge revealing on bounce
          />
        ) : (
          <div className="w-full h-full bg-cream" />
        )}
        {/*
          Scrim for text readability. Deliberately black rather than the theme's
          ink colour: the hero copy is always white over a photograph, and on a
          dark theme --color-charcoal is a *light* cream, which would turn this
          into a white wash and make the names disappear.
        */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/45 to-black/65" />
      </motion.div>

      <div className="relative z-10 text-center px-6 flex flex-col items-center mt-20 md:mt-0">
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 1.2, delay: 0.5 }}
        >
          <h1 className="font-serif text-6xl md:text-8xl lg:text-9xl text-white mb-6 drop-shadow-lg tracking-wide">
            {firstName} 
            <br className="md:hidden" />
            <span className="text-gold mx-4 text-5xl md:text-7xl">&amp;</span>
            <br className="md:hidden" /> 
            {secondName}
          </h1>
          <div className="w-16 h-[1px] bg-gold/70 mx-auto mb-6" />
          <p className="text-white/90 text-sm md:text-base font-sans tracking-[4px] uppercase drop-shadow-md mb-8">
            {weddingDateStr} • {wedding.venueName || 'Sri Lanka'}
          </p>


        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        transition={{ delay: 2, duration: 1 }} 
        className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce"
      >
        <div className="w-px h-16 bg-gradient-to-b from-transparent via-white/70 to-transparent" />
      </motion.div>
    </section>
  );
}
