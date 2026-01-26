// config/e-card/card-assets.ts

export type AssetType = 'IMAGE' | 'CSS_GRADIENT';

interface CardAsset {
  type: AssetType;
  src: string; // URL for image, or CSS class string for gradient
  alt: string;
  themeColor: string; // For borders/glows
  overlayColor: string; // For text readability
}

export const CARD_ASSETS: Record<string, CardAsset> = {
  EMPEROR: {
    type: 'IMAGE', // CHANGE TO 'IMAGE' when you have assets
    // src: 'bg-gradient-to-br from-red-900 via-red-950 to-black', // Placeholder Gradient
    src: '/assets/images/e-card/emperor.jpg', // <--- FUTURE USE
    alt: 'The Emperor',
    themeColor: 'border-red-600',
    overlayColor: 'from-black/80 via-red-900/20 to-transparent',
  },
  SLAVE: {
    type: 'IMAGE',
    // src: 'bg-gradient-to-br from-slate-800 via-slate-900 to-black',
    src: '/assets/images/e-card/slave.jpg', // <--- FUTURE USE
    alt: 'The Slave',
    themeColor: 'border-blue-500',
    overlayColor: 'from-black/80 via-blue-900/20 to-transparent',
  },
  CITIZEN: {
    type: 'IMAGE',
    // src: 'bg-gradient-to-br from-neutral-700 via-neutral-800 to-black',
    src: '/assets/images/e-card/citizen.jpg', // <--- FUTURE USE
    alt: 'Citizen',
    themeColor: 'border-neutral-500',
    overlayColor: 'from-black/80 via-neutral-900/20 to-transparent',
  },
  BACK: {
    type: 'CSS_GRADIENT',
    src: 'bg-[repeating-linear-gradient(45deg,#111_0px,#111_10px,#222_10px,#222_20px)]',
    alt: 'Card Back',
    themeColor: 'border-neutral-800',
    overlayColor: 'from-black/50 to-transparent',
  }
};

export const TIMING = {
  TURN_LIMIT_MS: 10000, // 10 seconds to choose or lose
  OPPONENT_DELAY_MIN: 1000,
  OPPONENT_DELAY_MAX: 2500,
  REVEAL_COUNTDOWN: 3, // 3..2..1..
  REVEAL_PAUSE_MS: 600, // Hang time before result text appears
};

export const PSYCH_TEXTS = {
  IDLE: ["THE SYSTEM WATCHES.", "DO NOT HESITATE.", "YOUR PULSE IS ELEVATED.", "CALCULATING..."],
  WARNING: ["TIME IS A LUXURY.", "DECIDE.", "FATAL ERROR IMMINENT."],
  LATE: ["TOO SLOW.", "DISAPPOINTING.", "PREDICTABLE."],
  WIN: ["TARGET SILENCED.", "ANOMALY DETECTED."],
  LOSE: ["ERASED.", "PREDICTABLE.", "JUSTICE SERVED."],
};

export const SHAKE_INTENSITY = {
  EMPEROR: 15, // Heavy impact
  SLAVE: 5,    // Sharp, nervous jitter
  CITIZEN: 0,
};