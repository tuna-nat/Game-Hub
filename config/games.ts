// config/games.ts

export type GameStatus = 'AVAILABLE' | 'LOCKED' | 'COMING_SOON';
export type Difficulty = 'STANDARD' | 'SEVERE' | 'CRITICAL' | 'IMPOSSIBLE';

export interface Game {
  id: string;
  title: string;
  description: string;
  status: GameStatus;
  difficulty: Difficulty;
  playerCount: number; // Current players in the protocol
  thumbnailColor: string; // Hex for accent glow
}

export const GAMES: Game[] = [
  {
    id: 'e-card',
    title: 'EMPEROR CARD 👑 🧎‍♂️',
    description: 'E-Card is a psychological mind game between two opposing sides: the Emperor and the Slave. Each player holds an asymmetric deck with rock–paper–scissors-style rules: the Emperor defeats Citizens, Citizens defeat the Slave, but the Slave can overthrow the Emperor. Victory depends not on luck, but on reading the opponent, hiding key cards, and striking at the perfect moment.',
    status: 'AVAILABLE',
    difficulty: 'IMPOSSIBLE',
    playerCount: 842,
    thumbnailColor: '#ef4444', // Red-500
  },
  {
    id: 'pattern-void',
    title: 'Pattern Decay',
    description: 'Memory retention trial. The sequence accelerates until you break.',
    status: 'AVAILABLE',
    difficulty: 'SEVERE',
    playerCount: 129,
    thumbnailColor: '#a855f7', // Purple-500
  },
  {
    id: 'cipher-break',
    title: 'Cryptic Gate',
    description: 'Logic endurance test. Solve the entropy before the timer purges you.',
    status: 'LOCKED',
    difficulty: 'CRITICAL',
    playerCount: 0,
    thumbnailColor: '#22c55e', // Green-500
  },
  {
    id: 'blind-faith',
    title: 'Dark Echo',
    description: 'Audio-only navigation. Trust your senses, not your sight.',
    status: 'COMING_SOON',
    difficulty: 'IMPOSSIBLE',
    playerCount: 0,
    thumbnailColor: '#64748b', // Slate-500
  },
];