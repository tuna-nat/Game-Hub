import React from 'react';
import { Cell } from './Cell';
import { BoardState } from '@/lib/games/caro/types';
import { BOARD_SIZE } from '@/config/caro/constants';

interface BoardProps {
  board: BoardState;
  onCellClick: (index: number) => void;
  isPlayerTurn: boolean;
  isGameOver: boolean;
  winningIndices: number[] | null;
}

export const Board: React.FC<BoardProps> = ({ 
  board, 
  onCellClick, 
  isPlayerTurn, 
  isGameOver, 
  winningIndices 
}) => {
  return (
    // 1. CONTAINER AUTHORITY:
    // - 'w-full': Fills the parent container (up to padding).
    // - 'max-w-[600px]': Establishes the standard desktop size.
    // - 'aspect-square': Forces the board to remain a perfect square at all times.
    // - 'mx-auto': Centers it horizontally if parent allows.
    <div className="relative w-full md:min-w-150 md:max-w-150 aspect-square p-2 bg-[#050505] rounded-sm shadow-2xl border border-neutral-900 mx-auto">
      
      {/* Inner Shadow Layer (Visuals) */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_60px_rgba(0,0,0,0.9)] z-10 rounded-sm" />
      
      {/* 2. GRID FILL:
          - 'w-full h-full': Fills the constrained parent completely.
          - 'gridTemplateColumns': Uses 1fr to divide the FIXED space evenly.
      */}
      <div 
        className="grid bg-[#0a0a0a] w-full h-full"
        style={{
          gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`, 
          // Note: No aspect-ratio needed here, the parent handles it.
          gap: '1px', // Optional: Adds a tiny visual grid line if bg colors differ
        }}
      >
        {board.cells.map((cell, index) => {
          const isWinningCell = winningIndices ? winningIndices.includes(index) : false;
          const isDimmed = isGameOver && !isWinningCell;

          return (
            <Cell
              key={index}
              value={cell}
              onClick={() => onCellClick(index)}
              disabled={!isPlayerTurn || isGameOver || cell !== null}
              isLastMove={index === board.lastMove}
              isWinningCell={isWinningCell}
              isDimmed={isDimmed}
            />
          );
        })}
      </div>
    </div>
  );
};