// config/cheats.ts
import { DifficultyLevel } from './difficulty';

export const CHEAT_CONFIG = {
  // TIME: How much faster the timer ticks compared to reality
  TIME_DILATION: {
    NORMAL: 1.0, // Fair
    HARD: 1.2,   // 20% faster
    ASIAN: 1.5,  // 50% faster (10s becomes ~6.6s)
  },
  
  // RHYTHM: Artificial delays to mess with intuition (ms)
  DELAY_STRATEGIES: {
    INSTANT: 400,   // "I knew you'd pick that."
    HESITATION: 3500, // "I am struggling... or am I?"
    STANDARD: 1500,
  },

  // GASLIGHTING TEXTS
  TEXTS: {
    // Triggered when player waits too long (> 5s)
    HESITATION: [
      "DOUBT IS WEAKNESS.",
      "YOU ARE OVERTHINKING.",
      "PREDICTABLE DELAY.",
    ],
    // Triggered randomly on High Difficulty
    PARANOIA: [
      "ARE YOU SURE?",
      "I KNOW YOUR PATTERN.",
      "A MISTAKE.",
      "TOO OBVIOUS.",
    ],
    // Triggered after a player win (to minimize it)
    DIMINISH: [
      "LUCK.",
      "IRRELEVANT.",
      "CALCULATING ADJUSTMENT.",
    ]
  }
};

export const getCheatLevel = (diff: DifficultyLevel) => {
  if (diff === 'NORMAL') return 0;
  if (diff === 'HARD') return 0.5;
  return 1; // ASIAN
};