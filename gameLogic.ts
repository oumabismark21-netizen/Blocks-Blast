
import { GRID_SIZE, BLOCK_SHAPES } from './constants';
import { BlockShape, GridCell } from './types';

export const createEmptyGrid = (): (GridCell | null)[][] => 
  Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));

export const rotateMatrix = (matrix: number[][]) => {
  if (!matrix || matrix.length === 0) return matrix;
  return matrix[0].map((_, index) => matrix.map(row => row[index]).reverse());
};

export const canPlaceBlock = (grid: (GridCell | null)[][], block: BlockShape, row: number, col: number): boolean => {
  if (!block || !block.shape || !Number.isFinite(row) || !Number.isFinite(col)) return false;
  
  if (block.type === 'wild') {
    return row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE;
  }
  
  const shape = block.shape;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] === 1) {
        const targetRow = row + r;
        const targetCol = col + c;
        if (
          targetRow < 0 || targetRow >= GRID_SIZE ||
          targetCol < 0 || targetCol >= GRID_SIZE ||
          !grid[targetRow] || grid[targetRow][targetCol] !== null
        ) {
          return false;
        }
      }
    }
  }
  return true;
};

export const placeBlock = (grid: (GridCell | null)[][], block: BlockShape, row: number, col: number): (GridCell | null)[][] => {
  const newGrid = grid.map(row => [...row]);
  
  if (block.type === 'wild') {
    if (newGrid[row]) newGrid[row][col] = { color: block.color, type: 'wild' };
  } else {
    for (let r = 0; r < block.shape.length; r++) {
      for (let c = 0; c < block.shape[r].length; c++) {
        if (block.shape[r][c] === 1) {
          const tr = row + r;
          const tc = col + c;
          if (newGrid[tr]) {
            newGrid[tr][tc] = { 
              color: block.color, 
              hits: 1,
              type: 'standard'
            };
          }
        }
      }
    }
  }
  return newGrid;
};

export const clearFullLines = (grid: (GridCell | null)[][]): { grid: (GridCell | null)[][], clearedCount: number } => {
  const newGrid = grid.map(row => [...row]);
  const rowsToClear: number[] = [];
  const colsToClear: number[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    if (newGrid[r].every(cell => cell !== null)) rowsToClear.push(r);
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    let isFull = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (newGrid[r][c] === null) { isFull = false; break; }
    }
    if (isFull) colsToClear.push(c);
  }

  const cellsToProcess = new Set<string>();
  rowsToClear.forEach(r => { for (let c = 0; c < GRID_SIZE; c++) cellsToProcess.add(`${r},${c}`); });
  colsToClear.forEach(c => { for (let r = 0; r < GRID_SIZE; r++) cellsToProcess.add(`${r},${c}`); });

  cellsToProcess.forEach(coord => {
    const [r, c] = coord.split(',').map(Number);
    if (newGrid[r]) newGrid[r][c] = null;
  });

  return {
    grid: newGrid,
    clearedCount: rowsToClear.length + colsToClear.length
  };
};

export const checkGameOver = (grid: (GridCell | null)[][], tray: (BlockShape | null)[]): boolean => {
  const activeBlocks = tray.filter(b => b !== null) as BlockShape[];
  if (activeBlocks.length === 0) return false;
  for (const block of activeBlocks) {
    for (let r = -3; r < GRID_SIZE; r++) {
      for (let c = -3; c < GRID_SIZE; c++) {
        if (canPlaceBlock(grid, block, r, c)) return false;
      }
    }
  }
  return true;
};

export const getRandomBlocks = (currentScore: number = 0): BlockShape[] => {
  const result: BlockShape[] = [];
  const pool = BLOCK_SHAPES.filter(s => s.type === 'standard');
  if (pool.length === 0) return [];

  const colors = ['#4DA6FF', '#4CD964', '#FFA94D', '#FF6B6B', '#5AC8FA', '#B983FF'];
  
  for (let i = 0; i < 3; i++) {
    const baseBlock = pool[Math.floor(Math.random() * pool.length)];
    const block = { ...baseBlock, shape: baseBlock.shape.map(r => [...r]) };
    block.color = colors[Math.floor(Math.random() * colors.length)];
    result.push(block);
  }
  
  return result;
};
