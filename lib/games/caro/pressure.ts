import { BoardState, Player } from './types';
import { getDetailedEvaluation, SCORES } from './evaluator'; // UPDATED IMPORTS
import { AI_SYMBOL, PLAYER_SYMBOL } from '@/config/caro/constants';
import { PSYCHO_MESSAGES } from '@/config/caro/pressure';

/**
 * Determines a taunt message based on the move just made.
 */
export const getTauntMessage = (
  board: BoardState, 
  moveIndex: number, 
  player: Player,
  isAiMove: boolean
): string | null => {
  if (!isAiMove) return null; // Only AI talks

  // 1. ANALYZE DEFENSE (Did AI block the player?)
  // We check the spot the AI just played. If the PLAYER had played there, what was the threat?
  const defense = getDetailedEvaluation(board, moveIndex, PLAYER_SYMBOL);
  
  // NEW THRESHOLD LOGIC:
  // SCORES.OPEN_THREE (1,000,000) or higher means the player had a serious winning path.
  // Blocking it deserves a taunt.
  if (defense.maxSingleDirectionScore >= SCORES.OPEN_THREE) {
    return getRandom(PSYCHO_MESSAGES.BLOCK);
  }

  // 2. ANALYZE ATTACK (Did AI create a threat?)
  // We check the spot the AI just played for its own offensive value.
  const attack = getDetailedEvaluation(board, moveIndex, AI_SYMBOL);
  
  // NEW THRESHOLD LOGIC:
  // Creating an OPEN_THREE or OPEN_FOUR is a major escalation.
  if (attack.maxSingleDirectionScore >= SCORES.OPEN_THREE) {
    return getRandom(PSYCHO_MESSAGES.THREAT);
  }

  // 3. Random unnerving comment (Low probability background pressure)
  if (Math.random() > 0.85) {
    return getRandom(PSYCHO_MESSAGES.IDLE);
  }

  return null;
};

const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];