'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  GameState, createDeck, resolveRound, GameResult 
} from '@/lib/games/e-card/logic';
import { selectOpponentCard } from '@/lib/games/e-card/opponent';
import { TIMING, PSYCH_TEXTS, SHAKE_INTENSITY } from '@/config/e-card/card-assets';
import { screenShake, flashEffect } from '@/lib/games/e-card/animations';

import CardVisual from '@/components/e-card/CardVisual';
import PressureTimer from '@/components/e-card/PressureTimer';
import CinematicLayer from '@/components/e-card/CinematicLayer';
import clsx from 'clsx';

import { DifficultyLevel } from '@/config/e-card/difficulty';
import DifficultySelector from '@/components/e-card/DifficultySelector';
import { calculatePsychProfile, PsychProfile } from '@/lib/games/e-card/cheat-system';
import { withLandscapeOnly } from '@/components/hoc/withLandscapeOnly';

function ECardGame() {

  // --- PHASE 0 STATE ---
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | null>(null);

  // Setup: Player is SLAVE side vs System EMPEROR (Classic Underdog)
  // In Phase 2 we can make this selectable
  const [game, setGame] = useState<GameState>({
    difficulty: 'NORMAL',
    playerRole: 'SLAVE_SIDE',
    playerDeck: [],
    opponentDeck: [],
    round: 1,
    status: 'SELECTING',
    result: 'PENDING',
    playerSelection: null,
    opponentSelection: null,
    log: []
  });

  // Presentation State
  const [cinematicCountdown, setCinematicCountdown] = useState<number | null>(null);
  const [flavorText, setFlavorText] = useState<string | null>(PSYCH_TEXTS.IDLE[0]);
  const [shake, setShake] = useState(0); // 0 = none, >0 = intensity
  const [flash, setFlash] = useState<'none' | 'white' | 'red'>('none');

  // NEW: Cheat State
  const [psychProfile, setPsychProfile] = useState<PsychProfile>({
    timeDilation: 1.0,
    rhythmDelay: 1500,
    psychText: null,
    visualDistortion: false
  });

  // Calculate cheats when the round updates or difficulty changes
  useEffect(() => {
    if (game.status === 'SELECTING') {
      const profile = calculatePsychProfile(game);
      setPsychProfile(profile);
      
      // Inject Gaslighting Text immediately if present
      if (profile.psychText) {
         setFlavorText(profile.psychText);
      }
    }
  }, [game.round, game.status, game.difficulty]);

  // Init Game
  useEffect(() => {
    setGame(prev => ({
      ...prev,
      playerDeck: createDeck('SLAVE_SIDE'),
      opponentDeck: createDeck('EMPEROR_SIDE'),
    }));
  }, []);

  // --- LOGIC ---

  // 1. HANDLER: Difficulty Selection
  const handleDifficultySelect = (level: DifficultyLevel) => {
    setSelectedDifficulty(level);
    
    // Initialize game with selected difficulty
    setGame(prev => ({
      ...prev,
      difficulty: level, // <--- Stored in State
      playerDeck: createDeck('SLAVE_SIDE'),
      opponentDeck: createDeck('EMPEROR_SIDE'),
    }));
  };

  const triggerAutoPick = () => {
    // Punishment for being slow: Random card selected
    const available = game.playerDeck.filter(c => !c.isRevealed);
    if (available.length > 0) {
      const random = available[Math.floor(Math.random() * available.length)];
      setFlavorText("HESITATION DETECTED. FORCED SELECTION.");
      handleCardSelect(random.id);
    }
  };

  const handleCardSelect = (cardId: string) => {
    if (game.status !== 'SELECTING') return;

    // 1. Lock in Player
    setGame(prev => ({ ...prev, playerSelection: cardId, status: 'REVEALING' }));
    setFlavorText("CALCULATING OUTCOME...");

    // 🧠 CHEAT: Use the calculated "Rhythm Delay" instead of random
    // This makes the opponent feel human (hesitating) or robotic (instant)
    const delay = psychProfile.rhythmDelay;
    
    setTimeout(() => {
      const oppCardId = selectOpponentCard(game.opponentDeck, 'EMPEROR_SIDE', game.round , game.difficulty);
      setGame(prev => ({ ...prev, opponentSelection: oppCardId }));
      
      // 3. START CINEMATIC SEQUENCE (New Phase 2 Logic)
      startRevealSequence(cardId, oppCardId);

    }, delay);
  };

  const startRevealSequence = (pId: string, oId: string) => {
    // Sequence: 3 -> 2 -> 1 -> BOOM
    let count = TIMING.REVEAL_COUNTDOWN;
    setCinematicCountdown(count);
    setFlavorText(null); // Clear text for countdown

    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        setCinematicCountdown(count);
      } else {
        clearInterval(interval);
        setCinematicCountdown(null);
        // Execute the reveal
        resolveTurn(pId, oId);
      }
    }, 1000);
  };

  // Inside your Game Component (e.g., app/games/ecard/page.tsx)

  const resolveTurn = (pId: string, oId: string) => {
    // 1. Calculate the outcome purely based on current state (we need to access state, 
    // so we might need to use the functional update pattern carefully, 
    // or rely on the passed IDs which is safer).
    
    // We use a functional update to get the latest state for calculation
    setGame(prev => {
      const pCard = prev.playerDeck.find(c => c.id === pId)!;
      const oCard = prev.opponentDeck.find(c => c.id === oId)!;
      const roundResult = resolveRound(pCard.type, oCard.type);

      // --- A. IMMEDIATE VISUAL IMPACT (The "Hit") ---
      // This happens the exact moment cards flip. 
      
      // Screen Shake Logic
      if (oCard.type === 'EMPEROR') setShake(SHAKE_INTENSITY.EMPEROR);
      else if (oCard.type === 'SLAVE') setShake(SHAKE_INTENSITY.SLAVE);
      else setShake(SHAKE_INTENSITY.CITIZEN);

      // Flash Logic (Red for pain, White for victory)
      if (roundResult === 'LOSE') setFlash('red');
      else if (roundResult === 'WIN') setFlash('white');

      // Text Feedback (Immediate reaction)
      if (roundResult === 'WIN') setFlavorText(PSYCH_TEXTS.WIN[Math.floor(Math.random() * PSYCH_TEXTS.WIN.length)]);
      else if (roundResult === 'LOSE') setFlavorText(PSYCH_TEXTS.LOSE[Math.floor(Math.random() * PSYCH_TEXTS.LOSE.length)]);
      else setFlavorText("NO RESOLUTION. THE TRIAL CONTINUES.");

      // Reveal the cards in the data structure
      const newPDeck = prev.playerDeck.map(c =>
        c.id === pId ? { ...c, isRevealed: true } : c
      );
      const newODeck = prev.opponentDeck.map(c =>
        c.id === oId ? { ...c, isRevealed: true } : c
      );

      // Check if the game is actually over
      const isGameOver = roundResult === 'WIN' || roundResult === 'LOSE' || prev.round >= 5;

      // --- B. SCHEDULE THE NEXT PHASE (The "Pause") ---
      
      // We determine the delay based on context. 
      // Game Over needs a long pause (2s) to let the tragedy sink in.
      // Regular rounds need a short pause (1s) to see what happened.
      const delayTime = isGameOver ? 2000 : 1000;

      setTimeout(() => {
        // Clean up visual noise
        setShake(0);
        setFlash('none');
        setFlavorText(null); // Clear text for next round

        if (isGameOver) {
          // TRANSITION TO GAME OVER
          setGame(current => ({
            ...current,
            status: 'FINISHED', // <--- This triggers the overlay
            result: roundResult === 'PENDING' ? 'DRAW' : roundResult // Handle draw case
          }));
        } else {
          // TRANSITION TO NEXT ROUND
          setGame(current => ({
            ...current,
            status: 'SELECTING', // <--- Re-enable player input
            round: current.round + 1,
            playerSelection: null,
            opponentSelection: null
          }));
        }
      }, delayTime);

      // --- RETURN INTERMEDIATE STATE ---
      // We keep the status as 'REVEALING' (or 'RESOLVING'). 
      // This keeps the cards visible but input locked.
      return {
        ...prev,
        playerDeck: newPDeck,
        opponentDeck: newODeck,
        status: 'REVEALING', // Keep cards shown!
        result: isGameOver ? roundResult : 'PENDING', // Store result but don't show overlay yet
        // Do NOT increment round yet. Wait for the timeout.
      };
    });
  };

  // --- RENDER ---

  // 🟢 SHOW SELECTOR if no difficulty chosen yet
  if (!selectedDifficulty) {
    return <DifficultySelector onSelect={handleDifficultySelect} />;
  }

  return (
    <motion.div 
      variants={screenShake}
      animate={shake > 0 ? "shake" : "idle"}
      custom={shake}
      className="min-h-screen bg-black text-white flex flex-col items-center justify-between p-6 relative overflow-hidden"
      style={{ 
        filter: psychProfile.visualDistortion ? "contrast(1.2) brightness(0.9)" : "none" 
      }}
    >
      
      {/* 1. Cinematic Overlays */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay z-0"></div>
      
      <motion.div 
        variants={flashEffect}
        animate={flash === 'red' ? 'triggerRed' : flash === 'white' ? 'trigger' : 'idle'}
        className="absolute inset-0 pointer-events-none z-60"
      />

      <CinematicLayer 
        countdownValue={cinematicCountdown}
        flavorText={flavorText}
        isCritical={game.status === 'REVEALING'}
      />

      {/* 2. Top UI: Timer */}
      <div className="w-full max-w-2xl z-20 mt-8">
         <PressureTimer 
           isActive={game.status === 'SELECTING'}
           dilation={psychProfile.timeDilation}
           onTimeout={triggerAutoPick} 
         />
      </div>

      {/* 3. Opponent Area */}
      <div className="w-full max-w-4xl flex flex-col items-center mt-8 z-10">
        <div className="flex gap-4 h-36 md:h-48">
          {game.opponentDeck.map((card) => (
             <motion.div
               key={card.id}
               animate={{ 
                 y: game.opponentSelection === card.id ? 40 : 0,
                 scale: game.opponentSelection === card.id ? 1.05 : 1,
                 opacity: card.isRevealed ? 0.8 : 1
               }}
               className={clsx(
                 "relative aspect-2/3 h-full rounded-sm shadow-xl transition-all duration-500",
                 game.opponentSelection === card.id && "z-40 shadow-red-900/50 shadow-2xl"
               )}
             >
               <CardVisual type={card.type} isRevealed={card.isRevealed} isPlayer={false} />
             </motion.div>
          ))}
        </div>
      </div>

      {/* 4. Player Area */}
      <div className="w-full max-w-4xl flex flex-col items-center mb-12 z-10">
        <div className="flex gap-4 h-36 md:h-48">
          <AnimatePresence>
          {game.playerDeck.map((card) => (
             <motion.button
               key={card.id}
               disabled={card.isRevealed || game.status !== 'SELECTING'}
               onClick={() => handleCardSelect(card.id)}
               whileHover={!card.isRevealed && game.status === 'SELECTING' ? { y: -20 } : {}}
               animate={{
                 y: game.playerSelection === card.id ? -40 : 0,
                 opacity: card.isRevealed ? 0.4 : 1,
               }}
               className={clsx(
                 "relative aspect-2/3 h-full rounded-sm shadow-xl transition-all duration-300",
                 game.playerSelection === card.id && "z-40 shadow-blue-900/50 shadow-2xl border-blue-500"
               )}
             >
               <CardVisual type={card.type} isRevealed={card.isRevealed} isPlayer={true} />
             </motion.button>
          ))}
          </AnimatePresence>
        </div>
      </div>

      {/* 5. Retry Button (Only appears at end) */}
      <AnimatePresence>
        {game.status === 'FINISHED' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }} // Slow fade-in
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md"
          >
            {/* 1. The Verdict */}
            <motion.h1 
              initial={{ y: 20, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }} // Appears after background settles
              className={clsx(
                "text-6xl md:text-8xl font-black mb-8 tracking-tighter uppercase",
                game.result === 'WIN' ? "text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" : "text-red-600 drop-shadow-[0_0_15px_rgba(220,38,38,0.5)]"
              )}
            >
              {game.result === 'WIN' ? "VICTORY" : "FAILURE"}
            </motion.h1>

            {/* 2. Subtext / Reason (Optional Context) */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="text-neutral-500 font-mono text-xs tracking-[0.3em] mb-12 uppercase"
            >
              {game.result === 'WIN' ? "Subject Qualified." : "Protocol Failed."}
            </motion.p>

            {/* 3. The Restart Button (Delayed to prevent rage-clicking) */}
            <motion.button 
              onClick={() => window.location.reload()} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 1 }} // 2.5s delay forces reflection
              className={clsx(
                "px-8 py-3 border transition-all font-mono text-sm tracking-widest uppercase group relative overflow-hidden",
                "border-neutral-700 text-neutral-400 hover:text-white hover:border-white hover:bg-neutral-900"
              )}
            >
              <span className="relative z-10">Re-Initialize Sequence</span>
              {/* Subtle hover fill */}
              <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}

export default withLandscapeOnly(ECardGame);