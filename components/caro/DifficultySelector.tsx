import React from 'react';
import { motion } from 'framer-motion';
import { DIFFICULTIES, DifficultyLevel } from '@/config/caro/difficulty';

interface DifficultySelectorProps {
  onSelect: (level: DifficultyLevel) => void;
}

export const DifficultySelector: React.FC<DifficultySelectorProps> = ({ onSelect }) => {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black text-white p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md text-center"
      >
        <h1 className="text-3xl font-bold tracking-[0.3em] mb-2 uppercase text-gray-200">
          Select Protocol
        </h1>
        <p className="text-xs font-mono text-gray-500 mb-12 uppercase tracking-widest">
          Choose your opponent's capability
        </p>

        <div className="space-y-4">
          {DIFFICULTIES.map((diff) => (
            <motion.button
              key={diff.id}
              whileHover={{ scale: 1.02, x: 10 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(diff.id)}
              className="group w-full text-left p-6 border border-neutral-800 bg-neutral-900/50 hover:bg-neutral-900 hover:border-neutral-600 transition-all duration-300"
            >
              <div className="flex justify-between items-baseline mb-1">
                <span className={`text-xl font-bold tracking-widest uppercase ${diff.color} group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]`}>
                  {diff.label}
                </span>
                {diff.id === 'ASIAN' && (
                  <span className="text-[10px] bg-red-900/30 text-red-500 px-2 py-1 rounded border border-red-900/50 uppercase tracking-widest">
                    Warning
                  </span>
                )}
              </div>
              <span className="text-xs font-mono text-gray-500 group-hover:text-gray-400 uppercase tracking-wider">
                {diff.description}
              </span>
            </motion.button>
          ))}
        </div>

        <div className="mt-12 opacity-50 text-[10px] font-mono text-gray-600 uppercase tracking-[0.2em]">
          Selection is final for this session
        </div>
      </motion.div>
    </div>
  );
};