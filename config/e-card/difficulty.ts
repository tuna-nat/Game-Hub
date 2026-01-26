// config/difficulty.ts

export type DifficultyLevel = 'NORMAL' | 'HARD' | 'ASIAN';

export interface DifficultyConfig {
  id: DifficultyLevel;
  label: string;
  description: string;
  warning?: string; // Extra psychological text for higher tiers
  color: string; // Tailwind color class for borders/glows
}

export const DIFFICULTIES: DifficultyConfig[] = [
  {
    id: 'NORMAL',
    label: 'NORMAL',
    description: 'Opponent behavior is standard. Mistakes are forgiven. Reaction times are generous.',
    color: 'border-neutral-500 shadow-neutral-900',
  },
  {
    id: 'HARD',
    label: 'HARD',
    description: 'Opponent adapts to your patterns. Delays are calculated. The system learns.',
    warning: 'RECOMMENDED FOR EXPERIENCED SUBJECTS.',
    color: 'border-orange-600 shadow-orange-900',
  },
  {
    id: 'ASIAN',
    label: 'ASIAN',
    description: 'Zero margin for error. Maximum psychological pressure. Perfect memory retention.',
    warning: 'EMOTIONAL DAMAGE IMMINENT.',
    color: 'border-red-600 shadow-red-900',
  }
];