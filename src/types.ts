// Type definitions for the slot game

import { Sprite, Container, BlurFilter } from "pixi.js";

export interface Reel {
  container: Container;
  symbols: Sprite[];
  position: number;
  previousPosition: number;
  blur: BlurFilter;
}

export interface GameConfig {
  reelWidth: number;
  symbolWidth: number;
  reelCount: number;
  symbolCount: number;
  buttonSpacing: number;
  buttonSize: number;
}

export interface Colors {
  background: string;
  purple: number;
  gold: number;
  white: number;
  black: number;
  textStroke: number;
}

export interface AnimationConfig {
  spinBaseDuration: number;
  spinDelayPerReel: number;
  extraSpinVariation: number;
  blurMultiplier: number;
  glowAnimationSpeed: number;
}

export type Payline = [number, number, number, number, number];

export interface WinData {
  paylineIndex: number;
  symbols: Sprite[];
}
