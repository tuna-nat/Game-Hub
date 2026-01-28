import { useEffect } from 'react';
import { TILES } from '@/lib/games/reflex/config';

interface InputListenerProps {
  onInput: (tileIndex: number) => void;
  disabled: boolean;
}

export const InputListener: React.FC<InputListenerProps> = ({ onInput, disabled }) => {
  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const tile = TILES.find(t => t.key.toLowerCase() === e.key.toLowerCase());
      if (tile) {
        onInput(tile.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onInput, disabled]);

  return null; // Headless component
};