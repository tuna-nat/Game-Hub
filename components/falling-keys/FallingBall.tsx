import React from 'react';
import { motion, Variants } from 'framer-motion';
import { Ball } from '@/lib/games/falling-keys/types';

interface FallingBallProps {
  ball: Ball;
  fallDuration: number;
}

const BALL_VARIANTS: Variants = {
  initial: { 
    y: "-15vh", 
    x: "-50%", 
    scale: 0.5, 
    opacity: 0 
  },
  falling: (duration: number) => ({
    y: "92vh",
    scale: 1,
    opacity: 1,
    x: "-50%",
    transition: { 
      y: { duration: duration, ease: "linear" },
      scale: { duration: 0.3, ease: "backOut" },
      opacity: { duration: 0.3 }
    }
  }),
  exit: { 
    scale: 2, // Larger expansion = "Pop" feel
    opacity: 0, 
    filter: "blur(8px)",
    transition: { duration: 0.1, ease: "easeOut" } 
  }
};

export const FallingBall = ({ ball, fallDuration }: FallingBallProps) => {
  return (
    <motion.div
      variants={BALL_VARIANTS}
      custom={fallDuration}
      initial="initial"
      animate="falling"
      exit="exit"
      className="absolute top-0 left-0 w-16 h-16 z-20 flex items-center justify-center"
      style={{ left: `${ball.x}%` }}
    >
      {/* --- VISUAL TIMER RING (PRESSURE) --- */}
      <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
        <motion.circle
          cx="50%"
          cy="50%"
          r="26" // Hugs the ball content closely
          fill="none"
          stroke={ball.color}
          strokeWidth="2"
          strokeOpacity="0.4"
          initial={{ pathLength: 1 }}
          animate={{ pathLength: 0 }}
          transition={{ duration: fallDuration, ease: "linear" }}
        />
      </svg>

      {/* --- BALL CONTENT --- */}
      <div 
        className="relative w-12 h-12 flex items-center justify-center rounded-full border shadow-lg backdrop-blur-md"
        style={{
          backgroundColor: '#09090b',
          borderColor: ball.color,
          boxShadow: `0 0 15px ${ball.color}30, inset 0 0 10px rgba(0,0,0,0.8)`
        }}
      >
        <span 
          className="text-xl font-mono font-black text-white relative z-10"
          style={{ textShadow: `0 0 12px ${ball.color}` }}
        >
          {ball.char}
        </span>
        
        {/* Inner glow */}
        <div 
          className="absolute inset-1 rounded-full opacity-20"
          style={{ backgroundColor: ball.color }}
        />
      </div>
    </motion.div>
  );
};