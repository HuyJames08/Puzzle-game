export type AppTab = 'game' | 'code' | 'guide' | 'sound';

export interface PythonFile {
  filename: string;
  description: string;
  language: string;
  code: string;
}

export interface GameStats {
  score: number;
  linesCleared: number;
  level: number;
  highScore: number;
}

export type GameStatus = 'start' | 'playing' | 'paused' | 'gameover';
