export type DifficultyLevel = 'NORMAL' | 'HARD' | 'ASIAN';

export interface GameConfig {
  spawnInterval: number; // ms between spawns
  fallSpeed: number;     // % of screen per second
  speedIncrement: number; // % speed increase per second (scaling)
  spawnDecay: number;    // ms reduction in spawn interval per second
}

export interface Ball {
  id: string;
  char: string;
  x: number; // 0-90% (to account for width)
  y: number; // 0-100%
  color: string;
}

export interface GameState {
  status: 'MENU' | 'PLAYING' | 'GAME_OVER';
  lives: number;
  score: number;
  difficulty: DifficultyLevel;
}