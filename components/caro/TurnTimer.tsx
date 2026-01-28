import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface TurnTimerProps {
  duration: number;
  isActive: boolean;
  onLowTime: () => void;
  onTimeout: () => void;
}

export const TurnTimer: React.FC<TurnTimerProps> = ({ 
  duration, 
  isActive, 
  onLowTime, 
  onTimeout 
}) => {
  const [progress, setProgress] = useState(100);
  
  // REFS FOR STABILITY
  // These refs hold the latest version of the callbacks.
  // This allows us to call them inside the interval without adding them
  // to the useEffect dependency array, preventing re-initialization.
  const onLowTimeRef = useRef(onLowTime);
  const onTimeoutRef = useRef(onTimeout);
  const hasTriggeredTimeoutRef = useRef(false);
  const hasTriggeredLowTimeRef = useRef(false);

  // Keep refs updated
  useEffect(() => {
    onLowTimeRef.current = onLowTime;
    onTimeoutRef.current = onTimeout;
  }, [onLowTime, onTimeout]);

  // Main Timer Lifecycle
  useEffect(() => {
    // 1. Reset Internal State on Activation
    if (isActive) {
      setProgress(100);
      hasTriggeredTimeoutRef.current = false;
      hasTriggeredLowTimeRef.current = false;
    } else {
      return; // Do nothing if inactive
    }

    const startTime = Date.now();
    
    // 2. The Interval
    // DEPENDENCIES: Only [duration] needs to restart this.
    // Callbacks are accessed via refs.
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.max(0, 1 - (elapsed / duration));
      
      setProgress(remaining * 100);

      // Low Time Logic (One-shot)
      if (remaining < 0.25 && remaining > 0) {
        if (!hasTriggeredLowTimeRef.current) {
          hasTriggeredLowTimeRef.current = true;
          onLowTimeRef.current(); // Safe call
        }
      }

      // Timeout Logic (One-shot)
      if (remaining <= 0) {
        if (!hasTriggeredTimeoutRef.current) {
          hasTriggeredTimeoutRef.current = true;
          clearInterval(interval);
          onTimeoutRef.current(); // Safe call
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, duration]); // CRITICAL: Callbacks removed from dependencies

  // Visuals
  const color = progress > 50 ? 'bg-gray-600' : progress > 25 ? 'bg-white' : 'bg-red-600';
  const shadow = progress < 25 ? 'shadow-[0_0_15px_rgba(220,38,38,0.8)]' : '';

  return (
    <div>
      <div className="w-full h-1 bg-neutral-900 mt-2 overflow-hidden relative">
        <motion.div
          className={`h-full ${color} ${shadow} transition-all duration-100 ease-linear`}
          style={{ width: `${progress}%` }}
          animate={progress < 25 ? { opacity: [1, 0.5, 1] } : { opacity: 1 }}
          transition={progress < 25 ? { duration: 0.5, repeat: Infinity } : {}}
        />
      </div>
      <span className={`font-mono text-xs ${progress < 25 ? 'text-red-600' : 'text-white'}`}>{(progress/10).toFixed(1)}</span>
    </div>
  );
};