import { BoardState, Player } from './types';
import { BOARD_SIZE } from '@/config/caro/constants';

export const SCORES = {
  WIN: 100_000_000,
  
  OPEN_FOUR: 10_000_000, 
  CLOSED_FOUR: 5_000_000,
  
  OPEN_THREE: 1_000_000,
  CLOSED_THREE: 10_000,
  
  OPEN_TWO: 1_000,
  CLOSED_TWO: 100,
  
  ONE: 10,
};

// FACTOR: How much to penalize a line if it is blocked by a wall (boundary) vs an opponent.
// 0.5 means a wall-blocked line is worth half of an opponent-blocked line.
const BOUNDARY_PENALTY = 0.5;

/**
 * Helper to determine what exists at a specific coordinate.
 * Returns: 'EMPTY' | 'PLAYER' | 'OPPONENT' | 'BOUNDARY'
 */
const getCellStatus = (
  board: BoardState, 
  r: number, 
  c: number, 
  myPlayer: Player
): 'EMPTY' | 'SAME' | 'OPPONENT' | 'BOUNDARY' => {
  if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return 'BOUNDARY';
  
  const cell = board.cells[r * BOARD_SIZE + c];
  if (cell === null) return 'EMPTY';
  if (cell === myPlayer) return 'SAME';
  return 'OPPONENT';
};

/**
 * SCANNER V2: Supports "Broken" lines (Jump patterns).
 * Scans direction, allows 1 gap, checks continuity.
 */
const scanDirection = (
  board: BoardState, 
  r: number, 
  c: number, 
  dr: number, 
  dc: number, 
  player: Player
) => {
  let consecutive = 0;
  let gapIndex = -1; // Distance to the gap (if any)
  let stonesAfterGap = 0;
  let blocked = false;
  let boundaryBlocked = false;

  let currentR = r + dr;
  let currentC = c + dc;
  let steps = 0;

  // 1. Immediate scan
  while (true) {
    const status = getCellStatus(board, currentR, currentC, player);
    
    if (status === 'SAME') {
      consecutive++;
      currentR += dr;
      currentC += dc;
    } else if (status === 'EMPTY') {
      // FOUND A GAP. 
      // Mark where it is relative to start.
      gapIndex = steps + 1;
      
      // Peek ahead ONE cell to see if line continues (The "Jump")
      const nextR = currentR + dr;
      const nextC = currentC + dc;
      const nextStatus = getCellStatus(board, nextR, nextC, player);
      
      if (nextStatus === 'SAME') {
        // Yes, line continues!
        // We now switch to counting 'stonesAfterGap'
        let jumpR = nextR;
        let jumpC = nextC;
        
        while(true) {
          const jumpStatus = getCellStatus(board, jumpR, jumpC, player);
          if (jumpStatus === 'SAME') {
            stonesAfterGap++;
            jumpR += dr;
            jumpC += dc;
          } else {
            // End of jump segment
            if (jumpStatus !== 'EMPTY') {
              blocked = true;
              if (jumpStatus === 'BOUNDARY') boundaryBlocked = true;
            }
            break; // Stop scanning entirely
          }
        }
      } 
      // If next after gap is NOT same (Empty/Opponent/Boundary), we stop at the gap.
      // The gap itself acts as the "end" of the immediate segment for blocking purposes?
      // No, an empty space is "Open".
      
      break; // Stop main loop
    } else {
      // Opponent or Boundary immediately
      blocked = true;
      if (status === 'BOUNDARY') boundaryBlocked = true;
      break;
    }
    steps++;
  }

  return { consecutive, stonesAfterGap, blocked, boundaryBlocked };
};

export const getLinePatternScore = (
  board: BoardState, 
  index: number, 
  dr: number, 
  dc: number, 
  player: Player
): number => {
  const size = BOARD_SIZE;
  const cx = index % size;
  const cy = Math.floor(index / size);

  // Scan Positive
  const pos = scanDirection(board, cy, cx, dr, dc, player);
  // Scan Negative
  const neg = scanDirection(board, cy, cx, -dr, -dc, player);

  // LOGIC MERGE:
  // We effectively have a line composed of:
  // [Neg_Gap_Stones] [Neg_Consec] [CURRENT_STONE] [Pos_Consec] [Pos_Gap_Stones]
  // We need to figure out the strongest contiguous block or strongest broken block.
  
  // Total contiguous length (standard)
  const totalConsecutive = 1 + pos.consecutive + neg.consecutive;
  
  // Total length with jumps (if we assume the gaps can be filled)
  // Note: We can only effectively use ONE gap at a time to form a 5.
  // So we check:
  // 1. Pure contiguous
  // 2. Contiguous + Positive Jump
  // 3. Contiguous + Negative Jump
  
  let bestShapeScore = 0;

  // --- HELPER TO SCORE A SHAPE ---
  const scoreShape = (length: number, blockedEnds: number, isBroken: boolean) => {
    // If we formed 5, it's a win regardless of gaps (assuming gap was filled? No, wait)
    // The "Gap Scan" function counts EXISTING stones.
    // So if length is 5, it means we have 5 stones in line separated by a gap?
    // Gomoku typically requires 5 *consecutive*.
    // However, if we have X X . X X and play in the gap, that is handled by the simpler check logic.
    // Here we are evaluating playing at the EDGE of a broken pattern.
    // e.g. X X . X [HERE] -> creates X X . X X.
    
    // So 'length' here represents the potential structure size.
    
    // Penalize broken shapes slightly to prefer solid lines
    const brokenPenalty = isBroken ? 0.9 : 1.0; 
    let base = 0;

    if (length >= 5) base = SCORES.WIN; 
    else if (length === 4) base = (blockedEnds === 0 ? SCORES.OPEN_FOUR : blockedEnds === 1 ? SCORES.CLOSED_FOUR : 0);
    else if (length === 3) base = (blockedEnds === 0 ? SCORES.OPEN_THREE : blockedEnds === 1 ? SCORES.CLOSED_THREE : 0);
    else if (length === 2) base = (blockedEnds === 0 ? SCORES.OPEN_TWO : blockedEnds === 1 ? SCORES.CLOSED_TWO : 0);
    else base = SCORES.ONE;

    return Math.floor(base * brokenPenalty);
  };

  const startBlocked = neg.blocked ? 1 : 0;
  const endBlocked = pos.blocked ? 1 : 0;

  // 1. Evaluate Pure Contiguous
  const scoreSolid = scoreShape(totalConsecutive, startBlocked + endBlocked, false);
  bestShapeScore = Math.max(bestShapeScore, scoreSolid);

  // 2. Evaluate with Positive Jump (Neg_Solid + Self + Pos_Solid + Pos_Jump)
  // This forms a line like: OOO X OO . O
  // The 'blocked' status at the far positive end is pos.blocked (which applies to the end of the jump)
  // The 'blocked' status at negative end is neg.blocked (startBlocked)
  // But wait, there is a gap inside.
  // Pattern: [NegPart] X [PosPart] . [PosJump]
  // The "gap" is technically an open space, but it breaks the line.
  // A "Broken 4" (e.g. X X . X X) is effectively an Open 3 in threat because it takes 1 move to connect.
  // Actually, X X . X X is STRONGER than Open 3. It forces a block in the middle.
  // If not blocked, next move connects it to 5 (if 5th stone exists?) No.
  // If I have X X . X X, I need ONE move to win (fill gap).
  // So X X . X X is equivalent to Open 4 (requires 1 move to win).
  
  if (pos.stonesAfterGap > 0) {
    const len = totalConsecutive + pos.stonesAfterGap;
    // For the purpose of Gomoku threats, a broken line that sums to 4 or more is a huge threat.
    // However, strictly speaking, 5-in-a-row must be consecutive. 
    // We treat "Broken 4" (len=4) as creating a threat that requires answering.
    
    // The end is blocked if the jump segment was blocked.
    // The start is blocked if the negative segment was blocked.
    // BUT we also have an internal gap.
    // We treat the internal gap as "Open" effectively? 
    // No, standard scoring applies to the total stones.
    const s = scoreShape(len, startBlocked + (pos.blocked ? 1 : 0), true);
    bestShapeScore = Math.max(bestShapeScore, s);
  }

  // 3. Evaluate with Negative Jump
  if (neg.stonesAfterGap > 0) {
    const len = totalConsecutive + neg.stonesAfterGap;
    const s = scoreShape(len, (neg.blocked ? 1 : 0) + endBlocked, true);
    bestShapeScore = Math.max(bestShapeScore, s);
  }

  // Boundary Penalty Application (Sub-Phase A Logic Integration)
  if (bestShapeScore > 0) {
    // Crude approximation: if any side blocked by boundary, apply penalty
    if ((neg.boundaryBlocked && neg.blocked) || (pos.boundaryBlocked && pos.blocked)) {
       bestShapeScore = Math.floor(bestShapeScore * BOUNDARY_PENALTY);
    }
  }

  return bestShapeScore;
};

// Wrapper for detailed evaluation (Preserved for API compatibility)
export const getDetailedEvaluation = (board: BoardState, index: number, player: Player) => {
  const directions = [ [0, 1], [1, 0], [1, 1], [1, -1] ];
  let totalScore = 0;
  let maxSingleDirectionScore = 0;
  let threatsFound = 0;

  for (const [dr, dc] of directions) {
    const score = getLinePatternScore(board, index, dr, dc, player);
    totalScore += score;
    if (score > maxSingleDirectionScore) maxSingleDirectionScore = score;
    if (score >= SCORES.OPEN_THREE) threatsFound++;
  }
  return { totalScore, maxSingleDirectionScore, threatsFound };
};