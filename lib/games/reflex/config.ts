import { TileConfig } from './types';

// 2x2 Grid for maximum speed/panic focus. 
// Keys map to Q, W, A, S for ergonomic hand placement.
export const TILES: TileConfig[] = [
  { id: 0, key: 'q', color: 'bg-red-500' },
  { id: 1, key: 'w', color: 'bg-blue-500' },
  { id: 2, key: 'a', color: 'bg-green-500' },
  { id: 3, key: 's', color: 'bg-yellow-500' },
];

export const CONFIG = {
  INITIAL_TIME_MS: 1500, // Start with 1.5s (generous)
  MIN_TIME_MS: 350,      // Cap at 350ms (human reaction limit territory)
  DECAY_RATE: 0.98,      // Time multiplies by 0.98 every correct hit
  PENALTY_MS: 0,         // No time penalty, instant death on mistake
};