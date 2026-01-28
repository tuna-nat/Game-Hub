import React from 'react';
import { motion } from 'framer-motion';
import { Player } from '@/lib/games/caro/types';
import { PLAYER_SYMBOL } from '@/config/caro/constants';

interface ResultOverlayProps {
  winner: Player | 'DRAW' | null;
  onRestart: () => void;
}

export const ResultOverlay: React.FC<ResultOverlayProps> = ({ winner, onRestart }) => {
  if (!winner) return null;

  const isWin = winner === PLAYER_SYMBOL;
  const isDraw = winner === 'DRAW';

  let title = "";
  let subtitle = "";
  let colorClass = "";

  if (isDraw) {
    title = "STALEMATE";
    subtitle = "No advantage found.";
    colorClass = "text-gray-400";
  } else if (isWin) {
    title = "VICTORY";
    subtitle = "You endured.";
    colorClass = "text-slate-200";
  } else {
    title = "DEFEAT";
    subtitle = "You allowed this."; // The requested psychological pressure
    colorClass = "text-red-900";
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="flex flex-col items-center text-center p-8 bg-black border border-neutral-800 shadow-2xl min-w-75"
      >
        <h2 className={`text-4xl font-bold tracking-[0.2em] mb-2 ${colorClass}`}>
          {title}
        </h2>
        <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-8">
          {subtitle}
        </p>
        
        <button 
          onClick={onRestart}
          className="px-8 py-3 bg-neutral-900 border border-neutral-700 hover:bg-neutral-800 text-gray-300 text-xs tracking-[0.2em] transition-all duration-300 uppercase hover:text-white hover:border-gray-500"
        >
          Re-Initialize
        </button>
      </motion.div>
    </div>
  );
};