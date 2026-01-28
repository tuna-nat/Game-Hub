import { GameConfig, DifficultyLevel } from './types';

export const DIFFICULTY_SETTINGS: Record<DifficultyLevel, GameConfig> = {
  NORMAL: {
    spawnInterval: 1200,
    fallSpeed: 15,       // Takes ~6.6 seconds to fall
    speedIncrement: 0.2, // Gradual speed up
    spawnDecay: 10,      // Spawns get slightly faster
  },
  HARD: {
    spawnInterval: 800,
    fallSpeed: 25,       // Takes ~4 seconds
    speedIncrement: 0.5,
    spawnDecay: 15,
  },
  ASIAN: {
    spawnInterval: 350,  // "I can't blink" territory
    fallSpeed: 45,       // Takes ~2.2 seconds
    speedIncrement: 1.5, // Ramps up aggressively
    spawnDecay: 5,       // Cap spawn rate quickly
  },
};

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const COLORS = [
  '#22d3ee', // Cyan
  '#f472b6', // Pink
  '#a78bfa', // Purple
  '#34d399', // Emerald
];