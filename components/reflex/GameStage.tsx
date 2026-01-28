"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TILES } from '@/lib/games/reflex/config';
import { getNextTileIndex, getNextTimeWindow } from '@/lib/games/reflex/scheduler';
import { validateInput } from '@/lib/games/reflex/logic';
import { GameState } from '@/lib/games/reflex/types';
import { Tile } from './Tile';
import { InputListener } from './InputListener';
import { GameOverOverlay } from './GameOverOverlay';

export default function GameStage() {
  const [state, setState] = useState<GameState>({
    status: 'idle',
    score: 0,
    activeTileIndex: null,
    deadline: 0,
  });

  // Ref to track state inside the interval without dependency loops
  const stateRef = useRef(state);
  stateRef.current = state;

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startGame = () => {
    const firstTile = getNextTileIndex(null);
    const timeWindow = getNextTimeWindow(0);
    
    setState({
      status: 'playing',
      score: 0,
      activeTileIndex: firstTile,
      deadline: Date.now() + timeWindow,
    });
  };

  const handleGameOver = useCallback(() => {
    setState(prev => ({ ...prev, status: 'game_over' }));
  }, []);

  const handleInput = useCallback((tileIndex: number) => {
    const current = stateRef.current;
    
    if (current.status !== 'playing') return;

    // 1. Validate correctness
    const isValid = validateInput(tileIndex, current.activeTileIndex);
    
    if (!isValid) {
      handleGameOver();
      return;
    }

    // 2. Success: Advance game
    const newScore = current.score + 1;
    const nextTile = getNextTileIndex(current.activeTileIndex);
    const nextTime = getNextTimeWindow(newScore);

    setState({
      status: 'playing',
      score: newScore,
      activeTileIndex: nextTile,
      deadline: Date.now() + nextTime,
    });
  }, [handleGameOver]);

  // The Heartbeat: Checks for timeout
  useEffect(() => {
    if (state.status === 'playing') {
      timerRef.current = setInterval(() => {
        if (Date.now() > stateRef.current.deadline) {
          handleGameOver();
        }
      }, 16); // ~60fps check
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.status, handleGameOver]);

  // Calculate progress for the panic bar
  const now = Date.now();
  const totalDuration = state.deadline - (now - (state.deadline - now)); // Approximation for UI
  // A better way to calculate remaining percentage for UI:
  // We need the start time of the turn, but for core prototype, 
  // we can just rely on the 'deadline' vs 'now'.
  
  return (
    <div className="relative w-full h-screen bg-gray-900 flex flex-col items-center justify-center overflow-hidden">
      
      {/* INPUT HANDLER */}
      <InputListener onInput={handleInput} disabled={state.status !== 'playing'} />

      {/* SCORE (Minimalist) */}
      <div className="absolute top-10 font-mono text-6xl text-gray-700 opacity-50 select-none">
        {state.score}
      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 gap-4 p-4">
        {TILES.map((tile) => (
          <Tile 
            key={tile.id} 
            config={tile} 
            isActive={state.status === 'playing' && state.activeTileIndex === tile.id}
            onActivate={handleInput}
          />
        ))}
      </div>

      {/* START OVERLAY */}
      {state.status === 'idle' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50">
          <button 
            onClick={startGame}
            className="px-8 py-4 bg-emerald-500 text-white font-bold text-2xl rounded shadow hover:bg-emerald-400 transition"
          >
            START
          </button>
        </div>
      )}

      {/* GAME OVER OVERLAY */}
      {state.status === 'game_over' && (
        <GameOverOverlay score={state.score} onRestart={startGame} />
      )}
    </div>
  );
}