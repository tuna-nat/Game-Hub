'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TIMING } from '@/config/e-card/card-assets.ts';
import clsx from 'clsx';

interface PressureTimerProps {
  isActive: boolean;
  dilation?: number; // <--- NEW: 1.0 = Normal, 2.0 = Double Speed
  onTimeout: () => void;
}

export default function PressureTimer({ isActive, dilation = 1.0 , onTimeout }: PressureTimerProps) {
  const [timeLeft, setTimeLeft] = useState(TIMING.TURN_LIMIT_MS);

  useEffect(() => {
    // Reset timer when inactive
    if (!isActive) {
      setTimeLeft(TIMING.TURN_LIMIT_MS);
      return;
    }

    const interval = setInterval(() => {
      // Stop counting at 0, but DO NOT call onTimeout here.
      // That would be a side effect during a state update (The original bug).
      setTimeLeft((prev) => {
        if (prev <= 100) return 0;

        // 🧠 CHEAT: We subtract MORE time than actually passed.
        // If dilation is 1.5, we subtract 150ms every 100ms.
        // The player sees the bar drain faster than physics allows.
        const decay = 100 * dilation;

        return Math.max(0, prev - decay);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isActive , dilation]);

  // 🟢 EFFECT 2: The Trigger (Side Effect Logic)
  // This watches the state and communicates with the parent safely.
  useEffect(() => {
    if (isActive && timeLeft === 0) {
      onTimeout();
    }
  }, [timeLeft, isActive, onTimeout]);

  // Visual calculation
  const progress = (timeLeft / TIMING.TURN_LIMIT_MS) * 100;

  // On Asian difficulty, the bar turns red MUCH earlier (50%) to induce panic
  const criticalThreshold = dilation > 1.2 ? 50 : 30;
  const isCritical = progress < criticalThreshold;

  return (
    <div className="w-full max-w-md mx-auto mt-4">
      {/* Timer Bar */}
      <div className="h-1 bg-neutral-900 w-full overflow-hidden relative">
        <motion.div
          className={clsx(
            "h-full transition-colors duration-300",
            isCritical ? "bg-red-600 shadow-[0_0_10px_red]" : "bg-neutral-500"
          )}
          animate={{ width: `${progress}%` }}
          transition={{ ease: "linear", duration: 0.1 }}
        />
      </div>
      
      {/* Text Feedback */}
      <div className={clsx(
        "flex justify-between text-[10px] font-mono mt-1 transition-colors",
        isCritical ? "text-red-500 animate-pulse" : "text-neutral-600"
      )}>
        <span>TIMEOUT PROTOCOL</span>
        <span>{(timeLeft / 1000).toFixed(1)}s</span>
      </div>
    </div>
  );
}