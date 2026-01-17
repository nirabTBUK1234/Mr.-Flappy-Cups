
export interface GameState {
  beans: number;
  cups: number;
  isGameOver: boolean;
  isWon: boolean;
  score: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
