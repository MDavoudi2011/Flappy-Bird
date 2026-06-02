import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Bird } from './components/Bird';
import { Pipe } from './components/Pipe';
import { ScoreBoard } from './components/ScoreBoard';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  GRAVITY,
  JUMP_STRENGTH,
  PIPE_SPEED,
  PIPE_SPAWN_RATE,
  PIPE_GAP,
  PIPE_WIDTH,
  BIRD_WIDTH,
  BIRD_HEIGHT,
  GROUND_HEIGHT,
  SKY_COLOR
} from './constants';
import { GameStatus, PipeData, BirdState } from './types';

// Asset: Ground pattern
const Ground = ({ offset }: { offset: number }) => (
  <div 
    className="absolute bottom-0 w-full z-30 overflow-hidden"
    style={{ height: GROUND_HEIGHT, borderTop: '2px solid #543847' }}
  >
    <div 
      className="h-full w-[200%] flex bg-[#ded895]"
      style={{ 
        transform: `translateX(-${offset % GAME_WIDTH}px)`,
        willChange: 'transform'
      }}
    >
        {/* Pattern repeating */}
        <div 
           className="w-full h-full"
           style={{
             backgroundImage: `repeating-linear-gradient(-45deg, #ded895, #ded895 10px, #d0c874 10px, #d0c874 20px)`
           }}
        />
        <div 
           className="w-full h-full"
           style={{
            backgroundImage: `repeating-linear-gradient(-45deg, #ded895, #ded895 10px, #d0c874 10px, #d0c874 20px)`
           }}
        />
    </div>
     {/* Grass Top Line */}
     <div className="absolute top-0 left-0 right-0 h-4 border-b-2 border-[#543847] bg-[#73bf2e]">
        <div className="w-full h-full opacity-50" 
             style={{ backgroundImage: `repeating-linear-gradient(-45deg, transparent, transparent 5px, #9ce659 5px, #9ce659 10px)`}} 
        />
     </div>
  </div>
);

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  
  // Game State Refs (for high frequency updates without re-renders)
  const birdRef = useRef<BirdState>({ y: GAME_HEIGHT / 2, velocity: 0, rotation: 0 });
  const pipesRef = useRef<PipeData[]>([]);
  const frameRef = useRef<number>(0);
  const groundOffsetRef = useRef<number>(0);
  const loopRef = useRef<number>(0);

  // React State for rendering (synced from refs)
  const [birdState, setBirdState] = useState<BirdState>({ y: GAME_HEIGHT / 2, velocity: 0, rotation: 0 });
  const [pipesState, setPipesState] = useState<PipeData[]>([]);
  const [groundOffset, setGroundOffset] = useState(0);

  // Audio Context (optional, created on interaction)
  // Ideally we would have sound effects here.

  const spawnPipe = useCallback(() => {
    const minHeight = 50;
    const maxHeight = GAME_HEIGHT - GROUND_HEIGHT - PIPE_GAP - minHeight;
    const randomHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
    
    const newPipe: PipeData = {
      id: Date.now(),
      x: GAME_WIDTH,
      topHeight: randomHeight,
      passed: false,
    };
    pipesRef.current.push(newPipe);
  }, []);

  const gameOver = useCallback(() => {
    setStatus(GameStatus.GAME_OVER);
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem('flappyBestScore', score.toString());
    }
  }, [score, bestScore]);

  const jump = useCallback(() => {
    if (status === GameStatus.PLAYING) {
      birdRef.current.velocity = JUMP_STRENGTH;
      birdRef.current.rotation = -25;
    } else if (status === GameStatus.IDLE) {
      setStatus(GameStatus.PLAYING);
      birdRef.current.velocity = JUMP_STRENGTH;
      spawnPipe();
    }
  }, [status, spawnPipe]);

  const resetGame = () => {
    birdRef.current = { y: GAME_HEIGHT / 2, velocity: 0, rotation: 0 };
    pipesRef.current = [];
    frameRef.current = 0;
    setScore(0);
    setStatus(GameStatus.IDLE);
    setBirdState(birdRef.current);
    setPipesState([]);
  };

  // Load best score
  useEffect(() => {
    const saved = localStorage.getItem('flappyBestScore');
    if (saved) setBestScore(parseInt(saved));
  }, []);

  // Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault(); // Prevent scrolling
        if (status === GameStatus.GAME_OVER) return; // Don't jump on game over screen immediately
        jump();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      // Prevent default to stop scrolling/zooming double taps
      // We handle click on the container instead for better compatibility
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jump, status]);


  // Game Loop
  useEffect(() => {
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 16.667, 2); // Cap delta time to avoid huge jumps
      lastTime = time;

      if (status === GameStatus.PLAYING) {
        frameRef.current++;

        // Physics
        birdRef.current.velocity += GRAVITY * dt;
        birdRef.current.y += birdRef.current.velocity * dt;

        // Rotation logic
        if (birdRef.current.velocity < 0) {
           // Going up
           birdRef.current.rotation = -25;
        } else {
           // Falling
           birdRef.current.rotation += 2 * dt;
           if (birdRef.current.rotation > 90) birdRef.current.rotation = 90;
        }

        // Ground movement
        groundOffsetRef.current = (groundOffsetRef.current + PIPE_SPEED * dt) % GAME_WIDTH;

        // Pipes Logic
        if (frameRef.current % Math.floor(PIPE_SPAWN_RATE / dt) === 0) { // Rough spawn timing
           // Adjust spawn rate based on dt is tricky, easier to just check distance of last pipe
           const lastPipe = pipesRef.current[pipesRef.current.length - 1];
           if (!lastPipe || (GAME_WIDTH - lastPipe.x) > 180) { // Ensure roughly 180px distance
             spawnPipe();
           }
        }

        // Move Pipes & Collision
        pipesRef.current.forEach(pipe => {
          pipe.x -= PIPE_SPEED * dt;

          // Collision Check
          // 1. Box Collision
          const birdLeft = 50 + 4; // Padding
          const birdRight = 50 + BIRD_WIDTH - 4;
          const birdTop = birdRef.current.y + 4;
          const birdBottom = birdRef.current.y + BIRD_HEIGHT - 4;

          const pipeLeft = pipe.x;
          const pipeRight = pipe.x + PIPE_WIDTH;

          // Horizontal overlap
          if (birdRight > pipeLeft && birdLeft < pipeRight) {
            // Vertical overlap (Top pipe OR Bottom pipe)
            // Top pipe: from 0 to topHeight
            // Bottom pipe: from topHeight + GAP to GAME_HEIGHT - GROUND
            if (birdTop < pipe.topHeight || birdBottom > pipe.topHeight + PIPE_GAP) {
              gameOver();
            }
          }

          // Score pass
          if (!pipe.passed && birdLeft > pipeRight) {
            pipe.passed = true;
            setScore(s => s + 1);
          }
        });

        // Cleanup pipes
        if (pipesRef.current.length > 0 && pipesRef.current[0].x < -PIPE_WIDTH) {
          pipesRef.current.shift();
        }

        // Ground Collision
        if (birdRef.current.y + BIRD_HEIGHT >= GAME_HEIGHT - GROUND_HEIGHT) {
           birdRef.current.y = GAME_HEIGHT - GROUND_HEIGHT - BIRD_HEIGHT;
           gameOver();
        }
        
        // Ceiling Collision
        if (birdRef.current.y < 0) {
           birdRef.current.y = 0;
           birdRef.current.velocity = 0;
        }

        // Sync State
        setBirdState({ ...birdRef.current });
        setPipesState([...pipesRef.current]);
        setGroundOffset(groundOffsetRef.current);

      } else if (status === GameStatus.IDLE) {
        // Bobbing animation for idle
        const timeNow = Date.now() / 300;
        birdRef.current.y = (GAME_HEIGHT / 2) + Math.sin(timeNow) * 10;
        birdRef.current.rotation = 0;
        
        groundOffsetRef.current = (groundOffsetRef.current + PIPE_SPEED * dt) % GAME_WIDTH;

        setBirdState({ ...birdRef.current });
        setGroundOffset(groundOffsetRef.current);
      } else {
        // Game Over - allow bird to fall to ground if in air
        if (birdRef.current.y + BIRD_HEIGHT < GAME_HEIGHT - GROUND_HEIGHT) {
           birdRef.current.velocity += GRAVITY * dt;
           birdRef.current.y += birdRef.current.velocity * dt;
           birdRef.current.rotation += 5 * dt;
           if (birdRef.current.rotation > 90) birdRef.current.rotation = 90;
           
           if (birdRef.current.y + BIRD_HEIGHT >= GAME_HEIGHT - GROUND_HEIGHT) {
              birdRef.current.y = GAME_HEIGHT - GROUND_HEIGHT - BIRD_HEIGHT;
           }
           setBirdState({ ...birdRef.current });
        }
      }

      loopRef.current = requestAnimationFrame(loop);
    };

    loopRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(loopRef.current);
  }, [status, spawnPipe, gameOver]);

  return (
    <div className="w-full h-screen bg-slate-800 flex items-center justify-center p-0 md:p-4 font-mono">
      <div 
        className="relative overflow-hidden shadow-2xl select-none"
        style={{ 
          width: GAME_WIDTH, 
          height: GAME_HEIGHT,
          backgroundColor: SKY_COLOR,
          transform: 'scale(1)', // Can use CSS transform to scale up on large screens if needed
        }}
        onPointerDown={(e) => {
            if (status !== GameStatus.GAME_OVER) {
                jump();
            }
        }}
      >
        {/* Background Clouds (Static for simplicity, could animate) */}
        <div className="absolute bottom-32 left-10 w-24 h-12 bg-white/40 rounded-full blur-sm" />
        <div className="absolute bottom-48 left-60 w-32 h-16 bg-white/40 rounded-full blur-sm" />
        <div className="absolute top-20 left-20 w-20 h-10 bg-white/30 rounded-full blur-sm" />

        {/* Cityscape Silhouette (Far background) */}
        <div className="absolute bottom-[112px] left-0 right-0 h-32 opacity-30 flex items-end space-x-1">
           <div className="w-10 h-16 bg-[#70c5ce] brightness-75"></div>
           <div className="w-14 h-24 bg-[#70c5ce] brightness-75"></div>
           <div className="w-8 h-12 bg-[#70c5ce] brightness-75"></div>
           <div className="w-20 h-20 bg-[#70c5ce] brightness-75"></div>
           <div className="w-12 h-10 bg-[#70c5ce] brightness-75"></div>
           <div className="w-16 h-28 bg-[#70c5ce] brightness-75"></div>
           <div className="w-10 h-14 bg-[#70c5ce] brightness-75"></div>
           <div className="w-24 h-18 bg-[#70c5ce] brightness-75"></div>
        </div>

        {/* Game Elements */}
        {pipesState.map(pipe => (
          <Pipe key={pipe.id} data={pipe} />
        ))}
        
        <Bird y={birdState.y} rotation={birdState.rotation} />
        
        <Ground offset={groundOffset} />

        {/* UI Overlays */}
        <ScoreBoard 
          score={score} 
          bestScore={bestScore} 
          status={status} 
          onRestart={resetGame} 
        />
        
        {/* Flash Effect on collision (Optional, not implemented for simplicity) */}
      </div>

      {/* Instructions for Desktop outside game area */}
      <div className="absolute bottom-4 text-slate-400 text-xs md:text-sm">
        Press Spacebar or Click to Fly
      </div>
    </div>
  );
};

export default App;