// lib/animations.ts
import { Variants } from "framer-motion";

// Staggers the entrance of game cards
export const containerStagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

// The slide-up effect for individual items
export const fadeInUp: Variants = {
  hidden: { y: 20, opacity: 0, filter: "blur(5px)" },
  visible: {
    y: 0,
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      type: "spring",
      damping: 20,
      stiffness: 100,
    },
  },
};

// Aggressive hover effect for cards
export const cardHover: Variants = {
  rest: { 
    scale: 1,
    borderColor: "rgba(38, 38, 38, 1)", // neutral-800
  },
  hover: { 
    scale: 1.02,
    borderColor: "rgba(220, 38, 38, 0.6)", // red-600
    backgroundColor: "rgba(10, 10, 10, 1)",
    transition: { duration: 0.2, ease: "circOut" }
  },
  tap: { scale: 0.98 }
};

// Text flicker for titles
export const textGlitch: Variants = {
  initial: { opacity: 1 },
  animate: {
    opacity: [1, 0.8, 1, 1, 0.5, 1],
    x: [0, -2, 2, 0],
    transition: {
      duration: 2,
      times: [0, 0.1, 0.2, 0.8, 0.9, 1],
      repeat: Infinity,
      repeatDelay: 5,
    }
  }
};

// NEW: Subtle organic breathing for available cards
export const idleBreathing: Variants = {
  initial: { scale: 1, opacity: 1 },
  animate: {
    scale: [1, 1.015, 1],
    transition: {
      duration: 4,
      ease: "easeInOut",
      repeat: Infinity,
      repeatType: "mirror",
    },
  },
};

// NEW: Unstable, glitchy pulse for locked cards
export const lockedPulse: Variants = {
  animate: {
    opacity: [0.6, 0.5, 0.65, 0.6], // Subtle flicker
    filter: [
      "grayscale(100%) contrast(1) blur(0px)",
      "grayscale(100%) contrast(1.2) blur(0.5px)",
      "grayscale(100%) contrast(1) blur(0px)",
    ],
    transition: {
      duration: 0.2, // Fast, nervous twitch
      repeat: Infinity,
      repeatType: "reverse",
      repeatDelay: Math.random() * 2 + 1, // Random delays between glitches
    },
  },
};

// NEW: High-impact click feedback (Vibration)
export const impactShake: Variants = {
  tap: {
    x: [0, -2, 2, -1, 1, 0], // Screen-space vibration
    scale: 0.97, // Slightly more compression than before
    transition: { duration: 0.1 },
  },
};

// Jitters the screen based on intensity
export const screenShake: Variants = {
  idle: { x: 0, y: 0 },
  shake: (intensity: number) => ({
    x: [0, -intensity, intensity, -intensity * 0.5, intensity * 0.5, 0],
    y: [0, intensity * 0.5, -intensity * 0.5, 0],
    transition: { duration: 0.4, ease: "easeInOut" },
  }),
};

// Blinds the player briefly on impact
export const flashEffect: Variants = {
  idle: { opacity: 0 },
  trigger: {
    opacity: [0, 0.8, 0],
    backgroundColor: "#fff", // White flash
    transition: { duration: 0.15 },
  },
  triggerRed: {
    opacity: [0, 0.6, 0],
    backgroundColor: "#991b1b", // Red flash (Pain)
    transition: { duration: 0.3 },
  },
};

// The countdown numbers
export const countdownZoom: Variants = {
  initial: { scale: 0.5, opacity: 0 },
  animate: { 
    scale: [1.5, 1], 
    opacity: [0, 1, 0],
    filter: ["blur(10px)", "blur(0px)", "blur(5px)"]
  },
  exit: { opacity: 0 }
};