import React from 'react';
import { GameStatus } from '../types';

interface ScoreBoardProps {
  score: number;
  bestScore: number;
  status: GameStatus;
  onRestart: () => void;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({ score, bestScore, status, onRestart }) => {
  if (status === GameStatus.PLAYING) {
    return (
      <div className="absolute top-10 w-full text-center z-50 pointer-events-none">
        <span className="text-5xl font-bold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] stroke-black" style={{ textShadow: '2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000' }}>
          {score}
        </span>
      </div>
    );
  }

  if (status === GameStatus.GAME_OVER) {
    return (
      <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
        <div className="bg-[#ded895] p-6 rounded-lg border-4 border-[#543847] shadow-xl text-center w-64 relative">
          
          <h2 className="text-[#e86101] text-4xl mb-6 font-bold tracking-widest" style={{ textShadow: '2px 2px 0 #000' }}>GAME OVER</h2>
          
          <div className="flex flex-col gap-2 mb-6 bg-[#dcd37b] p-4 rounded border-2 border-[#b8ad63]">
            <div className="flex justify-between items-end">
              <span className="text-[#e86101] text-xl font-bold">SCORE</span>
              <span className="text-white text-2xl font-bold drop-shadow-[0_2px_0_rgba(0,0,0,1)]">{score}</span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-[#e86101] text-xl font-bold">BEST</span>
              <span className="text-white text-2xl font-bold drop-shadow-[0_2px_0_rgba(0,0,0,1)]">{bestScore}</span>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onRestart();
            }}
            className="w-full py-3 bg-[#50c2ce] text-white text-xl font-bold border-2 border-black rounded active:translate-y-1 shadow-[0_4px_0_#000] active:shadow-none transition-all"
          >
            PLAY START
          </button>
        </div>
      </div>
    );
  }

  // Idle State
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-50 pointer-events-none">
       <div className="animate-bounce mb-8">
          <h1 className="text-5xl text-white font-bold tracking-wider" style={{ textShadow: '3px 3px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000' }}>
            FLAPPY BIRD
          </h1>
       </div>
       <div className="bg-white/20 p-4 rounded-xl backdrop-blur-sm border-2 border-white/40">
         <p className="text-white text-xl text-center animate-pulse" style={{ textShadow: '1px 1px 0 #000' }}>Tap or Space to Start</p>
       </div>
    </div>
  );
};