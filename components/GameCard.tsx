'use client';

import { 
  motion, 
  useMotionTemplate, 
  useMotionValue, 
  useSpring,
  useTransform
} from 'framer-motion';
import { Game } from '@/config/games';
import { fadeInUp, idleBreathing, lockedPulse, impactShake } from '@/lib/games/e-card/animations';
import { Lock, Activity, Users } from 'lucide-react';
import clsx from 'clsx';
import { MouseEvent } from 'react';
import { useRouter } from 'next/navigation';

interface GameCardProps {
  game: Game;
}

export default function GameCard({ game }: GameCardProps) {
  const router = useRouter();
  const isLocked = game.status !== 'AVAILABLE';

  // --- Mouse Tracking Logic ---
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const mouseXSpring = useSpring(mouseX, springConfig);
  const mouseYSpring = useSpring(mouseY, springConfig);

  const contentX = useTransform(mouseXSpring, [-0.5, 0.5], ["2px", "-2px"]);
  const contentY = useTransform(mouseYSpring, [-0.5, 0.5], ["2px", "-2px"]);

  const spotlightStyle = useMotionTemplate`radial-gradient(
    300px circle at ${mouseXSpring.get() * 350 + 150}px ${mouseYSpring.get() * 200 + 100}px, 
    rgba(220, 38, 38, 0.15), 
    transparent 80%
  )`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5;
    const y = (e.clientY - top) / height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      // 🟢 FIX 1: Changed from "animate" to "visible" to match fadeInUp variant keys.
      // Without this, the card stays at opacity: 0.
      animate="visible"
      className="relative w-full h-64 perspective-1000"
      onClick={() => !isLocked && router.push(`/games/${game.id}`)}
    >
      <motion.div
        variants={isLocked ? lockedPulse : idleBreathing}
        // 🟢 FIX 2: Explicitly trigger the child animation loop ("animate").
        // This prevents the parent's "visible" state from propagating down 
        // and stalling the breathing/pulse effect.
        animate="animate" 
        whileHover={!isLocked ? "hover" : undefined}
        whileTap={!isLocked ? "tap" : undefined}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={clsx(
          "relative w-full h-full p-6 border bg-black overflow-hidden cursor-pointer flex flex-col justify-between z-0",
          "border-neutral-900 transition-colors duration-300",
          isLocked ? "cursor-not-allowed" : "group"
        )}
      >
        {/* --- LAYER 1: Dynamic Border Shimmer (Hover Only) --- */}
        {!isLocked && (
          <motion.div
            variants={{
              rest: { opacity: 0 },
              hover: { opacity: 1 }
            }}
            className="absolute inset-0 z-[-1] bg-linear-to-r from-transparent via-red-900/40 to-transparent w-[200%]"
            animate={{
              x: ["-100%", "100%"]
            }}
            transition={{
              repeat: Infinity,
              duration: 2,
              ease: "linear"
            }}
          />
        )}

        {/* --- LAYER 2: Mouse Spotlight --- */}
        {!isLocked && (
          <motion.div
            style={{ background: spotlightStyle }}
            className="absolute inset-0 pointer-events-none z-0 mix-blend-screen opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        )}

        {/* --- LAYER 3: Content Container (Parallax) --- */}
        <motion.div 
          style={{ x: !isLocked ? contentX : 0, y: !isLocked ? contentY : 0 }}
          className="relative z-10 flex flex-col h-full justify-between"
        >
          {/* Header */}
          <div className="flex justify-between items-start">
            <span className={clsx(
              "text-xs font-mono uppercase tracking-widest border px-2 py-0.5 backdrop-blur-sm",
              game.difficulty === 'CRITICAL' || game.difficulty === 'IMPOSSIBLE' 
                ? "border-red-900/50 text-red-500 bg-red-750/10" 
                : "border-neutral-800 text-neutral-500 bg-black/50"
            )}>
              {game.difficulty}
            </span>
            {isLocked && <Lock className="w-4 h-4 text-neutral-600" />}
          </div>

          {/* Body Content */}
          <div className="mt-4">
            <motion.h3 
              variants={impactShake}
              className={clsx(
                "text-2xl font-bold uppercase tracking-tighter mb-2 transition-all duration-300",
                isLocked ? "text-neutral-600" : "text-neutral-100 group-hover:text-red-500 group-hover:drop-shadow-[0_0_8px_rgba(220,38,38,0.5)]"
              )}
            >
              {game.title}
            </motion.h3>
            
            <p className="text-sm text-neutral-500 leading-relaxed font-mono relative text-ellipsis line-clamp-3">
              {isLocked && (
                <span className="absolute inset-0 bg-black/80 flex items-center justify-center text-xs text-red-900 tracking-widest animate-pulse select-none">
                  [SIGNAL LOST]
                </span>
              )}
              {game.description}
            </p>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-neutral-900/50 pt-4 mt-auto">
            <div className="flex items-center space-x-2 text-xs text-neutral-600 font-mono">
              <Users className="w-3 h-3" />
              <span>{game.playerCount.toLocaleString()} SUBJECTS</span>
            </div>
            
            {!isLocked && (
              <motion.div 
                variants={{ hover: { x: 5, opacity: 1 }, rest: { x: 0, opacity: 0.5 } }}
                className="flex items-center space-x-1 text-red-600"
              >
                <Activity className="w-4 h-4" />
                <span className="text-xs font-bold tracking-widest">ENGAGE</span>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* --- LAYER 4: Noise/Scanline Overlay --- */}
        <div className={clsx(
          "absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] pointer-events-none mix-blend-overlay",
          isLocked ? "opacity-30" : "opacity-10 group-hover:opacity-20 transition-opacity"
        )} />
        
        {/* Flash Overlay on Click */}
        <motion.div
            variants={{ tap: { opacity: 0.2 }, rest: { opacity: 0 } }}
            className="absolute inset-0 bg-red-500 z-50 pointer-events-none mix-blend-overlay"
        />

      </motion.div>
    </motion.div>
  );
}