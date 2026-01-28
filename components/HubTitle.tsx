// components/HubTitle.tsx
'use client';

import { motion } from 'framer-motion';
import { textGlitch } from '@/lib/games/e-card/animations';

export default function HubTitle() {
  return (
    <div className="text-center mb-16 relative">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <p className="text-xs md:text-sm font-mono text-red-600 tracking-[0.5em] mb-4 uppercase">
          Welcome to the Threshold
        </p>
        
        <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter uppercase relative inline-block">
          <motion.span variants={textGlitch} initial="initial" animate="animate" className="text-transparent bg-clip-text bg-gradient-to-r from-[#e53935] to-[#e35d5b]">
            The Oversight
          </motion.span>
        </h1>

        <p className="mt-6 text-neutral-500 max-w-lg mx-auto font-mono text-sm border-l-2 border-red-900 pl-4 text-left">
          Your compliance is mandatory. Select a protocol to begin evaluation. Failure results in immediate expulsion.
        </p>
      </motion.div>
    </div>
  );
}