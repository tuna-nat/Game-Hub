import { BoardState } from './types';
import { BOARD_SIZE, AI_SYMBOL, PLAYER_SYMBOL } from '@/config/caro/constants';
import { DifficultyLevel } from '@/config/caro/difficulty';
import { getDetailedEvaluation, SCORES } from './evaluator';

/**
 * Gets all empty cells that are adjacent to existing pieces.
 * Optimization: Reduces search space from 225 to ~20-30 relevant cells.
 */
const getRelevantCells = (board: BoardState): number[] => {
  const relevant = new Set<number>();
  const size = BOARD_SIZE;
  const cells = board.cells;

  // If board is empty, start center
  if (board.lastMove === null) return [Math.floor((size * size) / 2)];

  // Scan board for existing pieces
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] !== null) {
      const cx = i % size;
      const cy = Math.floor(i / size);

      // Check 1-tile radius neighbors
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          
          const nx = cx + dx;
          const ny = cy + dy;

          if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
            const idx = ny * size + nx;
            if (cells[idx] === null) {
              relevant.add(idx);
            }
          }
        }
      }
    }
  }

  return Array.from(relevant);
};

// --- NORMAL AI (Forgiving) ---
const getNormalMove = (board: BoardState): number => {
  const candidates = getRelevantCells(board);
  if (candidates.length === 0) return -1;
  // 40% chance to just pick random nearby cell
  if (Math.random() < 0.4) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  // Otherwise simple heuristic
  let bestMove = candidates[0];
  let maxScore = -1;
  for (const idx of candidates) {
    // Normal only looks at its own offense
    const { totalScore } = getDetailedEvaluation(board, idx, AI_SYMBOL);
    if (totalScore > maxScore) {
      maxScore = totalScore;
      bestMove = idx;
    }
  }
  return bestMove;
};

// --- HARD AI (Reactive / Solid) ---
// --- HARD AI (Updated with Shortcuts) ---
const getHardMove = (board: BoardState): number => {
  const candidates = getRelevantCells(board);
  let bestMove = -1;
  let highestWeight = -Infinity;

  // Track if we found a mandatory block to prevent overriding it with a "good" move
  let forcedBlockFound = false;

  for (const idx of candidates) {
    const attack = getDetailedEvaluation(board, idx, AI_SYMBOL);
    
    // SHORTCUT 1: INSTANT WIN
    // If this move wins, take it. No debate.
    if (attack.maxSingleDirectionScore >= SCORES.WIN) {
      return idx;
    }

    const defense = getDetailedEvaluation(board, idx, PLAYER_SYMBOL);

    // SHORTCUT 2: FORCED BLOCK (Opponent has 4)
    // If opponent score >= WIN, it means they have 4 now and will place 5th.
    // We MUST block.
    if (defense.maxSingleDirectionScore >= SCORES.WIN) {
      // We found a move that blocks a win.
      // We set a flag so we don't accidentally pick a "strategic" move later.
      // However, there might be *multiple* spots to block (rare in 4-in-row, but possible).
      // We prioritize this immediately.
      if (!forcedBlockFound) {
         highestWeight = SCORES.WIN; // Set the bar to WIN level
         bestMove = idx;
         forcedBlockFound = true;
      }
      continue; // Skip standard weighting, we are in emergency mode
    }
    
    // If we are already in forced block mode, ignore non-forced moves
    if (forcedBlockFound) continue;

    // Standard Hard Logic (Defense slightly favored)
    let moveWeight = 0;
    
    if (defense.maxSingleDirectionScore >= SCORES.OPEN_FOUR) {
       // Opponent has Open 3 (about to make Open 4). High priority block.
       moveWeight = SCORES.OPEN_FOUR;
    } else {
       moveWeight = Math.max(attack.totalScore, defense.totalScore * 1.1);
    }

    if (moveWeight > highestWeight) {
      highestWeight = moveWeight;
      bestMove = idx;
    }
  }

  return bestMove;
};

// --- ASIAN AI (Ruthless / Double Threat) ---
// --- ASIAN AI (Updated with Shortcuts) ---
const getAsianMove = (board: BoardState): number => {
  const candidates = getRelevantCells(board);
  const size = BOARD_SIZE;
  const centerIdx = Math.floor((size * size) / 2);

  let bestMove = -1;
  let highestWeight = -Infinity;
  let forcedBlockFound = false;

  for (const idx of candidates) {
    const attack = getDetailedEvaluation(board, idx, AI_SYMBOL);

    // SHORTCUT 1: EXECUTION
    // Winning is the ultimate priority.
    if (attack.maxSingleDirectionScore >= SCORES.WIN) return idx;

    const defense = getDetailedEvaluation(board, idx, PLAYER_SYMBOL);

    // SHORTCUT 2: EMERGENCY BLOCK
    if (defense.maxSingleDirectionScore >= SCORES.WIN) {
       // We MUST block. 
       // Note: We don't return immediately because if there are TWO ways to block,
       // we might want to pick the one that also gives us some attack value.
       // But generally, any block is acceptable.
       if (!forcedBlockFound) {
          highestWeight = SCORES.WIN; 
          bestMove = idx;
          forcedBlockFound = true;
       } else {
          // If we already have a block candidate, compare them!
          // Tie-breaker: Which block gives us more attack?
          // The 'weight' for a forced block is SCORES.WIN + attack.totalScore
          const currentBlockWeight = SCORES.WIN + attack.totalScore;
          if (currentBlockWeight > highestWeight) {
             highestWeight = currentBlockWeight;
             bestMove = idx;
          }
       }
       continue;
    }

    if (forcedBlockFound) continue;

    // --- STANDARD ASIAN LOGIC ---
    let moveWeight = 0;

    if (defense.maxSingleDirectionScore >= SCORES.OPEN_FOUR) {
      moveWeight = SCORES.WIN - 1; 
    } 
    else if (attack.maxSingleDirectionScore >= SCORES.OPEN_FOUR) {
      moveWeight = SCORES.WIN - 2; 
    }
    else if (defense.maxSingleDirectionScore >= SCORES.CLOSED_FOUR) {
      moveWeight = SCORES.CLOSED_FOUR + defense.totalScore; 
    }
    else if (defense.maxSingleDirectionScore >= SCORES.OPEN_THREE) {
       moveWeight = SCORES.OPEN_THREE + defense.totalScore;
    }
    else {
      let baseScore = attack.totalScore * 1.2 + defense.totalScore * 1.0;
      if (attack.threatsFound >= 2) {
        baseScore *= 2.0; 
      }
      const distFromCenter = Math.abs((idx % size) - (centerIdx % size)) + Math.abs(Math.floor(idx/size) - Math.floor(centerIdx/size));
      baseScore += (size - distFromCenter) * 10;
      moveWeight = baseScore;
    }

    if (moveWeight > highestWeight) {
      highestWeight = moveWeight;
      bestMove = idx;
    }
  }

  return bestMove;
};

// --- MAIN CONTROLLER ---
export const getBestMove = (board: BoardState, difficulty: DifficultyLevel | null): number => {
  const level = difficulty || 'NORMAL';
  
  switch (level) {
    case 'ASIAN': return getAsianMove(board);
    case 'HARD': return getHardMove(board);
    case 'NORMAL': 
    default: return getNormalMove(board);
  }
};