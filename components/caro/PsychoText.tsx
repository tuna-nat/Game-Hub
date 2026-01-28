import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PsychoTextProps {
  message: string | null;
}

export const PsychoText: React.FC<PsychoTextProps> = ({ message }) => {
  // Auto-hide logic
  const [visibleMsg, setVisibleMsg] = useState<string | null>(null);

  useEffect(() => {
    if (message) {
      setVisibleMsg(message);
      const timer = setTimeout(() => setVisibleMsg(null), 3000); // 3s display
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="h-8 flex items-center justify-center pointer-events-none mt-4">
      <AnimatePresence mode="wait">
        {visibleMsg && (
          <motion.div
            key={visibleMsg}
            initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(8px)' }}
            className="text-sm font-mono tracking-[0.3em] uppercase text-red-500/80 drop-shadow-md"
          >
            {visibleMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};