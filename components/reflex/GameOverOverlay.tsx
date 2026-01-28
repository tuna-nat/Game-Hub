import React from 'react';

interface GameOverOverlayProps {
  score: number;
  onRestart: () => void;
}

export const GameOverOverlay: React.FC<GameOverOverlayProps> = ({ score, onRestart }) => {
  return (
    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 backdrop-blur-sm">
      <h2 className="text-5xl font-black text-red-500 mb-4 tracking-tighter">FAILURE</h2>
      <p className="text-gray-300 text-xl mb-8">Score: <span className="text-white font-mono">{score}</span></p>
      <button 
        onClick={onRestart}
        className="px-8 py-3 bg-white text-black font-bold uppercase hover:bg-gray-200 transition"
      >
        Try Again
      </button>
    </div>
  );
};