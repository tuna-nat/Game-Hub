import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameState } from '@/lib/games/falling-keys/types';

export const HUD = ({ state }: { state: GameState }) => {
  return (
    <div className="absolute top-0 left-0 w-full p-8 z-30 flex justify-between items-start pointer-events-none">
      
      {/* Score */}
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline gap-3">
          <span className="text-zinc-500 text-xs font-bold tracking-[0.2em]">SCORE</span>
          <motion.span 
            key={state.score} // Triggers animation on change
            initial={{ scale: 1.2, color: "#fff" }}
            animate={{ scale: 1, color: "#fff" }}
            className="text-4xl font-mono text-white tracking-tighter drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
          >
            {state.score.toString().padStart(6, '0')}
          </motion.span>
        </div>
      </div>

      {/* Lives */}
      <div className="flex flex-col items-end gap-2">
        <span className="text-zinc-500 text-[10px] font-bold tracking-[0.2em] uppercase">Integrity</span>
        <div className="flex gap-1">
          <AnimatePresence mode="popLayout">
            {[1, 2, 3].map((i) => (
              <div key={i} className="relative w-8 h-2">
                 {/* Empty slot background */}
                 <div className="absolute inset-0 bg-zinc-800 skew-x-[-12deg]" />
                 
                 {/* Active Life */}
                 {i <= state.lives && (
                   <motion.div
                     initial={{ opacity: 0, scale: 0 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 1.5, filter: "blur(4px)" }} // Fade out on loss
                     transition={{ duration: 0.3 }}
                     className="absolute inset-0 bg-rose-500 shadow-[0_0_10px_#f43f5e] skew-x-[-12deg] border border-zinc-900"
                   />
                 )}
              </div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};