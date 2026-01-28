// app/page.tsx
'use client';

import { motion } from 'framer-motion';
import { GAMES } from '@/config/games';
import { containerStagger } from '@/lib/games/e-card/animations';
import GameCard from '@/components/GameCard';
import HubTitle from '@/components/HubTitle';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 md:p-24 relative">
      
      {/* Decorative Top Bar */}
      <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-black via-red-900 to-black opacity-50" />

      <div className="w-full max-w-7xl z-10">
        <HubTitle />

        <motion.div
          variants={containerStagger}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {GAMES.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </motion.div>

        {/* Footer Status Line */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="mt-20 text-center font-mono text-xs text-neutral-700"
        >
          SYSTEM STATUS: WATCHING • PING: {Math.floor(Math.random() * 100)}ms • PROTOCOL v9.2.1
        </motion.div>
      </div>
    </main>
  );
}