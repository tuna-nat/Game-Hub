'use client';

import { motion } from 'framer-motion';
import { DIFFICULTIES, DifficultyLevel } from '@/config/e-card/difficulty';
import clsx from 'clsx';
import { AlertTriangle, Brain, Skull } from 'lucide-react';
import { Variants } from "framer-motion";

interface DifficultySelectorProps {
  onSelect: (level: DifficultyLevel) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.3 }
  }
};

const itemVariants: Variants = {
  hidden: {
    y: 20,
    opacity: 0,
    scale: 0.95,
  },
  visible: {
    y: 0,
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 300,
    },
  },
};

export default function DifficultySelector({ onSelect }: DifficultySelectorProps) {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 relative z-50">
      
      {/* Background Noise */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-12 z-10"
      >
        <p className="text-xs font-mono text-red-600 tracking-[0.3em] mb-4 uppercase animate-pulse">
          Initialization Protocol
        </p>
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">
          Select Calibration
        </h1>
        <p className="text-neutral-500 font-mono mt-4 text-sm max-w-lg mx-auto">
          The system will adjust its cognitive parameters based on your choice.
        </p>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl z-10"
      >
        {DIFFICULTIES.map((diff) => {
          const Icon = diff.id === 'ASIAN' ? Skull : diff.id === 'HARD' ? AlertTriangle : Brain;

          return (
            <motion.button
              key={diff.id}
              variants={itemVariants}
              whileHover={{ scale: 1.02, backgroundColor: "rgba(20, 20, 20, 1)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(diff.id)}
              className={clsx(
                "relative group flex flex-col justify-between text-left p-8 border h-80 transition-colors duration-300",
                "bg-black hover:bg-neutral-950",
                diff.color,
                // Glow effect on hover
                "hover:shadow-[0_0_30px_-10px_rgba(255,255,255,0.1)]"
              )}
            >
              <div>
                <div className={clsx(
                  "mb-6 w-10 h-10 flex items-center justify-center border rounded-full",
                  diff.id === 'ASIAN' ? "border-red-600 text-red-600" : "border-neutral-700 text-neutral-500"
                )}>
                  <Icon size={20} />
                </div>
                
                <h3 className={clsx(
                  "text-2xl font-black uppercase tracking-tighter mb-2",
                  diff.id === 'ASIAN' ? "text-red-500" : "text-white"
                )}>
                  {diff.label}
                </h3>
                
                <p className="text-xs font-mono text-neutral-400 leading-relaxed uppercase tracking-wide">
                  {diff.description}
                </p>
              </div>

              {diff.warning && (
                <div className="mt-4 pt-4 border-t border-neutral-900 text-[10px] font-mono text-red-700 tracking-widest uppercase flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-700 animate-pulse rounded-full" />
                  {diff.warning}
                </div>
              )}

              {/* Selection Indicator (Hidden by default, appears on hover) */}
              <div className="absolute bottom-0 left-0 w-full h-1 bg-current opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}