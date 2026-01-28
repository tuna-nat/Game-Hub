import { BOARD_SIZE, WIN_STREAK } from '@/config/caro/constants';
import { BoardState, CellValue, Player } from './types';

/**
 * Initializes an empty board
 */
export const createInitialBoard = (): BoardState => ({
  cells: Array(BOARD_SIZE * BOARD_SIZE).fill(null),
  lastMove: null,
});

/**
 * Validates if a move is legal
 */
export const isValidMove = (board: BoardState, index: number): boolean => {
  if (index < 0 || index >= board.cells.length) return false;
  return board.cells[index] === null;
};

/**
 * Applies a move to the board and returns a NEW board state (Immutability)
 */
export const applyMove = (board: BoardState, index: number, player: Player): BoardState => {
  const newCells = [...board.cells];
  newCells[index] = player;
  
  return {
    cells: newCells,
    lastMove: index,
  };
};

/**
 * Checks for a win condition based on the last move made.
 * Directions: Horizontal, Vertical, Diagonal (\), Anti-Diagonal (/)
 */
export const checkWin = (board: BoardState, lastMoveIndex: number, player: Player): boolean => {
  if (lastMoveIndex === null) return false;

  const x = lastMoveIndex % BOARD_SIZE;
  const y = Math.floor(lastMoveIndex / BOARD_SIZE);
  const cells = board.cells;

  // Helper to safely get cell content
  const getCell = (r: number, c: number) => {
    if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return null;
    return cells[r * BOARD_SIZE + c];
  };

  // Check all 4 axes
  const directions = [
    [0, 1],   // Horizontal
    [1, 0],   // Vertical
    [1, 1],   // Diagonal
    [1, -1]   // Anti-Diagonal
  ];

  for (const [dr, dc] of directions) {
    let count = 1; // Count the piece we just placed

    // Check forward
    let r = y + dr;
    let c = x + dc;
    while (getCell(r, c) === player) {
      count++;
      r += dr;
      c += dc;
    }

    // Check backward
    r = y - dr;
    c = x - dc;
    while (getCell(r, c) === player) {
      count++;
      r -= dr;
      c -= dc;
    }

    if (count >= WIN_STREAK) return true;
  }

  return false;
};

/**
 * Checks if the board is full (Draw)
 */
export const checkDraw = (board: BoardState): boolean => {
  return board.cells.every((cell) => cell !== null);
};

export const getWinningLine = (board: BoardState, lastMoveIndex: number, player: Player): number[] | null => {
  if (lastMoveIndex === null) return null;

  const x = lastMoveIndex % BOARD_SIZE;
  const y = Math.floor(lastMoveIndex / BOARD_SIZE);
  const cells = board.cells;
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];

  for (const [dr, dc] of directions) {
    let line = [lastMoveIndex];

    // Check forward
    let r = y + dr;
    let c = x + dc;
    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && cells[r * BOARD_SIZE + c] === player) {
      line.push(r * BOARD_SIZE + c);
      r += dr;
      c += dc;
    }

    // Check backward
    r = y - dr;
    c = x - dc;
    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && cells[r * BOARD_SIZE + c] === player) {
      line.push(r * BOARD_SIZE + c);
      r -= dr;
      c -= dc;
    }

    if (line.length >= WIN_STREAK) return line;
  }
  return null;
};