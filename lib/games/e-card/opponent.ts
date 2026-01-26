// lib/games/ecard/opponent.ts
import { Card, PlayerRole } from './logic';
import { DifficultyLevel } from '@/config/e-card/difficulty'; // <--- NEW IMPORT


/**
 * Calculates the probability (0.0 - 1.0) of the opponent playing their KEY card
 * (Emperor or Slave) based on the current game state and difficulty profile.
 */
const getAggressionIndex = (round: number, difficulty: DifficultyLevel): number => {
  // 🟢 NORMAL: Predictable randomness.
  // Intent: The opponent is just "playing cards". It might blunder early.
  if (difficulty === 'NORMAL') {
    return 0.15; // 15% flat chance per round to drop the nuke.
  }

  // 🔴 HARD: Ramp-up pressure.
  // Intent: The opponent holds the card, building tension. 
  // As rounds progress, it becomes desperate to win.
  if (difficulty === 'HARD') {
    switch (round) {
      case 1: return 0.0;  // Never play key card round 1 (Scouting)
      case 2: return 0.2;  // Slight risk
      case 3: return 0.5;  // Coin flip
      case 4: return 0.8;  // High pressure
      default: return 1.0; // Last stand
    }
  }

  // 🩸 ASIAN: The "Sniper" Curve.
  // Intent: Psychological manipulation. 
  // R1/R2: Lull the player into a rhythm of "Drawing".
  // R3: The Kill Zone. Most players mistakenly feel safe here.
  // R4: The Bluff. If R3 failed (both played Citizen), player expects Emperor now. 
  //     So we switch BACK to Citizen to waste their counter-card.
  if (difficulty === 'ASIAN') {
    switch (round) {
      case 1: return 0.0; // PURE BAIT. "I am harmless."
      case 2: return 0.0; // DEEP BAIT. "I am saving it for the end."
      case 3: return 0.95; // THE SNIPE. Punish the player's complacency.
      case 4: return 0.1; // THE MIND GAME. Player panics and blocks; we play safe.
      default: return 1.0;
    }
  }

  return 0.5;
};

/**
 * STRATEGY:
 * The opponent (The System) plays differently based on its role.
 * * If System is EMPEROR:
 * - It wants to crush you safely.
 * - It might save the Emperor card for later rounds to bait out your Slave.
 * * If System is SLAVE:
 * - It is desperate.
 * - It might try to snipe your Emperor early (risky) or wait until you feel safe.
 */

export const selectOpponentCard = (
  deck: Card[], 
  role: PlayerRole, 
  round: number, 
  difficulty: DifficultyLevel
): string => {
  
  // 1. Analyze Resources
  const availableCards = deck.filter(c => !c.isRevealed);
  
  // Edge Case: No choice left
  if (availableCards.length === 0) return '';
  if (availableCards.length === 1) return availableCards[0].id;

  // 2. Identify Options
  // The "Key" card is the one that wins (or loses) the game instantly.
  // Emperor Side -> Emperor
  // Slave Side -> Slave
  const keyCard = availableCards.find(c => c.type === 'EMPEROR' || c.type === 'SLAVE');
  const safeCards = availableCards.filter(c => c.type === 'CITIZEN');

  // If we ran out of safe cards, we MUST play the key card.
  if (safeCards.length === 0) return availableCards[0].id;

  // If we already played the key card (shouldn't happen in standard rules as game ends, 
  // but good for robustness), play random safe card.
  if (!keyCard) {
    return safeCards[Math.floor(Math.random() * safeCards.length)].id;
  }

  // 3. Determine Strategy based on Difficulty
  const aggressionChance = getAggressionIndex(round, difficulty);
  const roll = Math.random();

  // 4. Execution
  // ASIAN Logic Override: 
  // If acting as SLAVE side (Underdog), the strategy inverts slightly.
  // We want to hit the Emperor. The Emperor usually plays safe early.
  // So as ASIAN SLAVE, we hold until the very end or snipe R3.
  // The generic getAggressionIndex covers this "Snipe" concept well enough for both roles.

  if (roll < aggressionChance) {
    // DECISION: Play Key Card (Emperor/Slave)
    // Psychological Effect: "I am ending this now."
    return keyCard.id;
  } else {
    // DECISION: Play Safe Card (Citizen)
    // Psychological Effect: "I am biding my time / You are not worth my Key Card yet."
    return safeCards[Math.floor(Math.random() * safeCards.length)].id;
  }
};