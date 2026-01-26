'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone } from 'lucide-react';

interface OrientationLockProps {
  isLandscape: boolean;
}

export default function OrientationOverlay({ isLandscape }: OrientationLockProps) {
  return (
    <AnimatePresence>
      {!isLandscape && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center"
        >
          {/* Animated Icon */}
          <motion.div
            animate={{ rotate: 90 }}
            transition={{
              repeat: Infinity,
              repeatType: "reverse",
              duration: 1.5,
              ease: "easeInOut"
            }}
            className="mb-8 p-4 rounded-full border-2 border-red-600/50 text-red-500 shadow-[0_0_20px_rgba(220,38,38,0.2)]"
          >
            <Smartphone size={48} strokeWidth={1.5} />
          </motion.div>

          {/* Hostile/Authoritative Instruction */}
          <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-2">
            Visual Field Insufficient
          </h2>
          
          <p className="text-red-500 font-mono text-xs tracking-[0.3em] uppercase">
            Rotate Device to Engage Protocol
          </p>

          <div className="mt-12 h-px w-24 bg-neutral-800" />
          
          <p className="mt-4 text-[10px] text-neutral-600 font-mono">
            SYSTEM LOCKED // WAITING FOR INPUT
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}