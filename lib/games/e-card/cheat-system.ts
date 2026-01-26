// lib/games/ecard/cheat-system.ts
import { GameState } from './logic';
import { CHEAT_CONFIG, getCheatLevel } from '@/config/e-card/cheats';

export interface PsychProfile {
  timeDilation: number; // Multiplier for timer speed
  rhythmDelay: number;  // How long the opponent "thinks"
  psychText: string | null;
  visualDistortion: boolean; // Should the screen glitch?
}

export const calculatePsychProfile = (game: GameState): PsychProfile => {
  const intensity = getCheatLevel(game.difficulty);
  const isCriticalRound = game.round >= 3;

  // 1. TIME MANIPULATION
  // Asian difficulty accelerates time in critical rounds to panic the player.
  let dilation = CHEAT_CONFIG.TIME_DILATION[game.difficulty];
  if (game.difficulty === 'ASIAN' && isCriticalRound) {
    dilation += 0.3; // Extreme speed pressure in endgame
  }

  // 2. RHYTHM MANIPULATION
  // If player won last round, Opponent plays INSTANTLY (Aggression).
  // If player lost, Opponent waits (Savoring/Mocking).
  let delay = CHEAT_CONFIG.DELAY_STRATEGIES.STANDARD;
  
  if (intensity > 0) {
    if (game.result === 'WIN') {
      delay = CHEAT_CONFIG.DELAY_STRATEGIES.INSTANT; // Snap back
    } else if (game.result === 'LOSE') {
      delay = CHEAT_CONFIG.DELAY_STRATEGIES.HESITATION; // Let them stew
    } else if (isCriticalRound) {
       // Randomize rhythm in critical rounds to break timing intuition
       delay = Math.random() > 0.5 
         ? CHEAT_CONFIG.DELAY_STRATEGIES.INSTANT 
         : CHEAT_CONFIG.DELAY_STRATEGIES.HESITATION;
    }
  }

  // 3. TEXT MANIPULATION (Gaslighting)
  let text = null;
  if (intensity > 0 && Math.random() > 0.7) {
    const list = CHEAT_CONFIG.TEXTS.PARANOIA;
    text = list[Math.floor(Math.random() * list.length)];
  }

  return {
    timeDilation: dilation,
    rhythmDelay: delay,
    psychText: text,
    visualDistortion: intensity === 1 && isCriticalRound // Only glich on Asian + Late Game
  };
};