import { CONFIG, TILES } from './config';

/**
 * Calculates the allowed time window for the next turn based on current score.
 * Difficulty ramps logarithmically/exponentially.
 */
export const getNextTimeWindow = (currentScore: number): number => {
  const newTime = CONFIG.INITIAL_TIME_MS * Math.pow(CONFIG.DECAY_RATE, currentScore);
  return Math.max(newTime, CONFIG.MIN_TIME_MS);
};

/**
 * Picks a random tile. 
 * Optional: prevent same tile twice in a row for higher physical movement cost.
 */
export const getNextTileIndex = (currentIndex: number | null): number => {
  let nextIndex = Math.floor(Math.random() * TILES.length);
  // Simple logic: just pick random. If you want to force movement, uncomment below:
  // while (nextIndex === currentIndex && TILES.length > 1) {
  //   nextIndex = Math.floor(Math.random() * TILES.length);
  // }
  return nextIndex;
};