export type DifficultyLevel = 'NORMAL' | 'HARD' | 'ASIAN';

interface DifficultyConfig {
  id: DifficultyLevel;
  label: string;
  description: string;
  color: string; // Tailwind text color class
}

export const DIFFICULTIES: DifficultyConfig[] = [
  {
    id: 'NORMAL',
    label: '😐 NORMAL',
    description: 'A fair contest. Errors are forgiven.',
    color: 'text-gray-400',
  },
  {
    id: 'HARD',
    label: '🙂 HARD',
    description: 'Mistakes will be punished immediately.',
    color: 'text-white',
  },
  {
    id: 'ASIAN',
    label: '😈 ASIAN',
    description: 'There is no forgiveness. You will lose.',
    color: 'text-red-600',
  },
];