import { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, Ball, DifficultyLevel } from './types';
import { DIFFICULTY_SETTINGS, ALPHABET, COLORS } from './config';

export const useGameEngine = () => {
  // --- React State (For Rendering) ---
  const [gameState, setGameState] = useState<GameState>({
    status: 'MENU',
    lives: 3,
    score: 0,
    difficulty: 'NORMAL',
  });
  const [balls, setBalls] = useState<Ball[]>([]);
  const [shake, setShake] = useState(false); // For visual feedback

  // --- Mutable Game State (For Logic Loop) ---
  // We use refs to avoid closure staleness in the requestAnimationFrame loop
  const stateRef = useRef({
    lastTime: 0,
    spawnTimer: 0,
    balls: [] as Ball[],
    lives: 3,
    score: 0,
    isPlaying: false,
    config: DIFFICULTY_SETTINGS['NORMAL'],
    timeElapsed: 0,
  });

  // --- Helpers ---
  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 200);
  };

  const spawnBall = () => {
    const char = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    const x = Math.random() * 90; // Keep within 0-90% width
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    
    const newBall: Ball = {
      id: crypto.randomUUID(),
      char,
      x,
      y: -10, // Start slightly above screen
      color,
    };
    
    stateRef.current.balls.push(newBall);
  };

  const gameOver = () => {
    stateRef.current.isPlaying = false;
    setGameState(prev => ({ ...prev, status: 'GAME_OVER', lives: 0 }));
  };

  // --- Game Loop ---
  const update = useCallback((time: number) => {
    if (!stateRef.current.isPlaying) return;

    const delta = time - stateRef.current.lastTime;
    stateRef.current.lastTime = time;
    stateRef.current.timeElapsed += delta;

    // 1. Difficulty Scaling
    // Every second, increase speed slightly based on config
    const currentConfig = stateRef.current.config;
    const scalingFactor = stateRef.current.timeElapsed / 1000;
    const currentSpeed = currentConfig.fallSpeed + (scalingFactor * currentConfig.speedIncrement);
    const currentSpawnRate = Math.max(200, currentConfig.spawnInterval - (scalingFactor * currentConfig.spawnDecay));

    // 2. Spawning
    stateRef.current.spawnTimer += delta;
    if (stateRef.current.spawnTimer >= currentSpawnRate) {
      spawnBall();
      stateRef.current.spawnTimer = 0;
    }

    // 3. Movement & Collision
    const moveAmount = (currentSpeed * delta) / 1000;
    
    // Filter balls: Move them, check spike collision
    const survivedBalls: Ball[] = [];
    let lifeLostInFrame = false;

    stateRef.current.balls.forEach(ball => {
      ball.y += moveAmount;

      if (ball.y >= 95) { // 95% is the spike hit line
        lifeLostInFrame = true;
      } else {
        survivedBalls.push(ball);
      }
    });

    stateRef.current.balls = survivedBalls;

    // 4. Handle Life Loss
    if (lifeLostInFrame) {
      stateRef.current.lives -= 1;
      triggerShake();
      if (stateRef.current.lives <= 0) {
        gameOver();
        // Sync final state for rendering
        setBalls([...stateRef.current.balls]);
        return; 
      }
      setGameState(prev => ({ ...prev, lives: stateRef.current.lives }));
    }

    // 5. Sync Render
    setBalls([...stateRef.current.balls]);
    requestAnimationFrame(update);
  }, []);

  const startGame = (difficulty: DifficultyLevel) => {
    stateRef.current = {
      lastTime: performance.now(),
      spawnTimer: 0,
      balls: [],
      lives: 3,
      score: 0,
      isPlaying: true,
      config: DIFFICULTY_SETTINGS[difficulty],
      timeElapsed: 0,
    };
    setGameState({ status: 'PLAYING', lives: 3, score: 0, difficulty });
    requestAnimationFrame(update);
  };

  // --- Input Handling ---
  useEffect(() => {
    const handleInput = (e: KeyboardEvent) => {
      if (!stateRef.current.isPlaying) return;
      
      const key = e.key.toUpperCase();
      if (!ALPHABET.includes(key)) return;

      // Find the LOWEST ball (highest Y value) that matches the key
      const matchIndex = stateRef.current.balls
        .map((b, i) => ({ ...b, idx: i }))
        .filter(b => b.char === key)
        .sort((a, b) => b.y - a.y)[0]; // Sort descending by Y

      if (matchIndex) {
        // Hit!
        stateRef.current.balls.splice(matchIndex.idx, 1);
        stateRef.current.score += 10;
        setGameState(prev => ({ ...prev, score: stateRef.current.score }));
        // Immediate render sync for responsiveness
        setBalls([...stateRef.current.balls]); 
      } else {
        // Miss! (Wrong key penalty)
        stateRef.current.lives -= 1;
        triggerShake();
        setGameState(prev => ({ ...prev, lives: stateRef.current.lives }));
        if (stateRef.current.lives <= 0) gameOver();
      }
    };

    window.addEventListener('keydown', handleInput);
    return () => window.removeEventListener('keydown', handleInput);
  }, []);

  return { gameState, balls, startGame, shake };
};