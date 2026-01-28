import React from 'react';
import { Player } from '@/lib/games/caro/types';
import { PLAYER_SYMBOL } from '@/config/caro/constants';

interface GameHUDProps {
  turn: Player;
  winner: Player | 'DRAW' | null;
}

export const GameHUD: React.FC<GameHUDProps> = ({ turn, winner }) => {
  const isPlayerTurn = turn === PLAYER_SYMBOL;
  const statusText = winner 
    ? "PROTOCOL ENDED" 
    : isPlayerTurn 
      ? "AWAITING INPUT" 
      : "OPPONENT CALCULATING...";

  return (
    <div className="w-full max-w-150 flex justify-between items-end mb-4 font-mono select-none">
      <div className="flex flex-col">
        <span className="text-[10px] text-gray-600 tracking-[0.2em] uppercase">Status</span>
        <span className={`text-sm tracking-widest uppercase ${isPlayerTurn ? 'text-white' : 'text-gray-500'}`}>
          {statusText}
        </span>
      </div>

      <div className="flex flex-col items-end">
        <span className="text-[10px] text-gray-600 tracking-[0.2em] uppercase">Role</span>
        <span className="text-sm text-gray-400 tracking-widest uppercase">
          CHALLENGER
        </span>
      </div>
    </div>
  );
};