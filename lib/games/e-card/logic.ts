// lib/games/ecard/logic.ts

import { DifficultyLevel } from '@/config/e-card/difficulty';

export type CardType = 'EMPEROR' | 'CITIZEN' | 'SLAVE';
export type PlayerRole = 'EMPEROR_SIDE' | 'SLAVE_SIDE';
export type GameResult = 'WIN' | 'LOSE' | 'DRAW' | 'PENDING';

export interface Card {
  id: string;
  type: CardType;
  isRevealed: boolean;
}

export interface GameState {
  difficulty: DifficultyLevel;
  playerRole: PlayerRole;
  playerDeck: Card[];
  opponentDeck: Card[];
  round: number;
  status: 'SELECTING' | 'REVEALING' | 'FINISHED';
  result: GameResult;
  playerSelection: string | null; // Card ID
  opponentSelection: string | null; // Card ID
  log: string[]; // History of moves
}

// Rule Matrix: Returns result for Player 1
export const resolveRound = (card1: CardType, card2: CardType): GameResult => {
  if (card1 === card2) return 'DRAW';

  if (card1 === 'EMPEROR') {
    return card2 === 'CITIZEN' ? 'WIN' : 'LOSE'; // Emperor loses to Slave
  }
  if (card1 === 'CITIZEN') {
    return card2 === 'SLAVE' ? 'WIN' : 'LOSE'; // Citizen loses to Emperor
  }
  if (card1 === 'SLAVE') {
    return card2 === 'EMPEROR' ? 'WIN' : 'LOSE'; // Slave kills Emperor
  }
  return 'DRAW';
};

// Deck Generators
export const createDeck = (role: PlayerRole): Card[] => {
  const deck: Card[] = [];
  
  // 4 Citizens for everyone
  for (let i = 0; i < 4; i++) {
    deck.push({ id: `cit-${role}-${i}`, type: 'CITIZEN', isRevealed: false });
  }

  // 1 Special card
  if (role === 'EMPEROR_SIDE') {
    deck.push({ id: `emp-${role}`, type: 'EMPEROR', isRevealed: false });
  } else {
    deck.push({ id: `slv-${role}`, type: 'SLAVE', isRevealed: false });
  }

  return deck.sort(() => Math.random() - 0.5); // Shuffle
};