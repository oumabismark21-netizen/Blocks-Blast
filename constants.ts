
import { BlockShape, WorldId, WorldTheme } from './types';

export const GRID_SIZE = 8;

export const WORLD_THEMES: Record<WorldId, WorldTheme> = {
  [WorldId.FOREST]: {
    id: WorldId.FOREST,
    name: 'Classic Adventure',
    bg: 'bg-gradient-to-b from-[#1a2a6c] via-[#2a4858] to-[#000000]',
    accent: 'bg-[#4DA6FF]',
    gridColor: 'bg-[#0a1128]/80',
    requirement: 0
  },
  [WorldId.DESERT]: {
    id: WorldId.DESERT,
    name: 'Golden Sands',
    bg: 'bg-gradient-to-b from-[#41295a] to-[#2F0743]',
    accent: 'bg-[#FFA94D]',
    gridColor: 'bg-[#1a0f1f]/80',
    requirement: 2000
  },
  [WorldId.ICE]: {
    id: WorldId.ICE,
    name: 'Frozen Peak',
    bg: 'bg-gradient-to-b from-[#00c6ff] to-[#0072ff]',
    accent: 'bg-[#5AC8FA]',
    gridColor: 'bg-[#003d5b]/80',
    requirement: 5000
  },
  [WorldId.CITY]: {
    id: WorldId.CITY,
    name: 'Neon Metropolis',
    bg: 'bg-gradient-to-b from-[#000000] to-[#434343]',
    accent: 'bg-[#B983FF]',
    gridColor: 'bg-[#1a1a1a]/80',
    requirement: 15000
  },
  [WorldId.SPACE]: {
    id: WorldId.SPACE,
    name: 'Cosmic Void',
    bg: 'bg-gradient-to-b from-[#0f0c29] via-[#302b63] to-[#24243e]',
    accent: 'bg-indigo-500',
    gridColor: 'bg-[#0a0a1a]/80',
    requirement: 50000
  }
};

// Target Colors: Blue #4DA6FF, Green #4CD964, Orange #FFA94D, Red #FF6B6B, Cyan #5AC8FA, Purple #B983FF
const COLORS = ['#4DA6FF', '#4CD964', '#FFA94D', '#FF6B6B', '#5AC8FA', '#B983FF'];

const getCol = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export const BLOCK_SHAPES: BlockShape[] = [
  { id: '1x1', shape: [[1]], color: getCol(), type: 'standard' },
  { id: '2x1', shape: [[1, 1]], color: getCol(), type: 'standard' },
  { id: '3x1', shape: [[1, 1, 1]], color: getCol(), type: 'standard' },
  { id: '4x1', shape: [[1, 1, 1, 1]], color: getCol(), type: 'standard' },
  { id: '2x2', shape: [[1, 1], [1, 1]], color: getCol(), type: 'standard' },
  { id: 'L-3', shape: [[1, 0], [1, 1]], color: getCol(), type: 'standard' },
  { id: 'L-R-3', shape: [[0, 1], [1, 1]], color: getCol(), type: 'standard' },
  { id: 'L-4', shape: [[1, 0, 0], [1, 1, 1]], color: getCol(), type: 'standard' },
  { id: 'J-4', shape: [[0, 0, 1], [1, 1, 1]], color: getCol(), type: 'standard' },
  { id: 'T-4', shape: [[1, 1, 1], [0, 1, 0]], color: getCol(), type: 'standard' },
  { id: 'Z-4', shape: [[1, 1, 0], [0, 1, 1]], color: getCol(), type: 'standard' },
  { id: 'S-4', shape: [[0, 1, 1], [1, 1, 0]], color: getCol(), type: 'standard' },
  // Adding some blocks explicitly marked to avoid empty special arrays if logic looks for them
  { id: 'special-1x1', shape: [[1]], color: '#FFFFFF', type: 'wild' },
];
