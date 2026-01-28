import React from 'react';
import { motion, Variants } from 'framer-motion';

const SPIKE_VARIANTS: Variants = {
  idle: { 
    scaleY: 1, 
    opacity: 0.8,
    transition: { 
      duration: 1.5, 
      repeat: Infinity, 
      repeatType: "reverse", 
      ease: "easeInOut" 
    } 
  },
  hit: { 
    scaleY: 1.5, 
    opacity: 1,
    filter: "brightness(2)",
    transition: { duration: 0.05, ease: "circOut" }
  }
};

export const SpikeField = ({ isHit }: { isHit: boolean }) => {
  return (
    <div className="absolute bottom-0 w-full h-16 z-20 pointer-events-none">
      
      {/* Hit Flash Overlay */}
      <motion.div 
        className="absolute inset-0 bg-red-500/30"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHit ? 1 : 0 }}
        transition={{ duration: 0.1 }}
      />

      {/* Danger Line */}
      <motion.div 
        className="absolute top-2 w-full h-[1px] bg-red-500 shadow-[0_0_10px_#ef4444]"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      />

      {/* Spikes SVG Container */}
      <motion.div 
        className="absolute bottom-0 w-full h-full overflow-hidden origin-bottom"
        variants={SPIKE_VARIANTS}
        animate={isHit ? "hit" : "idle"}
      >
        <svg 
          className="w-full h-full text-zinc-900 fill-current drop-shadow-[0_-4px_10px_rgba(220,38,38,0.3)]"
          preserveAspectRatio="none"
          viewBox="0 0 1200 120"
        >
          <path d="M0,120 L0,40 L20,120 L40,40 L60,120 L80,40 L100,120 L120,40 L140,120 L160,40 L180,120 L200,40 L220,120 L240,40 L260,120 L280,40 L300,120 L320,40 L340,120 L360,40 L380,120 L400,40 L420,120 L440,40 L460,120 L480,40 L500,120 L520,40 L540,120 L560,40 L580,120 L600,40 L620,120 L640,40 L660,120 L680,40 L700,120 L720,40 L740,120 L760,40 L780,120 L800,40 L820,120 L840,40 L860,120 L880,40 L900,120 L920,40 L940,120 L960,40 L980,120 L1000,40 L1020,120 L1040,40 L1060,120 L1080,40 L1100,120 L1120,40 L1140,120 L1160,40 L1180,120 L1200,40 L1200,120 Z" />
        </svg>
      </motion.div>

      <div className="absolute bottom-0 w-full h-24 bg-gradient-to-t from-red-950/80 to-transparent pointer-events-none" />
    </div>
  );
};