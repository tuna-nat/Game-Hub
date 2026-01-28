'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { useGameEngine } from '@/lib/games/falling-keys/useGameEngine';
import { FallingBall } from './FallingBall';
import { SpikeField } from './SpikeField';
import { HUD } from './HUD';
import { DIFFICULTY_SETTINGS } from '@/lib/games/falling-keys/config';

// --- ANIMATION CONFIG ---

// 1. World flinch on damage
const STAGE_VARIANTS: Variants = {
  idle: { 
    scale: 1,
    filter: "brightness(1)",
    transition: { duration: 0.5 }
  },
  damage: {
    scale: 0.98, // "Compress" feeling
    filter: "brightness(0.7)", // "Darken" feeling
    x: [0, -5, 5, -2, 2, 0], // Sharp shake
    transition: { duration: 0.1, ease: "circOut" }
  }
};

// 2. Punishment Flash
const FLASH_VARIANTS: Variants = {
  idle: { opacity: 0 },
  hit: { 
    opacity: [0.3, 0],
    transition: { duration: 0.2 } 
  }
};

const VIGNETTE_VARIANTS: Variants = {
  normal: { opacity: 0.3 },
  danger: { opacity: 0.7, scale: 1.05 },
};

export default function DarkFallingKeys() {
  const { gameState, balls, startGame, shake } = useGameEngine();
  const [isHit, setIsHit] = useState(false);

  // Sync visual damage state with engine 'shake' signal
  useEffect(() => {
    if (shake) {
      setIsHit(true);
      const t = setTimeout(() => setIsHit(false), 200); // Reset fast for rapid hits
      return () => clearTimeout(t);
    }
  }, [shake]);

  const getFallDuration = () => {
    const config = DIFFICULTY_SETTINGS[gameState.difficulty];
    return (105 / config.fallSpeed); 
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-mono select-none">
      
      {/* --- GLOBAL IMPACT CONTAINER --- */}
      <motion.div 
        className="w-full h-full relative"
        variants={STAGE_VARIANTS}
        animate={isHit ? "damage" : "idle"}
      >
        {/* Background Atmosphere */}
        <div className="absolute inset-0 bg-radial-gradient from-zinc-900 via-zinc-950 to-black z-0" />
        <div className="absolute inset-0 bg-noise opacity-[0.04] mix-blend-overlay z-0" />

        {/* Dynamic Pressure Vignette */}
        <motion.div 
          className="absolute inset-0 z-40 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_20%,rgba(0,0,0,0.5)_60%,rgba(0,0,0,0.95)_100%)]"
          variants={VIGNETTE_VARIANTS}
          animate={gameState.lives === 1 ? "danger" : "normal"}
          transition={{ duration: 1.5 }}
        />

        <HUD state={gameState} />
        
        {/* Game Layer */}
        <div className="absolute inset-0 z-10">
          <AnimatePresence mode="popLayout">
            {balls.map((ball) => (
              <FallingBall 
                key={ball.id} 
                ball={ball} 
                fallDuration={getFallDuration()} 
              />
            ))}
          </AnimatePresence>
        </div>

        <SpikeField isHit={isHit} />
      </motion.div>

      {/* --- PUNISHMENT OVERLAY (Flash Red) --- */}
      <motion.div 
        className="absolute inset-0 bg-red-600 z-50 pointer-events-none mix-blend-overlay"
        variants={FLASH_VARIANTS}
        animate={isHit ? "hit" : "idle"}
      />

      {/* --- MENUS --- */}
      <AnimatePresence>
        {gameState.status !== 'PLAYING' && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm"
          >
            {gameState.status === 'MENU' ? (
              <MainMenu onStart={startGame} />
            ) : (
              <GameOver score={gameState.score} onRetry={() => {
                startGame(gameState.difficulty);
                setIsHit(false);
              }} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- KEEPING EXISTING SUBCOMPONENTS (No Changes Needed) ---
function MainMenu({ onStart }: { onStart: (d: any) => void }) {
  return (
    <div className="text-center z-50">
      <motion.h1 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-6xl font-black text-white tracking-tighter mb-8 drop-shadow-xl"
      >
        DARK<span className="text-transparent bg-clip-text bg-linear-to-br from-rose-500 to-purple-600">KEYS</span>
      </motion.h1>
      <div className="flex flex-col gap-3 w-64 mx-auto">
        <MenuButton label="NORMAL" onClick={() => onStart('NORMAL')} delay={0.3} />
        <MenuButton label="HARD" onClick={() => onStart('HARD')} delay={0.4} />
        <MenuButton label="ASIAN" onClick={() => onStart('ASIAN')} delay={0.5} danger />
      </div>
    </div>
  );
}

function GameOver({ score, onRetry }: { score: number, onRetry: () => void }) {
  return (
    <div className="text-center z-50">
      <motion.h2 
        initial={{ scale: 0.8, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }}
        className="text-7xl font-black text-white mb-2 tracking-tighter"
      >
        K.I.A.
      </motion.h2>
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-black/50 p-6 border border-red-500/30 mb-8"
      >
        <span className="text-xs text-zinc-500 uppercase tracking-widest block mb-2">Final Score</span>
        <span className="text-4xl font-mono text-white">{score}</span>
      </motion.div>
      <MenuButton label="RE-INITIALIZE" onClick={onRetry} delay={0.4} />
    </div>
  );
}

function MenuButton({ label, onClick, danger, delay }: any) {
  return (
    <motion.button
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay }}
      whileHover={{ scale: 1.05, x: 5 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`px-6 py-4 border bg-zinc-900/80 text-center font-bold tracking-[0.2em] text-sm
        ${danger ? 'border-rose-900/50 text-rose-500' : 'border-zinc-800 text-zinc-400 hover:text-white'}
      `}
    >
      {label}
    </motion.button>
  );
}