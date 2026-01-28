import React from 'react';
import { motion } from 'framer-motion';

interface PressureLayerProps {
  isCritical: boolean; // Is timer low?
  children: React.ReactNode;
}

export const PressureLayer: React.FC<PressureLayerProps> = ({ isCritical, children }) => {
  return (
    <motion.div
      className="relative w-full flex flex-col items-center"
      animate={isCritical ? {
        scale: [1, 1.002, 0.998, 1], // Micro-shake
        filter: "contrast(1.2) brightness(0.9)", // Darken and sharpen
      } : {
        scale: 1,
        filter: "contrast(1) brightness(1)",
      }}
      transition={isCritical ? { duration: 0.2, repeat: Infinity, repeatType: "reverse" } : { duration: 0.5 }}
    >
      {/* Vignette Overlay: Gets stronger when critical */}
      <div 
        className={`absolute -inset-20 pointer-events-none z-0 rounded-full transition-opacity duration-1000 ${isCritical ? 'opacity-80' : 'opacity-0'}`}
        style={{
          background: 'radial-gradient(circle, transparent 40%, rgba(0,0,0,0.8) 100%)'
        }}
      />
      
      <div className="relative z-10 w-full flex flex-col items-center">
        {children}
      </div>
    </motion.div>
  );
};