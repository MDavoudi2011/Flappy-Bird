import React from 'react';
import { BIRD_WIDTH, BIRD_HEIGHT } from '../constants';

interface BirdProps {
  y: number;
  rotation: number;
}

export const Bird: React.FC<BirdProps> = ({ y, rotation }) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: '50px', // Bird fixed x position
        top: y,
        width: BIRD_WIDTH,
        height: BIRD_HEIGHT,
        transform: `rotate(${rotation}deg)`,
        transition: 'transform 0.1s linear', // Smoother rotation
        zIndex: 20,
      }}
    >
      {/* CSS Pixel Art Bird */}
      <div className="w-full h-full relative">
        {/* Body Background */}
        <div className="absolute inset-0 bg-[#f4c42e] rounded-sm border-2 border-black" />
        
        {/* Eye */}
        <div className="absolute top-[2px] right-[6px] w-[10px] h-[10px] bg-white border-2 border-black rounded-full">
          <div className="absolute top-[2px] right-[1px] w-[2px] h-[2px] bg-black" />
        </div>
        
        {/* Wing */}
        <div className="absolute top-[12px] left-[6px] w-[14px] h-[8px] bg-white border-2 border-black rounded-full" />
        
        {/* Beak */}
        <div className="absolute top-[14px] -right-[6px] w-[8px] h-[6px] bg-[#d35f29] border-2 border-black rounded-r-md" />
        
        {/* Mouth Line */}
        <div className="absolute top-[14px] -right-[6px] w-[8px] h-[2px] bg-black" />
      </div>
    </div>
  );
};