export enum GameScreenState {
  MENU = 'MENU',
  Registration = 'REGISTRATION',
  LOADING = 'LOADING', // Add this
  PLAYING = 'PLAYING',
  RESULT = 'RESULT',
}

export interface Point {
  x: number;
  y: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  imageIndex: number;
}