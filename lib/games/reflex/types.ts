export type GameStatus = 'idle' | 'playing' | 'game_over';

export interface GameState {
  status: GameStatus;
  score: number;
  activeTileIndex: number | null; // The tile currently lit up
  deadline: number; // Timestamp when the current turn expires
}

export type TileConfig = {
  id: number;
  key: string; // Keyboard key mapped to this tile (e.g., 'q', 'w')
  color: string;
};