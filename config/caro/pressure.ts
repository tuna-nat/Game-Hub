import { DifficultyLevel } from './difficulty';

export const PRESSURE_CONFIG = {
  // Turn duration in seconds per difficulty
  TIMER: {
    NORMAL: 30,
    HARD: 15,
    ASIAN: 10,
  },
  // Thresholds for visual intensity
  INTENSITY: {
    LOW: 0,
    MEDIUM: 5,   // Turn number
    HIGH: 15,    // Turn number
    CRITICAL: 30 // Turn number
  }
};

export const PSYCHO_MESSAGES = {
  TIMEOUT: ["Hesitation is fatal.", "Time dissolves.", "Are you afraid?"],
  BLOCK: ["Too obvious.", "Denied.", "Predictable."],
  THREAT: ["Check.", "I see you.", "There is no escape."],
  ERROR: ["Mistake.", "Regrettable.", "Careless."],
  IDLE: ["Waiting...", "Calculate.", "Your move."],
};

export const getTurnDuration = (difficulty: DifficultyLevel): number => {
  return PRESSURE_CONFIG.TIMER[difficulty] || 30;
};