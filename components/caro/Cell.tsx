import React from 'react';
import { motion } from 'framer-motion';
import { CellValue } from '@/lib/games/caro/types';
import { PLAYER_SYMBOL } from '@/config/caro/constants';

interface CellProps {
  value: CellValue;
  onClick: () => void;
  disabled: boolean;
  isLastMove: boolean;
  isWinningCell: boolean;
  isDimmed: boolean; // True if game over and this cell is NOT part of the win
}

export const Cell: React.FC<CellProps> = ({ 
  value, 
  onClick, 
  disabled, 
  isLastMove, 
  isWinningCell,
  isDimmed 
}) => {
  // Base styling: Dark, subtle borders
  const baseStyle = "relative w-full aspect-square border-[0.5px] border-neutral-800/50 transition-all duration-500";
  
  // Interactive states
  const hoverStyle = !disabled && !value ? "hover:bg-neutral-900 cursor-pointer" : "";
  const dimStyle = isDimmed ? "opacity-20 blur-[1px]" : "opacity-100";
  const winStyle = isWinningCell ? "bg-neutral-900 shadow-[inset_0_0_10px_rgba(255,255,255,0.1)]" : "";

  return (
    <div 
      onClick={!disabled ? onClick : undefined}
      className={`${baseStyle} ${hoverStyle} ${dimStyle} ${winStyle}`}
    >

    <div className="absolute inset-0 flex items-center justify-center pointer-events-none"></div>
        
      {value === PLAYER_SYMBOL && (
        <motion.svg 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          viewBox="0 0 24 24" 
          className="w-full h-full stroke-slate-200"
          strokeWidth="2"
          fill="none"
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </motion.svg>
      )}

      {value !== PLAYER_SYMBOL && value !== null && (
        <motion.svg 
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }} // Slower, heavier feel for AI
          viewBox="0 0 24 24" 
          className={`w-full h-full fill-none stroke-red-900/80 ${isLastMove ? 'stroke-red-500 drop-shadow-[0_0_8px_rgba(220,38,38,0.5)]' : ''}`}
          strokeWidth="2.5" // Thicker stroke for AI
        >
          <circle cx="12" cy="12" r="9" />
        </motion.svg>
      )}
      
      {/* Last Move Indicator (Subtle corner dot) */}
      {/* {isLastMove && !isWinningCell && (
        <div className="absolute top-1 right-1 w-1 h-1 bg-white/20 rounded-full" />
      )} */}
    </div>
  );
};