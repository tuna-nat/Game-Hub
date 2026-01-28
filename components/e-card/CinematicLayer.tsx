'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { countdownZoom } from '@/lib/games/e-card/animations';

interface CinematicLayerProps {
  countdownValue: number | null; // 3, 2, 1, or null
  flavorText: string | null;
  isCritical: boolean; // True during high tension
}

export default function CinematicLayer({ countdownValue, flavorText, isCritical }: CinematicLayerProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden flex flex-col items-center justify-center">
      
      {/* 1. Vignette (Tunnels vision during stress) */}
      <motion.div
        animate={{ opacity: isCritical ? 1 : 0 }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)] transition-opacity duration-1000"
      />

      {/* 2. Flavor Text (Psychological Attacks) */}
      <AnimatePresence mode="wait">
        {flavorText && (
          <motion.div
            key={flavorText}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, filter: "blur(4px)" }}
            className="absolute top-1/4 text-xs md:text-sm font-mono tracking-[0.5em] text-neutral-500 uppercase text-center w-full px-4"
          >
            {flavorText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. The Countdown (Huge, central) */}
      <AnimatePresence mode="wait">
        {countdownValue !== null && (
          <motion.div
            key={countdownValue}
            variants={countdownZoom}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.8 }}
            className="text-9xl font-black text-white mix-blend-difference z-50"
          >
            {countdownValue}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}