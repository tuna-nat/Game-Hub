import Image from 'next/image';
import { CARD_ASSETS } from '@/config/e-card/card-assets.ts';
import { CardType } from '@/lib/games/e-card/logic';
import clsx from 'clsx';
import { Crown, Skull, Users } from 'lucide-react'; // Fallback icons if needed

interface CardVisualProps {
  type: CardType;
  isRevealed: boolean;
  isPlayer: boolean; // If true, we show a dimmed version of front when hidden
}

export default function CardVisual({ type, isRevealed, isPlayer }: CardVisualProps) {
  // Logic: 
  // 1. If Opponent + Hidden -> Show BACK
  // 2. If Player + Hidden -> Show FRONT (Dimmed/Grayscale)
  // 3. If Revealed -> Show FRONT (Full Color)
  
  const showBack = !isPlayer && !isRevealed;
  const config = showBack ? CARD_ASSETS.BACK : CARD_ASSETS[type];
  
  // Icon overlay for clarity even with images (Optional)
  const Icon = type === 'EMPEROR' ? Crown : type === 'SLAVE' ? Skull : Users;

  return (
    <div className={clsx(
      "relative w-full h-full overflow-hidden flex flex-col justify-end",
      // Enforce aspect ratio and border theme
      "aspect-2/3 border-2 transition-all duration-300",
      config.themeColor,
      // Dimming logic for player's unplayed cards
      (isPlayer && !isRevealed) ? "brightness-50 grayscale hover:brightness-75 hover:grayscale-0" : "brightness-100",
      "bg-black" // Base safety color
    )}>
      
      {/* --- LAYER 1: BASE IMAGE / GRADIENT --- */}
      {config.type === 'IMAGE' ? (
        <Image
          src={config.src}
          alt={config.alt}
          fill
          className="object-cover z-0"
          sizes="(max-width: 768px) 100px, 200px"
          priority // Preload for smoother reveals
        />
      ) : (
        <div className={clsx("absolute inset-0 z-0", config.src)} />
      )}

      {/* --- LAYER 2: NOISE & TEXTURE (Cinematic Feel) --- */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay z-10" />

      {/* --- LAYER 3: FLAVOR GRADIENT OVERLAY --- */}
      {/* Ensures text at bottom is always readable against any image */}
      {!showBack && (
        <div className={clsx(
          "absolute inset-0 z-20 bg-linear-to-t",
          config.overlayColor
        )} />
      )}

      {/* --- LAYER 4: LABEL & ICON --- */}
      {!showBack && (
        <div className="relative z-30 p-3 flex flex-col items-center pb-4">
          <div className="mb-1 opacity-80 drop-shadow-md">
            <Icon size={24} strokeWidth={1.5} />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] font-bold text-white drop-shadow-md">
            {type}
          </span>
        </div>
      )}

      {/* --- LAYER 5: BACK PATTERN (If applicable) --- */}
      {showBack && (
        <div className="absolute inset-0 z-30 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border border-neutral-700 bg-black/50" />
        </div>
      )}
    </div>
  );
}