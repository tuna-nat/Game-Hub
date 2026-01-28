import { DifficultyLevel } from '@/config/caro/difficulty'; // Import the type

export type Player = 'X' | 'O';
export type CellValue = Player | null;

export interface BoardState {
  cells: CellValue[];
  lastMove: number | null;
}

export interface GameState {
  board: BoardState;
  turn: Player;
  winner: Player | 'DRAW' | null;
  isGameOver: boolean;
  difficulty: DifficultyLevel | null; // NEW: Track selected difficulty
}