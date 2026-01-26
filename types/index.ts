export type GameStatus = 'AVAILABLE' | 'LOCKED' | 'COMING_SOON';

export interface Game {
  id: string;
  title: string;
  description: string; // The provocative description
  difficulty: 'EASY' | 'HARD' | 'IMPOSSIBLE'; // AI Difficulty
  status: GameStatus;
  accentColor: string; // Hex code or Tailwind class specific to the game
}