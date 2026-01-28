import React from 'react';
import { TileConfig } from '@/lib/games/reflex/types';

interface TileProps {
  config: TileConfig;
  isActive: boolean;
  onActivate: (index: number) => void;
}

export const Tile: React.FC<TileProps> = ({ config, isActive, onActivate }) => {
  return (
    <button
      onMouseDown={() => onActivate(config.id)} // MouseDown for faster reaction than Click
      className={`
        relative w-32 h-32 rounded-lg border-4 transition-all duration-75
        flex items-center justify-center text-4xl font-bold uppercase select-none
        ${isActive 
          ? `${config.color} border-white scale-105 shadow-[0_0_30px_rgba(255,255,255,0.6)] z-10` 
          : 'bg-gray-800 border-gray-700 opacity-50 scale-100'}
      `}
    >
      {/* Show Key hint only when active or idle, hide to reduce noise? 
          Keeping it visible helps memory mapping. */}
      <span className="text-white/80">{config.key}</span>
    </button>
  );
};