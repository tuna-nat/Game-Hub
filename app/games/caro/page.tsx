'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Board } from '@/components/caro/Board';
import { GameHUD } from '@/components/caro/GameHUD';
import { ResultOverlay } from '@/components/caro/ResultOverlay';
import { DifficultySelector } from '@/components/caro/DifficultySelector';
import { TurnTimer } from '@/components/caro/TurnTimer';
import { PsychoText } from '@/components/caro/PsychoText';
import { PressureLayer } from '@/components/caro/PressureLayer';

import { createInitialBoard, applyMove, checkWin, checkDraw, getWinningLine } from '@/lib/games/caro/logic';
import { getBestMove } from '@/lib/games/caro/ai';
import { getTauntMessage } from '@/lib/games/caro/pressure';
import { getTurnDuration } from '@/config/caro/pressure';
import { GameState, Player } from '@/lib/games/caro/types';
import { AI_SYMBOL, PLAYER_SYMBOL } from '@/config/caro/constants';
import { DifficultyLevel } from '@/config/caro/difficulty';
import { withLandscapeOnly } from '@/components/hoc/withLandscapeOnly';

function CaroGamePage() {
  const [gameState, setGameState] = useState<GameState>({
    board: createInitialBoard(),
    turn: PLAYER_SYMBOL,
    winner: null,
    isGameOver: false,
    difficulty: null,
  });

  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [taunt, setTaunt] = useState<string | null>(null);
  const [isLowTime, setIsLowTime] = useState(false);

  const handleDifficultySelect = (level: DifficultyLevel) => {
    setGameState(prev => ({ ...prev, difficulty: level }));
  };

  // --- STANDARD MOVE HANDLER ---
  const processMove = useCallback((index: number, player: Player) => {
    setGameState((prev) => {
      const newBoard = applyMove(prev.board, index, player);
      
      // Psycho / Taunt Logic
      const isAi = player === AI_SYMBOL;
      if (isAi) {
        const msg = getTauntMessage(newBoard, index, player, true);
        if (msg) setTaunt(msg);
      } else {
        setTaunt(null); 
        setIsLowTime(false); // Reset anxiety
      }

      // Win Logic
      if (checkWin(newBoard, index, player)) {
        const lines = getWinningLine(newBoard, index, player);
        setWinningLine(lines);
        return { ...prev, board: newBoard, winner: player, isGameOver: true };
      }

      // Draw Logic
      if (checkDraw(newBoard)) {
        return { ...prev, board: newBoard, winner: 'DRAW', isGameOver: true };
      }

      // Next Turn
      return {
        ...prev,
        board: newBoard,
        turn: player === PLAYER_SYMBOL ? AI_SYMBOL : PLAYER_SYMBOL,
      };
    });
  }, []);

  // STABLE HANDLER: Low Time
  const handleLowTime = useCallback(() => {
    // Only update if actually changing to prevent render churn
    setIsLowTime((prev) => (prev ? prev : true));
  }, []);

  // --- BUGFIX: TIMEOUT HANDLER ---
  // The player hesitated. The turn is forfeited to the AI.
  const handleTimeout = useCallback(() => {
    if (gameState.isGameOver || gameState.turn !== PLAYER_SYMBOL) return;

    // 1. Psychological Feedback
    setTaunt("HESITATION IS FATAL.");
    setIsLowTime(false);

    // 2. Force Switch Turn (No Board Change)
    setGameState(prev => ({
      ...prev,
      turn: AI_SYMBOL, // Hand control to AI
    }));

    // The existing AI useEffect will detect 'turn === AI_SYMBOL' and play automatically.
  }, [gameState.isGameOver, gameState.turn]);


  // --- AI TURN EFFECT ---
  useEffect(() => {
    if (gameState.difficulty && gameState.turn === AI_SYMBOL && !gameState.isGameOver) {
      const timer = setTimeout(() => {
        const aiMoveIndex = getBestMove(gameState.board, gameState.difficulty);
        if (aiMoveIndex !== -1) {
          processMove(aiMoveIndex, AI_SYMBOL);
        }
      }, 500); 
      return () => clearTimeout(timer);
    }
  }, [gameState.turn, gameState.isGameOver, gameState.board, gameState.difficulty, processMove]);


  // --- PLAYER INTERACTION ---
  const handlePlayerClick = (index: number) => {
    if (gameState.isGameOver || gameState.turn !== PLAYER_SYMBOL) return;
    processMove(index, PLAYER_SYMBOL);
  };

  const resetGame = () => {
    setGameState(prev => ({
      ...prev,
      board: createInitialBoard(),
      turn: PLAYER_SYMBOL,
      winner: null,
      isGameOver: false,
    }));
    setWinningLine(null);
    setTaunt(null);
    setIsLowTime(false);
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-gray-300 flex flex-col items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-neutral-900/20 via-[#050505] to-[#050505] pointer-events-none" />

      {!gameState.difficulty ? (
        <DifficultySelector onSelect={handleDifficultySelect} />
      ) : (
        <PressureLayer isCritical={isLowTime}>
          
          <GameHUD turn={gameState.turn} winner={gameState.winner} />

          <div className="relative z-10">
            <Board 
              board={gameState.board}
              onCellClick={handlePlayerClick}
              isPlayerTurn={gameState.turn === PLAYER_SYMBOL}
              isGameOver={gameState.isGameOver}
              winningIndices={winningLine}
            />
            
            {!gameState.isGameOver && (
              <div className="w-full max-w-150 mx-auto">
                <TurnTimer 
                  duration={getTurnDuration(gameState.difficulty)} 
                  isActive={gameState.turn === PLAYER_SYMBOL} 
                  onLowTime={handleLowTime}
                  onTimeout={handleTimeout} // CONNECTED
                />
                <PsychoText message={taunt} />
              </div>
            )}

            <ResultOverlay winner={gameState.winner} onRestart={resetGame} />
          </div>
        </PressureLayer>
      )}
    </div>
  );
}

export default withLandscapeOnly(CaroGamePage);