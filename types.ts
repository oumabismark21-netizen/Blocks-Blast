
export type BlockId = string;

export interface Position {
  x: number;
  y: number;
}

export interface GridCell {
  color: string;
  isAdaptive?: boolean;
  hits?: number; // For frozen blocks: 2 = frozen, 1 = cracked, 0 = clear
  type?: 'standard' | 'frozen' | 'wild';
}

export interface BlockShape {
  id: string;
  shape: number[][]; // 0 for empty, 1 for block
  color: string;
  type: 'standard' | 'bomb' | 'adaptive' | 'frozen' | 'rotating' | 'wild' | 'colorshift';
  rotation?: number; 
  isMirrored?: boolean;
}

export interface GameState {
  grid: (GridCell | null)[][];
  tray: (BlockShape | null)[];
  score: number;
  highScore: number;
  gems: number;
  xp: number;
  level: number;
  combo: number;
  streak: number;
  isGameOver: boolean;
  currentWorld: WorldId;
  unlockedWorlds: WorldId[];
  activeSkin: string;
  settings: {
    sound: boolean;
    music: boolean;
    vibration: boolean;
    colorBlind: boolean;
  };
}

export enum WorldId {
  FOREST = 'forest',
  DESERT = 'desert',
  ICE = 'ice',
  CITY = 'city',
  SPACE = 'space'
}

export interface WorldTheme {
  id: WorldId;
  name: string;
  bg: string;
  accent: string;
  gridColor: string;
  requirement: number;
}

export type GameView = 'splash' | 'menu' | 'playing' | 'map' | 'shop' | 'missions' | 'settings';
