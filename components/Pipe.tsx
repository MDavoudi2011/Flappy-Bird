import React from 'react';
import { PIPE_WIDTH, PIPE_GAP, GAME_HEIGHT, GROUND_HEIGHT, PIPE_COLOR, PIPE_BORDER } from '../constants';
import { PipeData } from '../types';

interface PipeProps {
  data: PipeData;
}

export const Pipe: React.FC<PipeProps> = ({ data }) => {
  const bottomPipeHeight = GAME_HEIGHT - GROUND_HEIGHT - data.topHeight - PIPE_GAP;

  return (
    <>
      {/* Top Pipe */}
      <div
        style={{
          position: 'absolute',
          left: data.x,
          top: 0,
          width: PIPE_WIDTH,
          height: data.topHeight,
          backgroundColor: PIPE_COLOR,
          border: '2px solid #000',
          borderBottom: 'none',
          zIndex: 10,
        }}
      >
        {/* Pipe Cap */}
        <div 
          style={{
            position: 'absolute',
            bottom: 0,
            left: -4,
            width: PIPE_WIDTH + 8,
            height: 24,
            backgroundColor: PIPE_COLOR,
            border: '2px solid #000',
          }}
        >
          {/* Highlight */}
          <div className="absolute top-0 left-1 bottom-0 w-2 bg-[#9ce659] opacity-50" />
        </div>
        {/* Highlight Main */}
        <div className="absolute top-0 left-2 bottom-6 w-2 bg-[#9ce659] opacity-50" />
      </div>

      {/* Bottom Pipe */}
      <div
        style={{
          position: 'absolute',
          left: data.x,
          top: data.topHeight + PIPE_GAP,
          width: PIPE_WIDTH,
          height: bottomPipeHeight,
          backgroundColor: PIPE_COLOR,
          border: '2px solid #000',
          borderTop: 'none',
          zIndex: 10,
        }}
      >
        {/* Pipe Cap */}
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: -4,
            width: PIPE_WIDTH + 8,
            height: 24,
            backgroundColor: PIPE_COLOR,
            border: '2px solid #000',
          }}
        >
             {/* Highlight */}
             <div className="absolute top-0 left-1 bottom-0 w-2 bg-[#9ce659] opacity-50" />
        </div>
        {/* Highlight Main */}
        <div className="absolute top-6 left-2 bottom-0 w-2 bg-[#9ce659] opacity-50" />
      </div>
    </>
  );
};