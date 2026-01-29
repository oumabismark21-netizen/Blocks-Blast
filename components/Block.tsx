
import React from 'react';
import { BlockShape } from '../types';

interface BlockProps {
  block: BlockShape;
  scale?: number;
  onDragStart?: (e: React.PointerEvent, block: BlockShape) => void;
  isDragging?: boolean;
  colorBlind?: boolean;
}

export const Block: React.FC<BlockProps> = ({ block, scale = 1, onDragStart, isDragging = false, colorBlind = false }) => {
  const cellSize = 36 * scale;
  
  if (!block || !block.shape) return null;

  return (
    <div className={`relative flex items-center justify-center touch-none ${isDragging ? 'pointer-events-none' : ''}`}>
      <div 
        className={`inline-grid select-none transition-transform duration-200 ${isDragging ? 'scale-110' : 'scale-100'}`}
        style={{
          gridTemplateColumns: `repeat(${block.shape[0].length}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${block.shape.length}, ${cellSize}px)`,
          gap: '2px'
        }}
        onPointerDown={(e) => onDragStart?.(e, block)}
      >
        {block.shape.map((row, r) => 
          row.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              className={`rounded-[8px] relative overflow-hidden transition-all ${cell === 1 ? 'opacity-100' : 'opacity-0'}`}
              style={{ 
                backgroundColor: cell === 1 ? block.color : 'transparent',
                width: `${cellSize}px`,
                height: `${cellSize}px`,
                boxShadow: cell === 1 ? `
                  inset 4px 4px 6px rgba(255,255,255,0.4), 
                  inset -4px -4px 6px rgba(0,0,0,0.3),
                  0 4px 8px rgba(0,0,0,0.4)
                ` : 'none',
                background: cell === 1 ? `linear-gradient(135deg, ${block.color} 0%, ${block.color} 50%, rgba(0,0,0,0.2) 100%)` : 'transparent'
              }}
            >
              {cell === 1 && (
                <>
                  <div className="absolute top-[10%] left-[10%] w-[50%] h-[30%] bg-white/30 rounded-full blur-[2px]" />
                  <div className="absolute bottom-0 right-0 w-full h-full border-r-2 border-b-2 border-black/20 rounded-[8px]" />
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
